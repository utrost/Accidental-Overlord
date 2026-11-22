#!/usr/bin/env python3
"""Native local Firefox checks for the last eight proposals. Imports and presentation fixtures are labeled.
Viewport/touch emulation is not physical-phone or fresh-player evidence.
"""
import argparse,base64,gzip,importlib.util,json
from pathlib import Path
from datetime import datetime,timezone
spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'));smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--app-url',required=True);p.add_argument('--webdriver-url',default='http://127.0.0.1:4450');p.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox');p.add_argument('--output',required=True);p.add_argument('--allow-development',action='store_true');p.add_argument('--reduced-motion',action='store_true');p.add_argument('--touch-input',action='store_true');p.add_argument('--checkpoint-pack');a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True);b=smoke.Browser(a.webdriver_url,a.browser_binary,a.reduced_motion,True);checks=[];captures=[];layouts=[];completed=0;started=datetime.now(timezone.utc).isoformat()
 def record(s):checks.append(s);print('PASS:',s,flush=True)
 try:
  b.call('/window/rect',{'width':1600,'height':1200});b.call('/url',{'url':'about:blank'});b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url);frame=b.element('#app');b.frame(frame)
  def ready():
   smoke.wait_for(lambda:b.js('return !!window.Phaser'));smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.flow'));b.js("s.game.loop.sleep();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))");hold()
  def hold():b.js('s.runtimeClock.lastUpdatedAtMs=Math.max(s.runtimeClock.lastUpdatedAtMs??0,performance.now()+3600000);window.auditTime=s.runtimeClock.lastUpdatedAtMs')
  def step(ms=0):b.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])',ms)
  def exists(q):return b.js('return !!document.querySelector(arguments[0])',q)
  def dom(q):
   e=b.js('return [...document.querySelectorAll(arguments[0])].find(e=>e.getBoundingClientRect().height>0&&!e.closest("[hidden]"))',q);assert e,('No visible target',q,b.js('return document.querySelector(".game-modal")?.innerText'));b.call('/element/'+e[smoke.ELEMENT]+'/click',{});step();hold()
  def key(k):b.key(k);step();hold()
  def close():dom('.game-modal button')
  def domain():return b.js('return JSON.stringify(Object.fromEntries(Object.entries(s.state).filter(([k])=>k!=="message")))')
  def resize(w,h):
   b.js('s.game.loop.wake()');b.frame();b.js('const f=document.querySelector("#app");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"',w,h);b.frame(frame);smoke.wait_for(lambda:b.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',w,h));b.js('s.game.loop.sleep()');hold();step()
  def capture(name,note):
   smoke.wait_for(lambda:b.js('return [...document.querySelectorAll("img")].filter(i=>i.getBoundingClientRect().width>0).every(i=>i.complete&&i.naturalWidth>0)'));b.frame();png=b.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET');(out/name).write_bytes(base64.b64decode(png));b.frame(frame);captures.append({'file':name,'note':note,'viewport':b.js('return [innerWidth,innerHeight]')})
  def geometry():
   r=b.js('const c=document.querySelector(".game-modal");return{viewport:[innerWidth,innerHeight],scrollWidth:c.scrollWidth,clientWidth:c.clientWidth,targets:[...c.querySelectorAll("button,select")].map(x=>{const r=x.getBoundingClientRect();return{height:r.height,width:r.width}})}');assert r['scrollWidth']<=r['clientWidth']+1,r;assert all(x['height']>=43 and x['width']>=43 for x in r['targets']),r;return r
  def tile(row,col):
   b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)',row,col);step();v=b.js('const c=s.cameras.main;return{x:c.x+c.width/2,y:c.y+c.height/2}')
   if a.touch_input:b.call('/actions',{'actions':[{'type':'pointer','id':'cellar-finger','parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'origin':'viewport','x':round(v['x']),'y':round(v['y'])},{'type':'pointerDown','button':0},{'type':'pause','duration':60},{'type':'pointerUp','button':0}]}]})
   else:b.click(v['x'],v['y'])
   step();hold()
  def plan():
   if exists('.game-modal'):close()
   key('o')
  def undo():plan();dom('[data-action-id="undo:open"]');dom('[data-action-id="undo:apply"]');close()
  def wave():
   for _ in range(10):
    if b.js('return s.state.phase')=='wave-active':return
    if exists('.game-modal'):close()
    else:key(' ')
   raise AssertionError('Wave did not start')
  def import_run(text):
   plan();dom('[data-action-id="survival:saved"]');b.js('document.querySelector("#checkpoint-import").value=arguments[0]',text);dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]');hold();step()
  ready();build=b.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())") if not a.allow_development else {'dirty':True}
  if not a.allow_development:assert build['dirty'] is False
  dom('[data-mission-id="root-cellar-allegedly"]');initial=domain();key('r');tile(0,2);assert b.js('return s.preparationUndo.count')==1;step(1300);assert b.js('return s.entities.routines.size')==(0 if a.reduced_motion else 1);capture('rat-preparation-phone.png','Actual paid Rat; preparation bedding is cosmetic and suppressed in reduced motion')
  plan();dom('[data-action-id="undo:open"]');geometry();capture('undo-phone.png','Native preparation undo; exact full-transaction rollback, transient history');dom('[data-action-id="undo:apply"]');close();assert domain()==initial;assert b.js('return s.entities.ratSprites.size??s.state.creatures.length')==0;record('Native preparation undo restores exact domain, allocator and renderer; no history persisted')
  # New seed previews are read-only and use the same assembled board as START.
  key('c');key('c');b.js('s.game.loop.wake()');smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!document.querySelector(arguments[0])','[data-action-id="survival:setup"]'));ready();dom('[data-action-id="survival:setup"]');b.js('document.querySelector("#survival-seed").value="seed-4"');before=domain();dom('[data-action-id="survival:preview"]');assert domain()==before;geometry();capture('seed-map-preview-phone.png','Read-only exact seed-4 starting board, assembled from authored sockets')
  dom('[data-action-id="survival:preview-start"]');
  if exists('[data-action-id="survival:new-confirmed"]'):dom('[data-action-id="survival:new-confirmed"]')
  assert b.js('return [s.state.survival.seed,s.state.survival.mapChunks.length]')==['seed-4',2];record('Native seed preview changes no run and starts the exact reviewed seed and authored chunk assembly')
  # A real paid trap; quote cancellation, replacement and undo preserve its charge.
  key('s');tile(0,3);key('i');tile(0,3);dom('[data-action-id="inspect:details"]');before=domain();dom('[data-action-id="module:review:0:3:spring"]');assert domain()==before;geometry();capture('spring-quote-phone.png','Explicit paid module replacement, no automatic rearm or refund');close();assert domain()==before
  key('i');tile(0,3);dom('[data-action-id="inspect:details"]');dom('[data-action-id="module:review:0:3:spring"]');dom('[data-action-id="module:confirm"]');close();assert b.js('return s.state.traps[0][3]')=={'kind':'spike-trap','usesRemaining':1,'module':'spring'};undo();assert domain()==before;record('Module quote cancellation is free; confirmed replacement spends once; undo restores the exact armed spike and stores')
  key('i');tile(0,3);dom('[data-action-id="inspect:details"]');dom('[data-action-id="module:review:0:3:alarm"]');dom('[data-action-id="module:confirm"]');close();key('r');tile(0,6);tile(0,7);wave();assert b.js('return s.preparationUndo.count')==0
  for _ in range(600):
   if b.js('return s.state.phase')!='wave-active':break
   step(100)
  assert b.js('return s.state.phase')=='wave-complete';completed+=1;assert b.js('return s.state.traps[0][3].usesRemaining')==0;assert b.js('return s.battleLedger??s.state.battleLedger')
  if exists('.game-modal'):close()
  key('i');tile(0,3);dom('[data-action-id="inspect:details"]');geometry();capture('alarm-fired-inspection-phone.png','A real alarm fired in a complete native raid; paid rearm still required');assert '2 M' in b.js('return document.querySelector(".game-modal").innerText');close();record('Complete native raid fires a zero-damage alarm and clears undo at WAVE; inspection quotes its actual paid rearm')
  # Preferences have independent volume and mute, survive reload, and do not alter the checkpoint.
  key('f');dom('[data-action-id="preferences:open"]');saved=b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")');b.js('document.querySelector("#preference-volume").value="0.5";document.querySelector("#preference-audio").value="false";document.querySelector("#preference-text").value="1.4"');dom('[data-action-id="preferences:apply"]');assert b.js('return [s.audioSettings.volume,s.audioSettings.enabled,s.cueMixer.voiceCount]')==[.5,False,0]
  for w,h in [(320,568),(844,390),(390,844),(1440,900)]:resize(w,h);layouts.append(geometry());capture(f'audio-settings-{w}x{h}.png','140% UI with independently remembered cue volume and mute')
  b.js('window.finalEightReload=true;location.reload()');smoke.wait_for(lambda:b.js('return !window.finalEightReload&&!!window.Phaser'));ready();assert b.js('return [s.audioSettings.volume,s.audioSettings.enabled]')==[.5,False];assert b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')==saved;dom('[data-action-id="survival:resume"]');record('Independent volume/mute survive reload without modifying saved domain; four native 140% layouts fit')
  key('f');dom('[data-action-id="preferences:open"]');dom('[data-action-id="preferences:reset"]');close();resize(390,844)
  if a.reduced_motion:
   key('f');dom('[data-action-id="preferences:open"]');b.js('document.querySelector("#preference-motion").value="reduced"');dom('[data-action-id="preferences:apply"]');close()
  imported=[]
  if a.checkpoint_pack:
   path=Path(a.checkpoint_pack);pack=json.loads(gzip.decompress(path.read_bytes()) if path.suffix=='.gz' else path.read_text())
   for label in ['shield/front','shield/flank']:
    run=next(x['run'] for x in pack['runs'] if x['label']==label);cp=next(c['text'] for c in run['checkpoints'] if c['wave']==7);import_run(cp);imported.append({'label':label,'wave':7,'priorRaidsNotReplayedHere':7});assert b.js('return s.preparationUndo.count')==0;key('o');dom('[data-action-id="party:open"]');capture(label.replace('/','-')+'-party.png','Actual announced raid-8 party after importing a legally generated raid-7 checkpoint');close();wave();seen=False;reactions=set()
    b.js('window.captureMarker=null;window.capturedRoles=new Set();const original=s.applySimulationEvents.bind(s);s.applySimulationEvents=function(events){original(events);for(const e of events)if(e.type==="hero-defeated"&&!capturedRoles.has(e.heroKind)){capturedRoles.add(e.heroKind);window.captureMarker=e.heroKind;}}')
    for _ in range(6000):
     if b.js('return s.state.phase')!='wave-active':break
     step(50)
     shield=b.js('return s.state.heroes.find(h=>h.kind==="shieldbearer")')
     if shield and shield['row']>=1 and not seen:
      key('k');frozen=domain();ticks=b.js('return s.runtimeClock.elapsedTicks')
      for _ in range(2):
       key('f');dom('[data-action-id="motion:toggle"]');close();assert domain()==frozen;assert b.js('return s.runtimeClock.elapsedTicks')==ticks;assert b.js('return s.entities.facings.size')==1
      b.js('const h=s.state.heroes.find(h=>h.kind==="shieldbearer"),p=s.tileToScreen(h.row,h.col);s.cameras.main.setZoom(1.3).centerOn(p.x,p.y)');step();capture(label.replace('/','-')+'-facing.png','Actual paused Shieldbearer in raid 8 after two motion rebuilds; facing and complete domain stay fixed');key('k');seen=True
     role=b.js('return window.captureMarker')
     if role:
      if exists('.game-modal'):close()
      if not a.reduced_motion:step(300)
      props=b.js('return [...s.entities.effects].filter(x=>x.getData?.("defeatProp")).map(x=>x.getData("defeatProp"))');assert len(props)>0,('Missing defeat prop',role);reactions.add(role);capture(label.replace('/','-')+f'-defeat-{role}.png','Actual defeat reaction during the imported checkpoint continuation; cosmetic prop is not loot or occupancy');b.js('window.captureMarker=null')
    assert seen;assert b.js('return s.state.phase')==run['finalPhase'];assert b.js('return s.state.resources')==run['resources'];assert b.js('return s.state.stats')==run['stats'];completed+=1
    if exists('.game-modal'):close()
    key('o');dom('[data-action-id="battle:report"]');dom('[data-action-id="battle:filter:timeline"]');capture(label.replace('/','-')+'-timeline.png','Actual retained shield blocks and decisive sequence; imported first seven raids excluded from new completion count');dom('[data-action-id="battle:filter:paperwork"]');capture(label.replace('/','-')+'-paperwork.png','Optional forms derived only from actual recorded evidence citations, with explicit real Rumor effects');close();record(f'{label}: complete native raid 8 matches generated resources/stats; paused facing/motion rebuilds, defeat props, historical report and optional forms verified')
  # Repeated motion changes, pause and reset tear down new objects as well as old ones.
  if exists('.game-modal'):close()
  for _ in range(20):key('f');dom('[data-action-id="motion:toggle"]');close()
  assert b.js('return s.entities.routines.size<=24&&s.entities.facings.size<=5&&s.entities.effects.size<=12&&s.cueMixer.voiceCount<=4');record('Twenty motion transitions stay bounded; renderer replacement clears routine/facing/effect ownership')
  assert not b.js('return errors'),b.js('return errors')
  result={'startedAt':started,'finishedAt':datetime.now(timezone.utc).isoformat(),'appUrl':a.app_url,'build':build,'reducedMotion':a.reduced_motion,'touchInput':a.touch_input,'checks':checks,'layouts':layouts,'captures':captures,'completeNativeRaids':completed,'imports':imported,'partialRaids':0,'limitations':'Headless Firefox viewport/touch emulation, no physical phone/player and no public/Alice deployment. Imported history is excluded from new completion counts.'};(out/'report.json').write_text(json.dumps(result,indent=2)+'\n')
 finally:b.close()
if __name__=='__main__':main()
