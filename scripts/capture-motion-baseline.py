#!/usr/bin/env python3
"""Timed motion comparison on the retained pre-playability build; staged actors, not balance/device evidence."""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import time

def module(name,filename):
    spec=importlib.util.spec_from_file_location(name,Path(__file__).with_name(filename))
    result=importlib.util.module_from_spec(spec);spec.loader.exec_module(result);return result

smoke=module('smoke','browser-smoke.py');feedback=module('feedback','capture-feedback-proof.py')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url',default='http://127.0.0.1:5194/overlord/')
    parser.add_argument('--webdriver-url',default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--output',required=True)
    args=parser.parse_args();output=Path(args.output);output.mkdir(parents=True,exist_ok=True)
    browser=smoke.Browser(args.webdriver_url,args.browser_binary)
    sequences=[]
    try:
        browser.call('/window/rect',{'width':1600,'height':1200});browser.call('/url',{'url':'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",args.app_url)
        frame=browser.element('#app');browser.frame(frame)
        smoke.wait_for(lambda:browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda:browser.js('window.s='+smoke.SCENE+';return !!s?.entities'))
        build=browser.js("return fetch('release-manifest.json').then(r=>r.json())");assert not build['build']['dirty']
        for name in ['brace','combat','death','theft','disarm','citation','return-home']:
            browser.js(feedback.SETUP,'combat' if name=='brace' else name)
            if name=='brace':browser.js('s.state.heroes[0].progress=.7;s.state.creatures[0].cooldown=.1')
            if name=='return-home':browser.js('s.state.creatures[0].cooldown=0')
            browser.js('const p=s.tileToScreen(0,4);s.cameras.main.setZoom(1.1).centerOn(p.x,173);const now=performance.now();s.runtimeClock.lastUpdatedAtMs=now;s.runtimeClock.accumulator=0;s.game.step(now+17,17);s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER;window.motionStarted=performance.now();s.game.loop.wake()')
            frozen=browser.js('return JSON.stringify(s.toSimulationState())');samples=[]
            for target in [0,160,700]:
                elapsed=browser.js('return performance.now()-motionStarted')
                if elapsed<target:time.sleep((target-elapsed)/1000)
                sample=browser.js("return {elapsedMs:performance.now()-motionStarted,effects:s.entities.effects.size,actors:[...s.state.heroes,...s.state.creatures].map(e=>{const b=s.entities.heroSprites.get(e.id)||s.entities.ratSprites.get(e.id);return {id:e.id,kind:e.kind,hp:e.hp,angle:b.angle,x:b.x,y:b.y}})}")
                assert browser.js('return JSON.stringify(s.toSimulationState())')==frozen
                browser.frame();filename=f'before-{name}-{target}-390x844.png'
                (output/filename).write_bytes(base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));browser.frame(frame)
                samples.append({'file':filename,**sample})
            assert samples[-1]['effects']==0
            sequences.append({'fixture':name,'samples':samples});browser.js('s.game.loop.sleep()')
        report={'capturedAt':datetime.now(timezone.utc).isoformat(),'revision':build['build']['revision'],'artifactId':build['artifactId'],'dirty':False,'browser':browser.capabilities['browserName'],'browserVersion':browser.capabilities['browserVersion'],'viewport':[390,844],'zoom':1.1,'evidenceType':'Injected before-motion fixtures; one rules tick then real presentation time with rules frozen','deviceEvidence':False,'humanEvidence':False,'sequences':sequences}
        (output/'motion-before.json').write_text(json.dumps(report,indent=2)+'\n');print(f'Captured {len(sequences)} baseline timed sequences')
    finally:browser.close()

if __name__=='__main__':main()
