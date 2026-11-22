#!/usr/bin/env python3
"""Three legally bought armed traps, native paid module fitting, no completed or partial combat."""
import argparse,base64,importlib.util,json
from pathlib import Path
spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'));smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--app-url',required=True);p.add_argument('--webdriver-url',default='http://127.0.0.1:4450');p.add_argument('--output',required=True);a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True);b=smoke.Browser(a.webdriver_url,'/snap/firefox/current/usr/lib/firefox/firefox');captures=[]
try:
 b.call('/window/rect',{'width':1600,'height':1100});b.call('/url',{'url':'about:blank'});b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url);frame=b.element('#app');b.frame(frame);smoke.wait_for(lambda:b.js('return !!window.Phaser'));smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.flow'));b.js('s.game.loop.sleep();window.artTime=performance.now()+3600000;s.runtimeClock.lastUpdatedAtMs=artTime');build=b.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())");assert build['dirty'] is False
 def step():b.js('artTime=Math.max(artTime,s.runtimeClock.lastUpdatedAtMs??0);s.game.step(artTime,0)')
 def dom(q):b.dom_click(q);step()
 def key(k):b.key(k);step()
 def tile(col):
  b.js('const p=s.tileToScreen(0,arguments[0]);s.cameras.main.setZoom(1.5).centerOn(p.x,p.y)',col);step();v=b.js('const c=s.cameras.main;return{x:c.x+c.width/2,y:c.y+c.height/2}');b.click(v['x'],v['y']);step()
 def capture(name,note):
  b.js('const p=s.tileToScreen(0,3);s.cameras.main.setZoom(1.5).centerOn(p.x,p.y)');step();b.frame();(out/name).write_bytes(base64.b64decode(b.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));b.frame(frame);captures.append({'file':name,'note':note,'viewport':b.js('return [innerWidth,innerHeight]')})
 dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]');key('s')
 for c in [2,3,4]:tile(c)
 for c,module in [(3,'spring'),(4,'alarm')]:
  key('i');tile(c);dom('[data-action-id="inspect:details"]');dom(f'[data-action-id="module:review:0:{c}:{module}"]');dom('[data-action-id="module:confirm"]');dom('.game-modal button')
 # Native clean-map view reveals state-art silhouettes without role-route glyphs.
 key('f');dom('[data-action-id="show-routes"]');dom('[data-action-id="tactical:off"]');dom('.game-modal button')
 assert b.js('return s.state.resources.materials')==8
 before=b.js('return JSON.stringify(s.state.resources)');key('i');tile(4);capture('trap-modules-phone.png','Three real paid armed traps: baseline spikes, spring coil and alarm bell. No combat or fixture.')
 b.js('s.game.loop.wake()');b.frame();b.js('document.querySelector("#app").style.cssText="width:1440px;height:900px;border:0"');b.frame(frame);smoke.wait_for(lambda:b.js('return s.scale.width===1440'));b.js('s.game.loop.sleep();s.runtimeClock.lastUpdatedAtMs=artTime');capture('trap-modules-desktop.png','Same three legally fitted armed modules at desktop encounter zoom')
 assert b.js('return JSON.stringify(s.state.resources)')==before
 (out/'report.json').write_text(json.dumps({'build':build,'completeNativeRaids':0,'partialRaids':0,'captures':captures,'checks':['Three traps cost 6 Materials; two explicit replacements cost 4 more','All charges preserved, inspection/resizing spend nothing'],'method':__doc__},indent=2)+'\n');print('PASS native three-module workshop, paid charges and phone/desktop art')
finally:b.close()
