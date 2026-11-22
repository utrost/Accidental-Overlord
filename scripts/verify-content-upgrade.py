#!/usr/bin/env python3
"""Local warm incompatible-content upgrade/rollback with explicit older-export preservation.

Native menus and paid construction only. Raw exports are copied via actual
import controls; no domain fields are injected or silently migrated. This
operates on the named local managed root and performs no remote deployment.
"""
import argparse,base64,importlib.util,json,subprocess
from datetime import datetime,timezone
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('smoke',ROOT/'scripts/browser-smoke.py');smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)
SAVE='accidental-overlord:survival:checkpoint'

def main():
 p=argparse.ArgumentParser(description=__doc__)
 for arg in ['old-artifact','new-artifact','site-root','app-url','output']:p.add_argument('--'+arg,required=True)
 p.add_argument('--old-content',default='rumor-economy-v4');p.add_argument('--new-content',default='rumor-economy-v5')
 p.add_argument('--webdriver-url',default='http://127.0.0.1:4451');p.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox');a=p.parse_args();out=Path(a.output);out.mkdir(parents=True,exist_ok=True);old,new=Path(a.old_artifact).resolve(),Path(a.new_artifact).resolve();manifests={str(x):json.loads((x/'release-manifest.json').read_text()) for x in [old,new]};stages=[];checks=[];started=datetime.now(timezone.utc).isoformat()
 def activate(artifact,name):
  for cmd,flags in [('activate',['--root',a.site_root]),('verify',['--url',a.app_url,'--require-cache-policy'])]:
   result=json.loads(subprocess.check_output(['python3',str(ROOT/'scripts/release.py'),cmd,'--artifact',str(artifact),*flags],text=True));(out/f'{name}-{cmd}.json').write_text(json.dumps(result,indent=2)+'\n')
 activate(old,'before');b=smoke.Browser(a.webdriver_url,a.browser_binary)
 try:
  b.call('/window/rect',{'width':1000,'height':1100});b.call('/url',{'url':'about:blank'});b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",a.app_url);frame=b.element('#app');b.frame(frame)
  def attach(artifact):
   smoke.wait_for(lambda:b.js('return !!window.Phaser'));expected=manifests[str(artifact)]['build'];smoke.wait_for(lambda:b.js('return document.querySelector("meta[name=overlord-revision]")?.content===arguments[0]&&document.querySelector(".game-build-marker")?.dataset.buildRevision===arguments[0]',expected['revision']));smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.worldTools'));b.js('s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener("error",e=>errors.push(e.message));addEventListener("unhandledrejection",e=>errors.push(String(e.reason)))');build=b.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())");assert build==expected;return build
  def reload(artifact):
   b.js('window.warmReloadToken=true;location.reload()');smoke.wait_for(lambda:b.js('return !window.warmReloadToken&&!!window.Phaser'));return attach(artifact)
  def step():b.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0);s.game.step(window.auditTime,0)')
  def dom(q):b.dom_click(q);step()
  def exists(q):return b.js('return !!document.querySelector(arguments[0])',q)
  def key(k):b.key(k);step()
  def tile(row,col):
   b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.setZoom(1.1).centerOn(p.x,p.y)',row,col);step();v=b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}');b.click(v['x'],v['y']);step()
  def saved():return b.js('return localStorage.getItem(arguments[0])',SAVE)
  def same(text):assert b.js('const p=JSON.parse(arguments[0]);return Object.keys(p.state).every(k=>JSON.stringify(p.state[k])===JSON.stringify(s.state[k]))&&s.state.nextCreatureId===p.nextCreatureId&&s.runtimeClock.nextHeroId===p.nextHeroId',text)
  def capture(name):b.frame();(out/name).write_bytes(base64.b64decode(b.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));b.frame(frame)
  def stage(name,build,note):
   assert b.js('return window.errors')==[];stages.append({'stage':name,'build':build,'checkpoint':json.loads(saved()),'note':note});checks.append(note);capture(name+'.png');print('PASS:',note,flush=True)
  def import_text(text):
   b.js('document.querySelector("#checkpoint-import").value=arguments[0]',text);dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]');same(text)
  build=attach(old);dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]');key('r');tile(0,4);older=saved();assert json.loads(older)['content']==a.old_content;same(older);stage('old-native',build,'Old release saves one natively paid Rat with exact domain and allocators')
  activate(new,'upgrade');build=reload(new);dom('[data-action-id="survival:saved"]');assert not exists('[data-action-id="survival:resume"]');assert b.js('return document.querySelector("#checkpoint-older-export").value')==older;assert saved()==older;stage('upgrade-boundary',build,'New release refuses older-content resume and exposes the exact older raw export without changing stored data')
  activate(old,'rollback');build=reload(old);dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:resume"]');same(older);key('s');tile(0,3);older=saved();same(older);stage('rollback-compatible',build,'Actual old artifact rollback resumes the older content exactly and saves a second native paid trap')
  activate(new,'reactivation');build=reload(new);dom('[data-action-id="survival:saved"]');assert b.js('return document.querySelector("#checkpoint-older-export").value')==older;dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]');assert exists('[data-action-id="survival:new-confirmed"]');dom('.game-modal button');assert saved()==older;build=reload(new);dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]');dom('[data-action-id="survival:new-confirmed"]');key('r');tile(0,4);key('s');tile(0,3);newer=saved();assert json.loads(newer)['content']==a.new_content;same(newer);assert b.js('return localStorage.getItem("accidental-overlord:survival:older-export")')==older;stage('new-native',build,'Confirmed new new-content run archives older content verbatim; cancelling replacement preserved older; Rat/trap and Jan setup save natively')
  build=reload(new);dom('[data-action-id="survival:saved"]');dom('[data-action-id="survival:resume"]');same(newer);stage('new-reload',build,'Warm new-content reload resumes the complete new domain and allocators, with transient controls reset')
  activate(old,'second-rollback');build=reload(old);dom('[data-action-id="survival:saved"]');assert not exists('[data-action-id="survival:resume"]');assert b.js('return document.querySelector("#checkpoint-older-export").value')==newer;assert saved()==newer;import_text(older);stage('old-import',build,'Old build refuses newer-content resume, preserves its exact export and restores the matching older-content export through native confirmed import')
  activate(new,'final-reactivation');build=reload(new);dom('[data-action-id="survival:saved"]');assert b.js('return document.querySelector("#checkpoint-older-export").value')==older;import_text(newer);stage('final-new',build,'Final new-content reactivation restores the matching new-content export exactly and leaves the new artifact active locally')
  (out/'report.json').write_text(json.dumps({'startedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),'appUrl':a.app_url,'checks':checks,'stages':stages,'nativeCompletedRaids':0,'deviceEvidence':False,'humanEvidence':False,'method':__doc__},indent=2)+'\n')
 finally:b.close()
if __name__=='__main__':main()
