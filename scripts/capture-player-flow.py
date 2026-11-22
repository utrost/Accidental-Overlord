#!/usr/bin/env python3
"""Native Firefox proof for contextual onboarding, repair, desktop workspace, readable preferences and saved-run entry.
Emulated viewports/touch are not physical phone or human evidence. Manual time/camera
control only; save/storage fault fixtures and imported prior history are labeled separately.
"""
import argparse,base64,gzip,importlib.util,json
from datetime import datetime,timezone
from pathlib import Path
spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'));smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--app-url',required=True);p.add_argument('--webdriver-url',default='http://127.0.0.1:4450');p.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox');p.add_argument('--output',required=True);p.add_argument('--allow-development',action='store_true');p.add_argument('--reduced-motion',action='store_true');p.add_argument('--touch-input',action='store_true');p.add_argument('--checkpoint-pack');p.add_argument('--legacy-checkpoint-report');a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True);b=smoke.Browser(a.webdriver_url,a.browser_binary,a.reduced_motion,True);checks=[];captures=[];layouts=[];started=datetime.now(timezone.utc).isoformat();completed=0
 def record(s):checks.append(s);print('PASS:',s,flush=True)
 try:
  b.call('/window/rect',{'width':1600,'height':1200});b.call('/url',{'url':'about:blank'});b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url);frame=b.element('#app');b.frame(frame)
  def ready():
   smoke.wait_for(lambda:b.js('return !!window.Phaser'));smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.flow'))
   b.js("s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))");hold()
  def hold():b.js('s.runtimeClock.lastUpdatedAtMs=Math.max(s.runtimeClock.lastUpdatedAtMs??0,performance.now()+3600000);window.auditTime=s.runtimeClock.lastUpdatedAtMs')
  def step(ms=0):b.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])',ms)
  def exists(q):return b.js('return !!document.querySelector(arguments[0])',q)
  def dom(q):
   e=b.js('return [...document.querySelectorAll(arguments[0])].find(e=>e.getBoundingClientRect().height>0&&!e.closest("[hidden]"))',q);assert e,('No visible target',q);b.call('/element/'+e[smoke.ELEMENT]+'/click',{});step();hold()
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
   if a.touch_input:b.call('/actions',{'actions':[{'type':'pointer','id':'flow-finger','parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'origin':'viewport','x':round(v['x']),'y':round(v['y'])},{'type':'pointerDown','button':0},{'type':'pause','duration':60},{'type':'pointerUp','button':0}]}]})
   else:b.click(v['x'],v['y'])
   step();hold()
  ready();build=b.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())") if not a.allow_development else b.js('return {revision:document.querySelector(".game-build-marker").dataset.buildRevision,dirty:true}')
  if not a.allow_development:assert build['dirty'] is False
  dom('[data-action-id="preferences:open"]');before=domain();b.js('document.querySelector("#preference-text").value="1.4";document.querySelector("#preference-motion").value="reduced";document.querySelector("#preference-audio").value="false"');dom('[data-action-id="preferences:apply"]');assert domain()==before
  for w,h in [(390,844),(320,568),(844,390),(700,720),(1440,900)]:resize(w,h);layouts.append(geometry());capture(f'preferences-{w}x{h}.png','Native 140% reading preferences; reflowed card with unchanged domain')
  close();assert exists('[data-mission-id="root-cellar-allegedly"]');record('Selector settings return to selector; 140% reflows five viewport cases without spending')
  resize(390,844);dom('[data-mission-id="root-cellar-allegedly"]');before=domain();dom('[data-action-id="first:open"]');geometry();capture('first-move-phone.png','Optional current prologue task; no purchase made');dom('[data-action-id="first:example"]');assert domain()==before;point=b.js('return s.interaction.guidanceTiles[0]');assert point
  tile(point['row'],point['col']);assert b.js('return !!s.flow.first.ratId');assert b.js('return s.state.creatures.length')==1;record('Native first-move example spends nothing; explicit map purchase creates one Rat and advances task')
  capture('first-rat-phone.png','Actual paid Rat; task now awaits its encounter; 140% map controls')
  for w,h in [(320,568),(844,390),(390,844)]:
   resize(w,h);r=b.js('const c=s.cameras.main,bar=s.mapActionBar.element.getBoundingClientRect(),buttons=s.touchButtons.map(b=>b.getBounds());return{map:[c.x,c.y,c.width,c.height],hudBottom:s.hud.y+s.hud.height,barTop:bar.top,buttons:buttons.map(b=>({x:b.x,y:b.y,width:b.width,height:b.height}))}');assert r['map'][2]>0 and r['map'][3]>=80,r;assert r['map'][1]+r['map'][3]<=r['barTop']+1,r;assert all(b['width']>=44 and b['height']>=44 and b['y']+b['height']<=h for b in r['buttons']),r
   if w<700:assert r['hudBottom']<=r['map'][1],r
   capture(f'large-text-map-{w}x{h}.png','140% actual paid-Rat map: reflowed 44px-or-larger controls and reserved encounter bounds')

  # The next tap on the occupied tile is rejected by ordinary validation.
  before=domain();tile(point['row'],point['col']);assert domain()==before;dom('[data-action-id="repair:open"]');geometry();capture('occupied-repair-phone.png','Actual rejected occupied placement and available inspection action');dom('[data-action-id="repair:tool:inspect"]');assert domain()==before
  key('o');dom('[data-action-id="first:open"]');dom('[data-action-id="first:hide"]');assert not b.js('return s.flow.firstBar()');key('o');dom('[data-action-id="first:open"]');dom('[data-action-id="first:show"]');record('Tasks hide/reopen without changing the run; rejected placement guidance and tool choice are free')
  # Restore default text through native controls before the ordinary complete first encounter.
  key('f');dom('[data-action-id="preferences:open"]');dom('[data-action-id="preferences:reset"]');close();key('r')
  for _ in range(5):
   if b.js('return s.state.phase')=='wave-active':break
   if exists('.game-modal'):close()
   else:key(' ')
  assert b.js('return s.state.phase')=='wave-active'
  for _ in range(600):
   if b.js('return s.state.phase')!='wave-active':break
   step(250)
  assert b.js('return s.flow.first.encounter');phase=b.js('return s.state.phase');assert phase in ['wave-complete','game-over','run-won'],phase;completed+=1
  if exists('.game-modal'):close()
  if b.js('return s.state.creatures.some(c=>c.id===s.flow.first.ratId)'):
   dom('[data-action-id="first:inspect"]')
  else:dom('[data-action-id="first:report"]')
  assert b.js('return s.flow.first.inspected');record('One complete native prologue wave advances only on Rat combat events and explicit health/loss inspection')
  # Desktop workspace reads current shared planning and allows only ordinary legal map edits.
  if exists('.game-modal'):close()
  resize(1440,900);key('o');dom('[data-action-id="workspace:open"]');before=domain();assert exists('.game-workspace:not([hidden])');capture('workspace-desktop.png','Optional native dock uses the reserved left sidebar and current shared planning')
  dom('[data-action-id="workspace:close"]');assert domain()==before;key('o');dom('[data-action-id="workspace:open"]');resize(700,720);assert b.js('return s.flow.workspace.element.hidden');key('o');assert not exists('[data-action-id="workspace:open"]');close();resize(1440,900);assert b.js('return !s.flow.workspace.element.hidden');record('Workspace collapse/resize preserves domain and compact modal alternatives')
  key('f');dom('[data-action-id="preferences:open"]');b.js('document.querySelector("#preference-text").value="1.4"');dom('[data-action-id="preferences:apply"]');close();resize(1100,720);key('o');dom('[data-action-id="workspace:open"]');capture('workspace-large-text-desktop.png','140% dock at its 1100×720 breakpoint, with shared current inspection and independently scrollable facts')
  r=b.js('const p=s.flow.workspace.element.getBoundingClientRect(),legend=s.commandLegend.getBounds();return{right:p.right,bottom:p.bottom,mapLeft:s.cameras.main.x,legendTop:legend.y}');assert r['right']<=r['mapLeft'] and r['bottom']<=r['legendTop'],r
  baseline=b.js('return {children:s.children.list.length,textures:s.textures.getTextureKeys().length,workspaces:document.querySelectorAll(".game-workspace").length}')
  for _ in range(12):dom('[data-action-id="workspace:close"]');b.js('document.querySelector("canvas").focus()');key('o');dom('[data-action-id="workspace:open"]')
  assert b.js('return {children:s.children.list.length,textures:s.textures.getTextureKeys().length,workspaces:document.querySelectorAll(".game-workspace").length}')==baseline
  # Restore standard type; compact helper/layout cases below keep their own settings proof.
  b.js('document.querySelector("canvas").focus()');key('f');dom('[data-action-id="preferences:open"]');dom('[data-action-id="preferences:reset"]');close();resize(1440,900);record('140% dock fits its minimum desktop breakpoint above the keyboard legend; twelve close/reopen cycles retain exact object/texture/DOM counts')
  # A normal paid dig remains legal while docked, and clicking its facts cannot leak to the map.
  b.js('document.querySelector("canvas").focus()');key('d');before=b.js('return {...s.state.resources}');tile(1,1);after=b.js('return {...s.state.resources}');assert after=={'loot':before['loot']-1,'materials':before['materials']+2,'rumor':before['rumor']+1},(before,after)
  before=domain();r=b.js('const r=s.flow.workspace.element.getBoundingClientRect();return{x:r.x+20,y:r.y+120}');b.click(r['x'],r['y']);step();assert domain()==before
  # Start an ordinary second wave; the dock hides during live unpaused combat.
  b.js('document.querySelector("canvas").focus()')
  for _ in range(5):
   if b.js('return s.state.phase')=='wave-active':break
   if exists('.game-modal'):close()
   else:key(' ')
  assert b.js('return s.state.phase')=='wave-active';assert b.js('return s.flow.workspace.element.hidden');step(1000);key('o');dom('[data-action-id="workspace:open"]');assert b.js('return s.interaction.playback.paused&&!s.flow.workspace.element.hidden');frozen=domain();step(20000);assert domain()==frozen;capture('workspace-paused-desktop.png','Paused second native encounter; one partial wave, excluded from completed count');record('Docked native map purchase pays once; panel clicks do not dig; active inspection freezes domain and hides again during live combat')
  dom('[data-action-id="workspace:close"]');b.js('document.querySelector("canvas").focus()');key('c');key('c');b.js('s.game.loop.wake()');smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!document.querySelector(arguments[0])','[data-action-id="survival:setup"]'));ready()
  dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]')
  if exists('[data-action-id="survival:new-confirmed"]'):dom('[data-action-id="survival:new-confirmed"]')
  pnt=b.js('return s.state.tiles.flatMap((row,r)=>row.map((t,c)=>({row:r,col:c,kind:t.kind}))).find(p=>p.kind==="dug"&&!s.state.board.entries.some(e=>e.row===p.row&&e.col===p.col))');key('r');tile(pnt['row'],pnt['col']);saved=b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")');assert saved
  key('f');dom('[data-action-id="preferences:open"]');b.js('document.querySelector("#preference-text").value="1.4";document.querySelector("#preference-motion").value="full";document.querySelector("#preference-audio").value="false"');dom('[data-action-id="preferences:apply"]');close();resize(390,844)
  b.js('window.playerFlowReload=true;location.reload()');smoke.wait_for(lambda:b.js('return !window.playerFlowReload&&!!window.Phaser'));ready();assert b.js('return s.preferences.textScale===1.4&&s.preferences.motion==="full"&&!s.audioSettings.enabled&&!s.reducedMotion');assert exists('.game-continue-card');assert b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')==saved
  for w,h in [(390,844),(320,568),(844,390),(1440,900)]:
   resize(w,h);geometry()
   if w==390 and h==844:
    r=b.js('const c=document.querySelector(".game-modal");c.scrollTop=0;const r=document.querySelector(".game-continue-card button").getBoundingClientRect();return{top:r.top,bottom:r.bottom}');assert r['top']>=0 and r['bottom']<=h,r
   capture(f'continue-{w}x{h}.png','Validated compatible current-content preparation promoted ahead of the unchanged incident choices; abstract read-only saved map')
  assert b.js('return document.querySelectorAll(".game-continue-card svg path").length===7&&s.game.scene.scenes.length===1&&s.state.creatures.length===0')
  dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]');assert exists('[data-action-id="survival:new-confirmed"]');assert b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')==saved;close();b.js('document.querySelector("canvas").focus()');key('c');key('c');b.js('s.game.loop.wake()');smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!document.querySelector(".game-continue-card")'));ready();assert b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')==saved
  dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:delete"]');assert exists('[data-action-id="survival:delete-confirmed"]');close();assert b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')==saved;b.js('document.querySelector("canvas").focus()');key('c');key('c');b.js('s.game.loop.wake()');smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!document.querySelector(".game-continue-card")'));ready()
  dom('[data-action-id="survival:resume"]');expected=json.loads(saved);assert b.js('const expected=arguments[0];return Object.keys(expected).every(k=>JSON.stringify(s.state[k])===JSON.stringify(expected[k]))',expected['state']);assert b.js('return s.state.nextCreatureId')==expected['nextCreatureId'];record('140% text, explicit Full motion and mute survive actual reload; promoted Continue restores exact current-content preparation and allocators without a checkpoint schema change')
  # Save faults below intentionally edit only browser storage, never gameplay fields.
  resize(390,844)
  original=b.js('return {current:localStorage.getItem("accidental-overlord:survival:checkpoint"),previous:localStorage.getItem("accidental-overlord:survival:previous"),older:localStorage.getItem("accidental-overlord:survival:older-export")}')
  def storage_fixture(current,previous):
   b.js('for(const [k,v]of [["accidental-overlord:survival:checkpoint",arguments[0]],["accidental-overlord:survival:previous",arguments[1]]]){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}window.playerFlowReload=true;location.reload()',current,previous);smoke.wait_for(lambda:b.js('return !window.playerFlowReload&&!!window.Phaser'));ready()
  storage_fixture('corrupt-current',saved);assert exists('.game-continue-card');assert 'previous valid' in b.js('return document.querySelector(".game-continue-card").textContent');capture('continue-previous-valid-phone.png','Explicit storage-corruption fixture: fallback checkpoint is validated and labeled; original raw current slot is preserved')
  storage_fixture('corrupt-current',None);assert not exists('.game-continue-card');dom('[data-action-id="survival:saved"]');assert b.js('return document.querySelector("#checkpoint-older-export").value')=='corrupt-current';capture('saved-corrupt-phone.png','Explicit corrupt-storage fixture: no Continue claim; exact raw export remains available')
  if a.legacy_checkpoint_report:
   source=Path(a.legacy_checkpoint_report);legacy=json.loads(gzip.decompress(source.read_bytes()) if source.suffix=='.gz' else source.read_text());payload=legacy['stages'][0]['checkpoint'];assert payload['content']=='rumor-economy-v3';old_text=json.dumps(payload,separators=(',',':'));storage_fixture(old_text,None);assert not exists('.game-continue-card');dom('[data-action-id="survival:saved"]');assert b.js('return document.querySelector("#checkpoint-older-export").value')==old_text;capture('saved-incompatible-phone.png','Prior native v3 checkpoint reserialized from the retained warm report: not advertised as resumable; supplied raw text remains exact for export')
  storage_fixture(None,None);assert not exists('.game-continue-card');record('No-save, corrupt and older-content slots do not appear resumable; validated previous fallback is labeled and supplied raw data stays exportable')
  # Denied preference persistence keeps explicit choices in the tab, never touches run saves.
  dom('[data-action-id="preferences:open"]');b.js('window.realPreferenceStorage=s.preferenceStore.storage;s.preferenceStore.storage=()=>{throw Error("explicit proof: denied storage")};document.querySelector("#preference-text").value="1.2"');dom('[data-action-id="preferences:apply"]');assert b.js('return s.preferences.textScale===1.2');assert 'could not remember' in b.js('return document.querySelector(".game-modal").textContent');capture('preferences-storage-denied.png','Explicit denied-storage fixture: in-tab reading choice still works, failed persistence is disclosed');b.js('s.preferenceStore.storage=window.realPreferenceStorage');dom('[data-action-id="preferences:reset"]');close()
  if a.checkpoint_pack:
   source=Path(a.checkpoint_pack);pack=json.loads(gzip.decompress(source.read_bytes()) if source.suffix=='.gz' else source.read_text());run=next(r for r in pack['runs'] if r['label']=='gossip/treasure-undermaintained');text=run['finalCheckpoint'];assert pack['revision']==build['revision'];assert json.loads(text)['content']==run['version']
   dom('[data-action-id="survival:saved"]');b.js('document.querySelector("#checkpoint-import").value=arguments[0]',text);dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]');assert b.js('return s.state.phase')=='game-over';dom('[data-action-id="survival:incidents"]');assert 'REVIEW SAVED RESULT' in b.js('return document.querySelector(".game-continue-card").textContent');capture('continue-defeat-result-phone.png','Legal imported terminal checkpoint: result review, not a promise to resume active play; preceding 15 raids not replayed');dom('.game-continue-card button');assert b.js('return s.state.phase==="game-over"&&s.state.heartHp===0');record('A legal terminal checkpoint is promoted as result review, retaining its actual defeat and unchanged import/replacement confirmation')
  # Ordinary legal scenario commands produce real capacity and route failures.
  if exists('.game-modal') and exists('[data-action-id="survival:incidents"]'):dom('[data-action-id="survival:incidents"]')
  if not exists('[data-mission-id="known-nuisance"]'):
   if exists('.game-modal'):close()
   key('o');dom('[data-action-id="survival:setup"]');close()
  dom('[data-mission-id="known-nuisance"]');assert not b.js('return s.flow.firstBar()');key('r')
  floor=b.js('return s.state.tiles.flatMap((row,r)=>row.map((t,c)=>({row:r,col:c,kind:t.kind}))).filter(p=>p.kind==="dug")')
  for point in floor[:10]:
   tile(point['row'],point['col'])
   if b.js('return s.flow.repair?.reason')=='rat-capacity-full':break
  assert b.js('return s.flow.repair?.reason')=='rat-capacity-full';before=domain();dom('[data-action-id="repair:open"]');capture('capacity-repair-phone.png','Real capacity rejection after ordinary paid Rats; Lair guidance respects current budget/unlocks');assert domain()==before;close()
  # Door/Seal reject the permanent route with the exact validator-owned existing route.
  b.js('document.querySelector("canvas").focus()');key('v');point=next(p for p in floor if p['row']==0 and p['col']==4);tile(point['row'],point['col'])
  if b.js('return s.flow.repair?.reason')=='turnip-route-blocked':
   before=domain();dom('[data-action-id="repair:open"]');capture('route-repair-phone.png','Actual route-blocking Seal rejected without spending');dom('[data-action-id="repair:focus"]');assert domain()==before;assert b.js('return s.interaction.guidanceTiles.length')>1;capture('protected-route-phone.png','Rejected cell and validator-owned permanent route, with no automatic edit');key('d');assert b.js('return !s.interaction.guidanceTiles');record('Real capacity and protected-route failures disclose legal remedies and clear route marks when the tool changes')
  else:raise AssertionError(('Expected protected-route failure',b.js('return s.flow.repair?.reason'),b.js('return s.state.message')))
  assert b.js('return window.errors')==[]
  (out/'report.json').write_text(json.dumps({'startedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),'build':build,'nativeMapInput':'touch' if a.touch_input else 'mouse','browser':b.capabilities,'checks':checks,'layouts':layouts,'captures':captures,'completedNativeWaves':completed,'partialNativeWavesExcluded':1,'storageFaultFixtures':3,'olderNativeCheckpointPreservation':bool(a.legacy_checkpoint_report),'importedTerminalHistoriesNotReplayed':1 if a.checkpoint_pack else 0,'humanEvidence':False,'physicalDeviceEvidence':False,'discoveryOnly':a.allow_development,'method':__doc__},indent=2)+'\n')
 finally:b.close()
if __name__=='__main__':main()
