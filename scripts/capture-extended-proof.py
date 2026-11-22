#!/usr/bin/env python3
"""Replay legal survival transcripts through native controls; only time is accelerated.

A wait trace preserves preparation timing. Combat advances at actual 60 Hz rule frames.
No game state, resource, entity or upgrade injection is used by this replay.
"""
import argparse,base64,gzip,importlib.util,json,time
from datetime import datetime,timezone
from pathlib import Path
spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'))
smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)


def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--app-url',default='http://127.0.0.1:5198/overlord/')
 p.add_argument('--webdriver-url',default='http://127.0.0.1:4447')
 p.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox')
 p.add_argument('--replay-file',required=True);p.add_argument('--output',required=True)
 p.add_argument('--run-index',type=int);p.add_argument('--reduced-motion',action='store_true')
 p.add_argument('--restore-results',action='store_true');p.add_argument('--capture-roles',action='store_true');p.add_argument('--interrupt-every',type=int,default=0);p.add_argument('--recover-every',type=int,default=0);p.add_argument('--real-time',action='store_true')
 p.add_argument('--battle-speed',type=int,choices=[1,2],default=1);p.add_argument('--pause-every',type=int,default=0)
 a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True);replay_path=Path(a.replay_file);data=json.loads(gzip.decompress(replay_path.read_bytes()) if replay_path.suffix=='.gz' else replay_path.read_text())
 b=smoke.Browser(a.webdriver_url,a.browser_binary,a.reduced_motion,True);runs=[];captures=[];metrics=[];checks=[]
 try:
  b.call('/window/rect',{'width':1600,'height':1200});b.call('/url',{'url':'about:blank'})
  b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url)
  frame=b.element('#app');b.frame(frame)
  def attach():
   smoke.wait_for(lambda:b.js('return !!window.Phaser'))
   smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.worldTools'))
   b.js("if(!arguments[0])s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.proofErrors=[];addEventListener('error',e=>proofErrors.push(e.message));addEventListener('unhandledrejection',e=>proofErrors.push(String(e.reason)));window.proofHealed=0;window.proofSlowed=0;window.roleCaptureDone={};window.captureMarker=null;const apply=s.applySimulationEvents.bind(s);s.applySimulationEvents=events=>{window.proofHealed+=events.filter(e=>e.type==='hero-healed').length;window.proofSlowed+=events.filter(e=>e.type==='hero-slowed').length;const result=apply(events);for(const e of events){const kind=e.type==='hero-healed'?'priest':e.type==='hero-slowed'?'goose':null;if(kind&&!window.roleCaptureDone[kind]&&!window.captureMarker)window.captureMarker={kind,id:kind==='priest'?e.healerId:e.creatureId};}return result}",a.real_time)
  attach();build=b.js("return fetch('version.json').then(r=>r.json())")
  assert build['revision']==data['revision'] and build['dirty']==data['dirty'],(build,data['revision'],data['dirty'])
  def step(ms=0):
   if a.real_time:
    if ms:time.sleep(ms/1000)
    return
   b.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])',ms)
  def dom(q):b.dom_click(q);step()
  def exists(q):return b.js('return !!document.querySelector(arguments[0])',q)
  def close_notes():
   if b.js('return document.querySelector(".game-modal")?.dataset.variant==="intro"'):dom('.game-modal button')
  def button(cid):
   point=b.js('const x=s.touchButtons.find(x=>x.getData("controlId")===arguments[0]);if(!x)throw Error("No button "+arguments[0]);return {x:x.x+x.width/2,y:x.y+x.height/2}',cid)
   b.click(point['x'],point['y']);step()
  def mode(name):
   if b.js('return s.isCompact()'):
    cat='monsters' if name in ['rat','fungus','goose'] else 'info' if name=='inspect' else 'build'
    if b.js('return s.interaction.activeTouchCategory')!=cat:button(cat)
    button(name)
   else:b.key({'dig':'d','lair':'l','treasury':'t','rat':'r','fungus':'u','goose':'j','inspect':'i','guard':'g','trap':'s','seal':'v','door':'b'}[name]);step()
  def point(row,col,inspect=False):
   b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.setZoom(arguments[2]).centerOn(p.x,p.y)',row,col,1.8 if inspect else 1.1);step()
   if inspect:time.sleep(.22);step()
   v=b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
   zoom=b.js('return s.cameras.main.zoom')
   # Floor corners remain reachable when a foreground painted body covers its center.
   samples=[(0,-14.5),(28.5,0),(-28.5,0),(0,14.5),(14,-7),(-14,-7),(14,7),(-14,7),(0,0)] if inspect else [(0,0)]
   for dx,dy in samples:
    b.click(v['x']+dx*zoom,v['y']+dy*zoom);step()
    if b.js('return s.interaction.focusedTile')=={'row':row,'col':col}:return
   raise AssertionError({'wanted':[row,col],'focused':b.js('return s.interaction.focusedTile'),'mode':b.js('return s.interaction.mode'),'message':b.js('return s.state.message')})
  def plan():
   if not b.js('return !!document.querySelector(".game-modal")'):b.key('o');step()
  def capture(name):
   step();b.frame();(out/name).write_bytes(base64.b64decode(b.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));b.frame(frame);captures.append(name)
  def memory():
   return b.js('return {wave:s.state.wave,children:s.children.list.length,owned:s.entities.objectCount,motion:s.entities.motion.count,effects:s.entities.effects.size,actors:s.state.heroes.length+s.state.creatures.length,textures:s.textures.getTextureKeys().length,keyboard:s.input.keyboard.eventNames().map(e=>[String(e),s.input.keyboard.listenerCount(e)]),board:[s.state.tiles.length,s.state.tiles[0].length]}')
  for index,replay in enumerate(data['runs']):
   if a.run_index is not None and index!=a.run_index:continue
   tag=f"{index:02d}-{replay['seed']}-{replay['approach']}";ids={};actual=[];recoveries=[];interruptions=[];timings=[]
   if not exists('[data-action-id="survival:setup"]'):plan()
   dom('[data-action-id="survival:setup"]');el=b.element('#survival-seed');b.call('/element/'+el[smoke.ELEMENT]+'/clear',{});b.call('/element/'+el[smoke.ELEMENT]+'/value',{'text':replay['seed']});
   if exists('#survival-contract'):dom('#survival-contract option[value="'+replay.get('contract','standard')+'"]')
   dom('[data-action-id="survival:start"]')
   if exists('[data-action-id="survival:new-confirmed"]'):dom('[data-action-id="survival:new-confirmed"]')
   assert b.js('return [s.state.phase,s.state.wave,s.state.survival.seed]')==['preparing',0,replay['seed']]
   b.js('window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.proofHealed=0;window.proofSlowed=0')
   baseline=memory();base_keyboard=baseline['keyboard']
   def perform(action):
    if 'wait' in action:step(action['wait']*1000);return
    if 'module' in action:
     if exists('.game-modal'):dom('.game-modal button')
     mode('inspect');point(action['at']['row'],action['at']['col'],True);dom('[data-action-id="inspect:details"]');dom(f'[data-action-id="module:review:{action["at"]["row"]}:{action["at"]["col"]}:{action["module"]}"]');dom('[data-action-id="module:confirm"]');dom('.game-modal button');return
    if 'gossip' in action:
     plan();dom('[data-action-id="gossip:open"]');dom('[data-action-id="gossip:review:'+action['gossip']+'"]');dom('[data-action-id="gossip:confirm:'+action['gossip']+'"]');dom('.game-modal button');return
    if 'project' in action:
     plan();dom('[data-action-id="farm:open"]')
     if action['project']=='invest':
      dom('[data-action-id="farm:review"]');capture(f'{tag}-project-review-{action["wave"]}.png');dom('[data-action-id="farm:confirm"]');capture(f'{tag}-project-paid-{action["wave"]}.png');dom('.game-modal button');return
     dom('[data-action-id="farm:ending-review"]');capture(f'{tag}-farm-ending-review.png');dom('[data-action-id="farm:ending-confirm"]');return
    if 'upgrade' in action:
     if not exists('[data-action-id^="upgrade:"]'):
      plan();dom('[data-action-id="survival:choices"]')
     dom('[data-action-id="upgrade:'+action['upgrade']+'"]');return
    if 'world' in action:
     what=action['world']
     if what in ['continue','restless']:dom('[data-action-id="survival:continue'+('-restless' if what=='restless' else '')+'"]');return
     if what=='retire':
      if exists('.game-modal') and not exists('[data-action-id="survival:retire"]'):dom('.game-modal button')
      plan();dom('[data-action-id="survival:retire"]');return
     plan()
     if what in ['respond','exemption']:dom('[data-action-id="survival:'+what+'"]');dom('.game-modal button');return
     dom('[data-action-id="survival:expand"]');dom('[data-action-id="sector:preview:'+what+'"]');dom('[data-action-id="sector:confirm:'+what+'"]');return
    if 'management' in action:
     c=action['management'];identity=ids.get(c['id'],c['id'])
     if c['type']=='dismiss':
      plan();dom('[data-action-id="survival:posts"]');dom('[data-action-id="defender:select:'+identity+'"]');dom('[data-action-id="defender:dismiss:'+identity+'"]');dom('[data-action-id="defender:confirmed:'+identity+'"]');dom('.game-modal button');return
     if b.js('return !!document.querySelector(".game-modal")'):dom('.game-modal button')
     mode('inspect');point(c['to']['row'],c['to']['col'],True);plan();dom('[data-action-id="survival:posts"]');dom('[data-action-id="defender:select:'+identity+'"]')
     dom(f'[data-action-id="defender:repost:{identity}:{c["to"]["row"]}:{c["to"]["col"]}"]');dom('.game-modal button');return
    c=action['command'];name={'place-room':c.get('room'),'place-creature':c.get('creature'),'place-trap':'trap','rearm-trap':'trap','place-guard-zone':'guard','dig':'dig','place-door':'door','seal':'seal'}[c['type']]
    before=b.js('return s.state.creatures.map(c=>c.id)');mode(name);point(c['row'],c['col']);close_notes()
    if action.get('createdId'):
     added=b.js('return s.state.creatures.filter(c=>!arguments[0].includes(c.id)).map(c=>c.id)',before);assert len(added)==1,(action,added);ids[action['createdId']]=added[0]
   for expected in replay['raids']:
    wave=expected['wave']
    if a.recover_every and wave>1 and (wave-1)%a.recover_every==0:
     assert not b.js('return proofErrors'),b.js('return proofErrors')
     saved=b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")');assert saved
     before=b.js('return JSON.stringify({wave:s.state.wave,phase:s.state.phase,heartHp:s.state.heartHp,resources:s.state.resources,stats:s.state.stats,lessonProgress:s.state.lessonProgress,battleLedger:s.state.battleLedger,cellarStories:s.state.cellarStories,tiles:s.state.tiles,rooms:s.state.rooms,traps:s.state.traps,doors:s.state.doors,guardZones:s.state.guardZones,board:s.state.board,heroes:s.state.heroes,heroesScheduled:s.state.heroesScheduled,heroesSpawnedThisWave:s.state.heroesSpawnedThisWave,creatures:s.state.creatures,survival:s.state.survival,nextCreatureId:s.state.nextCreatureId,nextHeroId:s.runtimeClock.nextHeroId})')
     healed=b.js('return window.proofHealed');slowed=b.js('return window.proofSlowed')
     b.js('window.proofReloadToken=true;location.reload()');smoke.wait_for(lambda:b.js('return !window.proofReloadToken&&!!window.Phaser'));attach();dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:resume"]')
     b.js('window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.proofHealed=arguments[0];window.proofSlowed=arguments[1]',healed,slowed)
     after=b.js('return JSON.stringify({wave:s.state.wave,phase:s.state.phase,heartHp:s.state.heartHp,resources:s.state.resources,stats:s.state.stats,lessonProgress:s.state.lessonProgress,battleLedger:s.state.battleLedger,cellarStories:s.state.cellarStories,tiles:s.state.tiles,rooms:s.state.rooms,traps:s.state.traps,doors:s.state.doors,guardZones:s.state.guardZones,board:s.state.board,heroes:s.state.heroes,heroesScheduled:s.state.heroesScheduled,heroesSpawnedThisWave:s.state.heroesSpawnedThisWave,creatures:s.state.creatures,survival:s.state.survival,nextCreatureId:s.state.nextCreatureId,nextHeroId:s.runtimeClock.nextHeroId})');assert after==before,(before,after)
     assert b.js('return [s.interaction.mode,s.interaction.waveStartConfirmationPending,s.interaction.resetConfirmationPending]')==['dig',False,False]
     recoveries.append(wave-1)
    for action in [x for x in replay['actions'] if x['wave']==wave-1]:perform(action)
    if b.js('return !!document.querySelector(".game-modal")'):dom('.game-modal button')
    prior_healed=b.js('return window.proofHealed');prior_slowed=b.js('return window.proofSlowed')
    for _ in range(6):
     if b.js('return s.state.phase')=='wave-active':break
     if b.js('return !!document.querySelector(".game-modal")'):dom('.game-modal button')
     elif b.js('return s.isCompact()'):button('wave')
     else:b.key(' ');step()
    assert b.js('return [s.state.phase,s.state.wave]')==['wave-active',wave]
    if a.interrupt_every and wave%a.interrupt_every==0:
     checkpoint=b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")');assert checkpoint
     party=b.js('return JSON.stringify(s.state.survival.committedRaid)')
     if a.real_time:time.sleep(.5)
     else:b.js('for(let n=0;n<30;n++){window.auditTime+=1000/60;s.game.step(window.auditTime,1000/60)}')
     assert b.js('return s.state.phase')=='wave-active'
     assert not b.js('return window.proofErrors'),b.js('return window.proofErrors')
     b.js('window.proofReloadToken=true;location.reload()');smoke.wait_for(lambda:b.js('return !window.proofReloadToken&&!!window.Phaser'));attach();dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:resume"]')
     assert b.js('const p=JSON.parse(arguments[0]);const actual=Object.fromEntries(Object.keys(p.state).map(k=>[k,s.state[k]]));return JSON.stringify(actual)===JSON.stringify(p.state)&&s.state.nextCreatureId===p.nextCreatureId&&s.runtimeClock.nextHeroId===p.nextHeroId',checkpoint)
     b.js('window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.proofHealed=arguments[0];window.proofSlowed=arguments[1]',prior_healed,prior_slowed)
     for _ in range(6):
      if b.js('return s.state.phase')=='wave-active':break
      if exists('.game-modal'):dom('.game-modal button')
      elif b.js('return s.isCompact()'):button('wave')
      else:b.key(' ');step()
     assert b.js('return [s.state.phase,s.state.wave]')==['wave-active',wave]
     assert b.js('return JSON.stringify(s.state.survival.committedRaid)')==party
     interruptions.append(wave)
    if a.battle_speed!=1 and b.js('return s.interaction.playback.battleSpeed')!=a.battle_speed:
     b.key('e');step();dom('[data-action-id="time:'+str(a.battle_speed)+'"]')
     assert b.js('return s.interaction.playback.battleSpeed')==a.battle_speed
    if a.pause_every and wave%a.pause_every==0:
     b.key('k');step();assert b.js('return s.interaction.playback.paused')
     frozen=b.js('return {state:JSON.stringify(s.state),ticks:s.runtimeClock.elapsedTicks}')
     step(30_000)
     assert b.js('return {state:JSON.stringify(s.state),ticks:s.runtimeClock.elapsedTicks}')==frozen
     b.key('k');step();assert not b.js('return s.interaction.playback.paused')
    start=time.monotonic()
    if a.real_time:smoke.wait_for(lambda:b.js('return s.state.phase!=="wave-active"'),650)
    else:
     for _ in range(36):
      done=b.js('let n=0;while(s.state.phase==="wave-active"&&n++<1000){window.auditTime+=1000/60;s.game.step(window.auditTime,1000/60);if(arguments[0]&&window.captureMarker)break;}return s.state.phase!=="wave-active"',a.capture_roles)
      marker=b.js('return window.captureMarker') if a.capture_roles else None
      if marker and not done:
       actor=b.js('return (arguments[0]==="priest"?s.state.heroes:s.state.creatures).find(c=>c.id===arguments[1])',marker['kind'],marker['id'])
       if actor:
        mode('inspect');point(actor['row'],actor['col'],True)
        assert marker['kind']=='priest' and 'Priest' in b.js('return s.state.message') or marker['kind']=='goose' and 'Angry Goose' in b.js('return s.state.message')
        texture=b.js('const r=arguments[0]==="priest"?s.entities.heroSprites:s.entities.ratSprites;return r.get(arguments[1]).texture.key',marker['kind'],marker['id']);assert texture==f'storybook-{marker["kind"]}-game-v1'
        capture(f'{tag}-live-{marker["kind"]}.png')
       b.js('window.roleCaptureDone[arguments[0]]=true;window.captureMarker=null',marker['kind'])
      if done:break
     assert done,'Active raid exceeded 600 simulated seconds'
    timings.append(time.monotonic()-start)
    result=b.js('return {wave:s.state.wave,heartHp:s.state.heartHp,...s.state.resources,creatures:s.state.creatures.length,elapsedTicks:s.runtimeClock.elapsedTicks,party:s.state.survival.committedRaid.heroKinds,offers:[...s.state.survival.pendingOffers],entry:s.state.survival.committedRaid.entryId,event:s.state.survival.committedRaid.eventId,healed:window.proofHealed,slowed:window.proofSlowed}')
    if 'boxDamage' in expected:result.update(b.js('return {boxDamage:s.state.battleLedger.report.boxBefore-s.state.heartHp,defenderLosses:s.state.battleLedger.report.defenses.filter(d=>d.lost).length}'))
    (out/'last-native-raid.json').write_text(json.dumps({'case':tag,'expected':expected,'actual':result},indent=2)+'\n')
    assert result==expected,(tag,expected,result);actual.append(result)
    m=memory();assert m['children']<=10000 and m['motion']==m['actors'] and m['owned']<=m['actors']*4+24 and m['effects']<=12 and m['textures']<=1024 and m['keyboard']==base_keyboard,m
    metrics.append(m)
    if wave in [3,12,30,100,200]:capture(f'{tag}-raid-{wave}.png')
    if wave%10==0:print('RAID',tag,wave,'HP',result['heartHp'],'objects',m['children'],flush=True)
   for action in [x for x in replay['actions'] if x['wave']==replay['raids'][-1]['wave']]:perform(action)
   if 'battleLedger' in replay:assert b.js('return s.state.battleLedger')==replay['battleLedger'],('battle ledger mismatch',tag)
   assert b.js('return s.state.survival.contract')==replay.get('contract','standard')
   assert b.js('return s.state.phase')==replay['finalPhase'];
   if 'farmRestoration' in replay:assert b.js('return [s.state.survival.farmRestoration??0,s.state.survival.restorationEnding??false]')==[replay['farmRestoration'],replay['restorationEnding']]
   capture(f'{tag}-result.png')
   if a.restore_results:
    checkpoint=b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")');assert checkpoint
    assert not b.js('return window.proofErrors'),b.js('return window.proofErrors')
    b.js('window.proofReloadToken=true;location.reload()');smoke.wait_for(lambda:b.js('return !window.proofReloadToken&&!!window.Phaser'));attach();dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:resume"]')
    assert b.js('const p=JSON.parse(arguments[0]);const actual=Object.fromEntries(Object.keys(p.state).map(k=>[k,s.state[k]]));return JSON.stringify(actual)===JSON.stringify(p.state)&&s.state.nextCreatureId===p.nextCreatureId&&s.runtimeClock.nextHeroId===p.nextHeroId',checkpoint)
    assert b.js('return s.state.phase')==replay['finalPhase'] and exists('.game-modal[data-variant="result"]')
    capture(f'{tag}-restored-result.png')
   # Actual reset must release all unit/motion/effect state and restore the seed.
   if replay['finalPhase'] in ['run-won','game-over']:dom('.game-modal button')
   else:
    if exists('.game-modal'):dom('.game-modal button')
    b.js('document.querySelector("canvas").focus()');b.key('c');step();b.key('c');step()
   assert b.js('return [s.state.wave,s.state.creatures.length,s.entities.objectCount,s.entities.motion.count,s.interaction.mode]')==[0,0,0,0,'dig']
   reset_metrics=memory();assert reset_metrics['children']==baseline['children'] and reset_metrics['textures']==baseline['textures'] and reset_metrics['keyboard']==base_keyboard,(baseline,reset_metrics)
   run={'label':replay.get('label'), 'seed':replay['seed'],'approach':replay['approach'],'raids':actual,'actions':sum('wait' not in x for x in replay['actions']),'recoveries':recoveries,'interruptedRaids':interruptions,'terminalRestored':a.restore_results,'waveWallSeconds':timings,'finalPhase':replay['finalPhase'],'battleSpeed':a.battle_speed,'pauseEvery':a.pause_every};runs.append(run)
   (out/'native-replays.json').write_text(json.dumps(runs,indent=2)+'\n');print('PASS',tag,len(actual),'raids',flush=True)
  assert not b.js('return proofErrors'),b.js('return proofErrors')
  report={'testedAt':datetime.now(timezone.utc).isoformat(),'build':build,'reducedMotion':a.reduced_motion,'realTime':a.real_time,'deviceEvidence':False,'humanEvidence':False,'nativeRuns':len(runs),'nativeRaids':sum(len(r['raids']) for r in runs),'nativeActions':sum(r['actions'] for r in runs),'metrics':metrics,'checks':checks,'captures':captures}
  (out/'report.json').write_text(json.dumps(report,indent=2)+'\n');print('DONE',report['nativeRaids'],'native raids',flush=True)
 finally:b.close()
if __name__=='__main__':main()
