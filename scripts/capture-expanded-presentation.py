#!/usr/bin/env python3
"""Native expanded-cellar UI/recovery proof plus an explicitly injected smaller-board renderer fixture."""
import argparse,base64,gzip,importlib.util,json,time
from pathlib import Path
spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--app-url',default='http://127.0.0.1:5198/overlord/');p.add_argument('--webdriver-url',default='http://127.0.0.1:4449');p.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox');p.add_argument('--reduced-motion',action='store_true');p.add_argument('--late-replay-file');p.add_argument('--output',required=True);a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True)
b=m.Browser(a.webdriver_url,a.browser_binary,a.reduced_motion,True);checks=[];captures=[];states=[]
try:
 b.call('/window/rect',{'width':1600,'height':1200});b.call('/url',{'url':'about:blank'});b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url);frame=b.element('#app');b.frame(frame)
 def attach():
  m.wait_for(lambda:b.js('return !!window.Phaser'));m.wait_for(lambda:b.js('window.s='+m.SCENE+';return !!s?.worldTools'))
  b.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.now=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>window.errors.push(e.message));addEventListener('unhandledrejection',e=>window.errors.push(String(e.reason)))")
 attach();build=b.js("return fetch('version.json').then(r=>r.json())")
 def step(ms=0):b.js('window.now=Math.max(window.now,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.now,arguments[0])',ms)
 def dom(q):b.dom_click(q);step()
 def exists(q):return b.js('return !!document.querySelector(arguments[0])',q)
 def point(row,col,look=False):
  b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)',row,col);step();v=b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
  b.click(v['x'],v['y']+(min(8,6*b.js('return s.cameras.main.zoom')) if look else 0));step();assert b.js('return s.interaction.focusedTile')=={'row':row,'col':col}
 def mode(key):b.key(key);step()
 def place(key,row,col):mode(key);point(row,col)
 def plan():
  if not exists('.game-modal'):mode('o')
 def fits(width,height):
  box=b.js('const c=document.querySelector(".game-modal"),a=document.querySelector(".game-modal-actions");return {r:c.getBoundingClientRect().toJSON(),sw:c.scrollWidth,cw:c.clientWidth,buttons:[...a.querySelectorAll("button")].map(b=>[b.offsetWidth,b.offsetHeight])}')
  assert box['r']['left']>=0 and box['r']['right']<=width+1 and box['r']['top']>=0 and box['r']['bottom']<=height+1 and box['sw']<=box['cw']+1,box
  assert all(w>=44 and h>=44 for w,h in box['buttons']),box
  for _ in range(8):b.key('\ue004');assert b.js('return !!document.activeElement.closest(".game-modal")')
 def resize(w,h):
  b.js('s.game.loop.wake()');b.frame();b.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'",w,h);b.frame(frame)
  m.wait_for(lambda:b.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',w,h));b.js('s.game.loop.sleep()');step()
 def capture(name):
  b.frame();(out/name).write_bytes(base64.b64decode(b.call('/element/'+frame[m.ELEMENT]+'/screenshot',method='GET')));b.frame(frame);captures.append(name)
 dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]');mode('h');assert b.js('return s.state.heroes.length')==0
 for key,row,col in [('d',1,3),('d',1,4),('l',1,3),('l',0,3),('r',0,2),('r',0,3),('r',0,4),('u',1,3),('j',1,4)]:place(key,row,col)
 assert exists('.game-modal');assert b.js('return s.state.phase')=='preparing'
 for w,h in [(320,568),(390,844),(844,390),(1440,900)]:resize(w,h);fits(w,h);capture(f'goose-lesson-{w}x{h}.png')
 dom('.game-modal button');resize(390,844)
 for wave in [1,2,3]:
  for _ in range(6):
   if b.js('return s.state.phase')=='wave-active':break
   if exists('.game-modal'):dom('.game-modal button')
   else:mode(' ')
  assert b.js('return s.state.wave')==wave
  b.js('let i=0;while(s.state.phase==="wave-active"&&i++<6000){window.now+=1000/60;s.game.step(window.now,1000/60)}')
  assert b.js('return s.state.phase')=='wave-complete'
  step(3000)
 assert exists('[data-action-id^="upgrade:"]');offers=b.js('return [...s.state.survival.pendingOffers]');resources=b.js('return {...s.state.resources}')
 for w,h in [(320,568),(390,844),(844,390),(1440,900)]:resize(w,h);fits(w,h);capture(f'pending-choice-{w}x{h}.png')
 assert not b.js('return window.errors'),b.js('return window.errors')
 b.js('location.reload()');time.sleep(.1);attach();dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:resume"]');b.js('window.now=s.runtimeClock.lastUpdatedAtMs')
 assert b.js('return s.state.survival.pendingOffers')==offers and b.js('return s.state.resources')==resources
 assert b.js('return [s.interaction.mode,s.interaction.waveStartConfirmationPending,s.interaction.resetConfirmationPending]')==['dig',False,False]
 dom('[data-action-id="upgrade:'+offers[0]+'"]');plan();dom('[data-action-id="survival:expand"]')
 for w,h in [(320,568),(390,844),(844,390),(1440,900)]:resize(w,h);fits(w,h);capture(f'expansion-offers-{w}x{h}.png')
 dom('[data-action-id="sector:preview:east-store"]');before=b.js('return {resources:{...s.state.resources},box:s.state.heartHp,creatures:s.state.creatures.map(c=>({id:c.id,hp:c.hp,row:c.row,col:c.col})),rooms:s.state.rooms.map(r=>[...r])}')
 for w,h in [(320,568),(390,844),(844,390),(1440,900)]:resize(w,h);fits(w,h);capture(f'expansion-confirm-{w}x{h}.png')
 dom('[data-action-id="sector:confirm:east-store"]')
 after=b.js('return {resources:s.state.resources,box:s.state.heartHp,creatures:s.state.creatures.map(c=>({id:c.id,hp:c.hp,row:c.row,col:c.col})),rooms:s.state.rooms.map(r=>r.slice(0,20))}')
 assert after['resources']=={'loot':before['resources']['loot']+6,'materials':before['resources']['materials']-8,'rumor':before['resources']['rumor']+6};assert after['box']==before['box'] and after['creatures']==before['creatures'] and after['rooms']==before['rooms']
 plan();dom('[data-action-id="survival:expand"]');dom('[data-action-id="sector:preview:south-burrow"]');dom('[data-action-id="sector:confirm:south-burrow"]');assert b.js('return [s.state.tiles.length,s.state.tiles[0].length]')==[24,24]
 assert b.js('return [s.state.phase,s.state.heroes.length]')==['wave-complete',0]
 for w,h in [(320,568),(390,844),(844,390),(1440,900)]:
  resize(w,h);mode('f');dom('[data-action-id="camera:fit"]');capture(f'expanded-fit-{w}x{h}.png')
  mode('i');point(21,11,True);assert b.js('return s.interaction.focusedTile')=={'row':21,'col':11};capture(f'southern-bed-{w}x{h}.png')
  point(2,22,True);assert b.js('return s.interaction.focusedTile')=={'row':2,'col':22}
  plan();dom('[data-action-id="survival:saved"]');fits(w,h);capture(f'saved-run-{w}x{h}.png');dom('#checkpoint-import');b.key(' ');step();assert exists('#checkpoint-import');dom('.game-modal button')
  states.append({'viewport':[w,h],'children':b.js('return s.children.list.length'),'textures':b.js('return s.textures.getTextureKeys().length'),'expandedBounds':[24,24],'picking':True,'modalFocus':True,'fitZoom':b.js('return s.cameras.main.zoom')})
 resize(390,844);plan();dom('[data-action-id="survival:saved"]');export=b.js('return document.querySelector("#checkpoint-export").value');snapshot=b.js('return JSON.stringify(s.state)');stored=b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')
 b.js('document.querySelector("#checkpoint-import").value="{bad"');dom('[data-action-id="survival:import"]');assert b.js('return JSON.stringify(s.state)')==snapshot and b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')==stored
 b.js('document.querySelector("#checkpoint-import").value=arguments[0]',export);dom('[data-action-id="survival:import"]');assert exists('[data-action-id="survival:import-confirmed"]');dom('[data-action-id="survival:import-confirmed"]');assert b.js('return [s.state.wave,s.interaction.mode]')==[3,'dig']
 plan();dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:delete"]');assert b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")') is not None;dom('[data-action-id="survival:delete-confirmed"]');assert b.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")') is None
 dom('.game-modal button');b.js("window.realStorage=window.localStorage;Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('denied','SecurityError')}})")
 place('d',1,8);plan();dom('[data-action-id="survival:saved"]');assert 'unavailable' in b.js('return document.querySelector(".game-modal-body").textContent');assert b.js('return JSON.parse(document.querySelector("#checkpoint-export").value).state.survival.seed')=='turnips';capture('storage-denied-export.png')
 dom('.game-modal button');assert not b.js('return window.errors'),b.js('return window.errors')
 # Explicit renderer-only smaller-board fixture; this is not legal balance evidence.
 b.js("Object.defineProperty(window,'localStorage',{configurable:true,value:window.realStorage});s.clearTitleOverlay();s.loadActiveMissionState();const rows=8,cols=12,box={row:4,col:6};s.state.tiles=Array.from({length:rows},(_,row)=>Array.from({length:cols},(_,col)=>({row,col,kind:row===0&&col<=6||col===6&&row<=4?'dug':'rock'})));s.state.tiles[4][6].kind='heart';for(const k of ['rooms','traps','doors','guardZones'])s.state[k]=Array.from({length:rows},()=>Array(cols).fill(null));s.state.board={rows,cols,box,entries:[{id:'front',row:0,col:0,opensAfter:0}]};s.configureCamera();s.redrawTiles();s.updateHud()")
 for w,h in [(320,568),(390,844),(844,390),(1440,900)]:resize(w,h);mode('f');dom('[data-action-id="camera:fit"]');mode('i');point(4,6,True);capture(f'small-board-fixture-{w}x{h}.png')
 assert not b.js('return window.errors'),b.js('return window.errors')
 late_results=[]
 if a.late_replay_file:
  replay_path=Path(a.late_replay_file);late=json.loads(gzip.decompress(replay_path.read_bytes()) if replay_path.suffix=='.gz' else replay_path.read_text())
  assert late['revision']==build['revision'] and late['dirty']==build['dirty']
  b.js('location.reload()');time.sleep(.1);attach()
  for index,replay in enumerate(late['runs']):
   # These are final checkpoints from ordinary legal transcripts, restored through the import UI.
   plan();dom('[data-action-id="survival:saved"]');b.js('document.querySelector("#checkpoint-import").value=arguments[0]',replay['finalCheckpoint']);dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]')
   assert b.js('return [s.state.phase,s.state.wave,s.state.heartHp,s.state.stats.wavesSurvived]')==[replay['finalPhase'],replay['raids'][-1]['wave'],replay['heartHp'],replay['stats']['wavesSurvived']]
   for w,h in [(320,568),(390,844),(844,390),(1440,900)]:
    resize(w,h);fits(w,h);assert exists('.game-modal[data-variant="result"]');b.js('document.querySelector(".game-modal").scrollTop=0');capture(f'late-result-{index}-{w}x{h}.png')
    # Every action can be scrolled into view; scrolling remains inside the modal.
    assert b.js('const buttons=[...document.querySelectorAll(".game-modal-actions button")];return buttons.every(button=>{button.scrollIntoView({block:"nearest"});const r=button.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})')
    if w in [320,844]:capture(f'late-actions-{index}-{w}x{h}.png')
    late_results.append({'case':index,'seed':replay['seed'],'viewport':[w,h],'wave':replay['raids'][-1]['wave'],'phase':replay['finalPhase'],'focus':True,'actionsReachable':True})
   dom('.game-modal button');assert b.js('return [s.state.wave,s.entities.objectCount,s.entities.motion.count,s.interaction.mode]')==[0,0,0,'dig']
   assert not b.js('return window.errors'),b.js('return window.errors')
 report={'build':build,'reducedMotion':a.reduced_motion,'humanEvidence':False,'deviceEvidence':False,'states':states,'lateResults':late_results,'checks':['Native Goose teaching fits and returns to preparation','Pending choice survives real reload with unchanged offers/resources','Both sectors apply exact costs/discovery and preserve existing state','No automatic combat after exposure','Expanded overview/picking works at four viewports','Modal fields protect Space and trap Tab','Corrupt import leaves current/stored state intact','Validated import requires explicit confirmation','Deletion is explicit and clears both local slots','Denied storage keeps latest valid checkpoint exportable','Renderer-only 8x12 board fixture fits and picks actual Box'],'captures':captures}
 (out/'report.json').write_text(json.dumps(report,indent=2)+'\n');print('PASS',json.dumps(report['checks']),flush=True)
finally:b.close()
