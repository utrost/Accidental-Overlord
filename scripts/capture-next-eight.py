#!/usr/bin/env python3
"""Native Firefox proof for construction, inspection, timeline, layers and optional choices.

Only renderer time/camera are controlled. Later imported checkpoints must come
from the named legal recipe pack; imported history is never counted as play.
Phone dimensions and TouchEvents are browser emulation, not human/device evidence.
"""
import argparse,base64,gzip,importlib.util,json
from datetime import datetime,timezone
from pathlib import Path
spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'))
smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)

def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--app-url',required=True);p.add_argument('--webdriver-url',default='http://127.0.0.1:4451');p.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox');p.add_argument('--output',required=True);p.add_argument('--reduced-motion',action='store_true');p.add_argument('--allow-development',action='store_true');p.add_argument('--checkpoint-pack');p.add_argument('--touch-input',action='store_true')
 a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True);b=smoke.Browser(a.webdriver_url,a.browser_binary,a.reduced_motion,True);checks=[];captures=[];layouts=[];imports=[];bounds=[];started=datetime.now(timezone.utc).isoformat()
 def record(text):checks.append(text);print('PASS:',text,flush=True)
 try:
  b.call('/window/rect',{'width':1600,'height':1200});b.call('/url',{'url':'about:blank'});b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url);frame=b.element('#app');b.frame(frame)
  smoke.wait_for(lambda:b.js('return !!window.Phaser'));smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.worldTools'))
  build=b.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>({revision:document.querySelector('.game-build-marker').dataset.buildRevision,dirty:true}))") if not a.allow_development else b.js("return {revision:document.querySelector('.game-build-marker').dataset.buildRevision,dirty:true}")
  if not a.allow_development:assert build['dirty'] is False
  b.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")
  def step(ms=0):b.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])',ms)
  def hold():b.js('s.runtimeClock.lastUpdatedAtMs=Math.max(s.runtimeClock.lastUpdatedAtMs??0,performance.now()+3600000);window.auditTime=s.runtimeClock.lastUpdatedAtMs')
  def exists(q):return b.js('return !!document.querySelector(arguments[0])',q)
  def dom(q):
   element=b.js('return [...document.querySelectorAll(arguments[0])].find(e=>e.getBoundingClientRect().height>0)',q);assert element,('No visible target',q);b.call('/element/'+element[smoke.ELEMENT]+'/click',{});step()
  def key(k):b.key(k);step()
  def close():dom('.game-modal button')
  def domain():return b.js('return JSON.stringify(Object.fromEntries(Object.entries(s.state).filter(([k])=>k!=="message")))')
  def resize(w,h):
   b.js('s.game.loop.wake()');b.frame();b.js('const f=document.querySelector("#app");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"',w,h);b.frame(frame);smoke.wait_for(lambda:b.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',w,h));b.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()');step();hold()
  def capture(name,note):
   smoke.wait_for(lambda:b.js('return [...document.querySelectorAll("img")].filter(i=>i.getBoundingClientRect().width>0).every(i=>i.complete&&i.naturalWidth>0)'));step();state=b.js('return {viewport:[innerWidth,innerHeight],missionId:s.state.missionId,phase:s.state.phase,wave:s.state.wave,paused:s.interaction.playback.paused,speed:s.interaction.playback.battleSpeed}');b.frame();png=b.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET');(out/name).write_bytes(base64.b64decode(png));b.frame(frame);captures.append({'file':name,'description':note,**state})
  def geometry():
   result=b.js('const card=document.querySelector(".game-modal");return {scrollWidth:card.scrollWidth,clientWidth:card.clientWidth,targets:[...card.querySelectorAll("button,select")].map(x=>{const r=x.getBoundingClientRect();return {id:x.dataset.actionId,height:r.height,width:r.width}})}');assert result['scrollWidth']<=result['clientWidth']+1,result;assert all(x['height']>=43 for x in result['targets']),result;return result
  def tile(row,col):
   b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)',row,col);step();v=b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}');
   if a.touch_input:
    b.call('/actions',{'actions':[{'type':'pointer','id':'proof-finger','parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'origin':'viewport','x':round(v['x']),'y':round(v['y'])},{'type':'pointerDown','button':0},{'type':'pause','duration':60},{'type':'pointerUp','button':0}]}]})
   else:b.click(v['x'],v['y'])
   step()
  dom('[data-mission-id="special-delivery"]');hold()
  for w,h in [(390,844),(320,640),(844,390),(1024,768),(1440,900)]:
   resize(w,h);before=domain();key('o');dom('[data-action-id="blueprint:open"]');geometry();dom('[data-action-id="blueprint:sketch:dig"]');tile(1,2)
   assert b.js('return s.interaction.blueprint.commands.length')==1;assert domain()==before
   tile(1,2);assert b.js('return s.interaction.blueprint.commands.length')==0;tile(1,2)
   dom('[data-action-id="blueprint:tools"]');dom('[data-action-id="blueprint:sketch:lair"]');tile(1,2)
   assert b.js('return s.interaction.blueprint.commands.length')==2;assert domain()==before
   dom('[data-action-id="blueprint:review"]');g=geometry();assert '-1 Loot, -1 Materials, 1 Rumor' in b.js('return document.querySelector(".game-modal-body").textContent');capture(f'blueprint-review-{w}x{h}.png','Unpaid sequential Dig + Lair quote; original domain unchanged')
   dom('[data-action-id="blueprint:cancel"]');assert domain()==before;assert b.js('return !s.interaction.blueprint&&s.dungeon.upgradeGraphics.commandBuffer.length===0')
   layouts.append({'viewport':[w,h],'review':g})
  record('Five viewports: native Dig/Lair sketch, repeated-cell editing, sequential exact quote, 44px actions and cancellation preserve the complete domain')
  resize(390,844);before=b.js('return {...s.state.resources}');key('o');dom('[data-action-id="blueprint:open"]');dom('[data-action-id="blueprint:sketch:dig"]');tile(1,2);dom('[data-action-id="blueprint:tools"]');dom('[data-action-id="blueprint:sketch:lair"]');tile(1,2);dom('[data-action-id="blueprint:review"]');dom('[data-action-id="blueprint:commit"]')
  assert b.js('return [s.state.tiles[1][2].kind,s.state.rooms[1][2],s.interaction.blueprint??null]')==['dug','lair',None];after=b.js('return {...s.state.resources}');assert after=={'loot':before['loot']-1,'materials':before['materials']-1,'rumor':before['rumor']+1}
  # One paid defender on the constructed tile. No fixture entities are injected.
  key('r');tile(1,2);assert b.js('return s.state.creatures.length')==1;key('i');tile(1,2);before=domain();bar=b.js('const e=document.querySelector(".game-map-action-bar"),r=e.getBoundingClientRect();return {visible:!e.hidden,rect:r.toJSON(),buttons:[...e.querySelectorAll("button")].map(x=>x.getBoundingClientRect().toJSON())}');assert bar['visible'];assert all(x['height']>=44 and x['width']>=44 for x in bar['buttons']);capture('contextual-rat.png','Live paid Rat selected by stable identity in the reserved compact row')
  dom('[data-action-id="inspect:details"]');geometry();assert 'rat-1' in b.js('return document.querySelector(".game-modal-body").textContent');assert domain()==before;capture('contextual-expanded.png','Expanded live inspection lists HP, intent, cosmetic name and current occupants');close();key('o');dom('[data-action-id="roster:open"]');dom('[data-action-id="roster:defenders"]');capture('named-defender.png','Role and HP remain primary beside deterministic name and last-encounter record');close()
  record('Atomic native blueprint commit matches the quote; paid Rat inspection/expanded detail/roster spend nothing and expose stable named identity')
  # A resize discards a pending sketch and its now-stale review.
  key('o');dom('[data-action-id="blueprint:open"]');dom('[data-action-id="blueprint:sketch:dig"]');tile(1,3);before=domain();dom('[data-action-id="blueprint:review"]');resize(844,390);assert domain()==before;assert b.js('return !s.interaction.blueprint&&!document.querySelector(".game-modal")');record('Rotation clears pending blueprint and review without a charge')
  # A real two-pointer TouchEvent sequence must cancel rather than commit the sketch.
  key('o');dom('[data-action-id="blueprint:open"]');dom('[data-action-id="blueprint:sketch:dig"]');tile(1,3);before=domain();v=b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
  def finger(identity,actions):return {'type':'pointer','id':identity,'parameters':{'pointerType':'touch'},'actions':actions}
  def move(x,y):return {'type':'pointerMove','duration':0,'origin':'viewport','x':round(x),'y':round(y)}
  b.call('/actions',{'actions':[finger('pinch0',[move(v['x'],v['y']),{'type':'pointerDown','button':0}])]});step()
  b.call('/actions',{'actions':[finger('pinch1',[move(v['x']+50,v['y']),{'type':'pointerDown','button':0}])]});step()
  b.call('/actions',{'actions':[finger('pinch0',[{'type':'pointerUp','button':0}]),finger('pinch1',[{'type':'pointerUp','button':0}])]});step();assert domain()==before;assert b.js('return !s.interaction.blueprint');record('Native two-pointer pinch discards the sketch and releases both touches without spending')
  # Quick pattern/layer isolation uses genuine built Guard Zone, not a texture fixture.
  resize(390,844);key('g');tile(0,3);key('i');key('f');dom('[data-action-id="show-routes"]');geometry();assert 'TERRITORY:' in b.js('return document.querySelector(".game-modal-body").textContent');capture('tactical-key.png','Current pattern and depth legend with quick isolation controls');dom('[data-action-id="layer:territory"]');close();capture('territory-pattern.png','Actual Guard Zone geometric response boundary, bracket/cross symbols');key('f');dom('[data-action-id="show-routes"]');dom('[data-action-id="layer:all"]');close();capture('combined-pattern.png','Role-letter route, crossed gap ring and Guard territory on the current map');key('f');dom('[data-action-id="show-routes"]');dom('[data-action-id="tactical:off"]');close();capture('clean-map.png','Optional routes/territory/support hidden; required terrain and structures remain')
  record('Native layer isolation/combined/clean controls expose the actual pattern legend and keep ordinary structures readable')
  if a.checkpoint_pack:
   source=Path(a.checkpoint_pack);pack=json.loads(gzip.decompress(source.read_bytes()) if source.suffix=='.gz' else source.read_text());control=next(r for r in pack['runs'] if r['label']=='reserves/control');cp=next(c['text'] for c in control['checkpoints'] if c['wave']==18)
   if not a.allow_development:assert pack['revision']==build['revision'] and pack['dirty'] is False
   def import_checkpoint(text):
    if exists('.game-modal'):close()
    key('o')
    if not exists('[data-action-id="survival:saved"]'):
     close();key('c');key('c');b.js('s.game.loop.wake()');smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!document.querySelector(arguments[0])','[data-action-id="survival:setup"]'));b.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()');dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]')
     if exists('[data-action-id="survival:new-confirmed"]'):dom('[data-action-id="survival:new-confirmed"]')
     key('o')
    dom('[data-action-id="survival:saved"]');b.js('document.querySelector("#checkpoint-import").value=arguments[0]',text);dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]');hold()
    if exists('[data-action-id^="upgrade:"]'):dom('[data-action-id^="upgrade:"]')
    elif exists('.game-modal'):close()
    hold()
   # Import is actual legal history, never counted as eighteen replayed raids.
   for direction in ['treasure','safety']:
    import_checkpoint(cp);key('o');dom('[data-action-id="gossip:open"]');before=domain();dom('[data-action-id="gossip:review:'+direction+'"]');geometry();assert domain()==before;capture('gossip-'+direction+'-review.png','Unpaid exact party review on a legal imported raid-18 checkpoint; prior raids not replayed');close();assert domain()==before
    key('o');dom('[data-action-id="gossip:open"]');dom('[data-action-id="gossip:review:'+direction+'"]');before_resources=b.js('return {...s.state.resources}');dom('[data-action-id="gossip:confirm:'+direction+'"]');paid=b.js('return {resources:{...s.state.resources},gossip:s.state.survival.gossip}');assert paid['resources']=={**before_resources,'loot':before_resources['loot']-3,'materials':before_resources['materials']-1};assert paid['gossip']['direction']==direction;assert paid['gossip']['raid']==19;assert not exists('[data-action-id="gossip:confirm:'+direction+'"]')
    close();key('o');dom('[data-action-id="gossip:open"]');assert domain()!=before;assert not exists('[data-action-id^="gossip:confirm:"]');close()
    saved=b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")');assert json.loads(saved)['state']['survival']['gossip']==paid['gossip'];imports.append({'source':str(source),'revision':pack['revision'],'label':'reserves/control','wave':18,'choice':direction,'precedingRaidsReplayed':False})
   record('Both gossip reviews/cancellations are free; native confirmation charges 3 Loot/1 Material once and stores the exact raid-19 party')
   import_checkpoint(cp);imports.append({'source':str(source),'revision':pack['revision'],'label':'reserves/control','wave':18,'choice':'farm/timeline','precedingRaidsReplayed':False});key('o');dom('[data-action-id="farm:open"]');before=domain();dom('[data-action-id="farm:review"]');geometry();assert domain()==before;capture('farm-project-review.png','Exact voluntary roof charge before confirmation on the legal imported late-run stores');close();assert domain()==before
   key('o');dom('[data-action-id="farm:open"]');dom('[data-action-id="farm:review"]');before_resources=b.js('return {...s.state.resources}');dom('[data-action-id="farm:confirm"]');assert b.js('return s.state.survival.farmRestoration')==1;assert b.js('return {...s.state.resources}')=={**before_resources,'loot':before_resources['loot']-12,'materials':before_resources['materials']-8};capture('farm-project-progress.png','One actual paid native project; no combat reward or automatic ending');close()
   key('o');text=b.js('return document.querySelector(".game-modal-body").textContent');assert 'Jan’s running complaint' in text;capture('jan-callbacks.png','Actual construction and recorded encounter callbacks restored from the legal recipe');close();key('o');dom('[data-action-id="battle:report"]');dom('[data-action-id="battle:filter:timeline"]');geometry();capture('battle-timeline.png','Historical ordered events from the last legally simulated raid in the imported checkpoint; not a replay claim');before=domain();event=b.js('return s.state.battleLedger.report.timeline[0]');dom('[data-action-id="battle:event:'+str(event['sequence'])+'"]');assert b.js('return s.interaction.historicalFocusNote').startswith('HISTORICAL');assert domain()==before;capture('timeline-historical-location.png','Recorded event location explicitly distinguished from current occupants')
   # Fixed bounds under repeated native pattern isolation; no changing domain.
   key('f');dom('[data-action-id="show-routes"]');before=domain();bounds=[]
   for i in range(40):
    dom('[data-action-id="layer:'+['support','territory','all','routes'][i%4]+'"]');bounds.append(b.js('return {children:s.children.list.length,textures:s.textures.getTextureKeys().length,labels:s.dungeon.annotationLabels.size}'));assert domain()==before
   close();capture('support-pattern.png','Live shared support ranges after repeated layer isolation on the legal imported cellar')
   b.js('document.querySelector("canvas").style.filter="grayscale(1) contrast(1.3)"');capture('tactical-grayscale.png','Browser grayscale/contrast presentation probe; the screenshot is unedited and the domain is unchanged');b.js('document.querySelector("canvas").style.filter=""');assert max(x['labels'] for x in bounds)<=64;assert all(len({x['textures'] for i,x in enumerate(bounds) if i%4==layer})==1 for layer in range(4)),bounds
   record('Farm review/cancel is free and one purchase charges exactly once; imported Jan history and timeline focus are factual; forty native layer changes keep bounded labels and stable texture counts per layer')
  assert b.js('return window.errors')==[],b.js('return window.errors')
  (out/'report.json').write_text(json.dumps({'startedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),'build':build,'discoveryOnly':a.allow_development,'reducedMotion':a.reduced_motion,'nativeMapInput':'touch' if a.touch_input else 'mouse','browser':b.capabilities,'checks':checks,'layouts':layouts,'captures':captures,'imports':imports,'layerToggleBounds':bounds,'completedNativeWaves':0,'partialWaveProbes':0,'domainFixtures':False,'humanEvidence':False,'physicalDeviceEvidence':False,'snapshotRules':'Complete state excluding scene message; monotonic clock held fixed for read-only comparisons. All paid construction used native keyboard/canvas controls.','method':__doc__},indent=2)+'\n')
 finally:b.close()
if __name__=='__main__':main()
