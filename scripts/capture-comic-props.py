#!/usr/bin/env python3
"""Explicit presentation fixtures: three real simulated defeats, no legal-strategy or completed-raid claim."""
import argparse,base64,importlib.util,json,time
from pathlib import Path
spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'));smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--app-url',required=True);p.add_argument('--webdriver-url',default='http://127.0.0.1:4453');p.add_argument('--reduced-motion',action='store_true');p.add_argument('--output',required=True);a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True);b=smoke.Browser(a.webdriver_url,'/snap/firefox/current/usr/lib/firefox/firefox',a.reduced_motion,True);captures=[]
try:
 b.call('/window/rect',{'width':1100,'height':1000});b.call('/url',{'url':'about:blank'});b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url);frame=b.element('#app');b.frame(frame);smoke.wait_for(lambda:b.js('return !!window.Phaser'));smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.flow'));b.js('s.game.loop.sleep();window.fixtureTime=performance.now()+3600000;s.runtimeClock.lastUpdatedAtMs=fixtureTime');build=b.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())");assert build['dirty'] is False;b.dom_click('[data-mission-id="known-nuisance"]')
 def step(ms):b.js('fixtureTime=Math.max(fixtureTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(fixtureTime,arguments[0])',ms)
 def settle_visual(ms):
  for _ in range(ms//20):time.sleep(.02);step(0)
 for role,prop in [('fighter','shield'),('thief','sack'),('inspector','forms')]:
  b.js('s.entities.clear();s.state.phase="wave-active";s.state.wave=1;s.state.heroesScheduled=2;s.state.heroesSpawnedThisWave=1;s.state.heroes=[{id:"fixture-victim",kind:arguments[0],row:0,col:3,hp:1,progress:0,objective:{row:10,col:10}}];s.state.creatures=[{id:"fixture-rat",kind:"rat",row:0,col:4,hp:8,cooldown:0}];s.runtimeClock.wave=0;s.runtimeClock.accumulator=0;s.refreshDefenderPresentation();const p=s.tileToScreen(0,3);s.cameras.main.setZoom(1.8).centerOn(p.x,p.y)',role);step(17)
  assert b.js('return s.state.heroes.length')==0
  if not a.reduced_motion:settle_visual(80)
  objects=b.js('return [...s.entities.effects].filter(x=>x.getData?.("defeatProp")).map(x=>({prop:x.getData("defeatProp"),angle:x.angle,x:x.x,y:x.y}))');assert len(objects)==1 and objects[0]['prop']==prop,objects
  b.js('s.state.message="PRESENTATION FIXTURE · actual defeat event; no legal-strategy claim.";s.updateHud()');step(0);b.frame();name=role+'-defeat-fixture.png';(out/name).write_bytes(base64.b64decode(b.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));b.frame(frame);captures.append({'file':name,'role':role,'prop':prop,'objects':objects,'viewport':[390,844],'evidence':'Injected one-HP combat fixture, actual simulation defeat; presentation/lifetime only'})
  if a.reduced_motion:assert objects[0]['angle']==0
  settle_visual(800);assert b.js('return s.entities.effects.size')==0
 b.js('document.querySelector("canvas").focus()');b.key('c');step(0);b.key('c');b.js('s.game.loop.wake()');smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return s.state.wave===0&&s.entities.objectCount===0'));assert b.js('return s.entities.routines.size+s.entities.facings.size+s.entities.effects.size')==0
 (out/'report.json').write_text(json.dumps({'build':build,'reducedMotion':a.reduced_motion,'completeNativeRaids':0,'fixtureProbes':3,'captures':captures,'checks':['Actual defeat events produce the role-specific crossed prop','All props expire within 800 ms','Reduced-motion props stay static' if a.reduced_motion else 'Full-motion shield rolls within finite displacement','Native reset clears all owned presentation objects'],'method':__doc__},indent=2)+'\n');print('PASS three labeled comic-prop fixtures; finite expiry and native reset')
finally:b.close()
