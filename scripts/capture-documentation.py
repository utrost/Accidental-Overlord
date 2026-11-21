#!/usr/bin/env python3
"""Capture current documentation views through native menus and paid commands.

Uses a clean retained production build. Exact iframe sizes emulate viewports;
sleeping/stepping the renderer is diagnostic. No domain state or resources are
injected. Completes no waves: the combat view is an explicitly partial probe.
"""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path

spec = importlib.util.spec_from_file_location('smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', required=True)
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4451')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    out = Path(args.output); out.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary)
    captures = []
    started = datetime.now(timezone.utc).isoformat()
    try:
        browser.call('/window/rect', {'width':1600,'height':1100})
        browser.call('/url', {'url':'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:1440px;height:900px;border:0';document.body.append(f)",args.app_url)
        frame = browser.element('#app'); browser.frame(frame)
        smoke.wait_for(lambda:browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda:browser.js('window.s='+smoke.SCENE+';return !!s?.worldTools'))
        browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")
        build = browser.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())")
        assert build['dirty'] is False
        assert browser.js('return document.querySelector(".game-build-marker").dataset.buildRevision')==build['revision']

        def step(ms=0):
            browser.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])',ms)
        def dom(selector): browser.dom_click(selector);step()
        def key(value): browser.key(value);step()
        def close(): dom('.game-modal button')
        def resize(width,height):
            browser.js('s.game.loop.wake()');browser.frame()
            browser.js('const f=document.querySelector("#app");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"',width,height)
            browser.frame(frame)
            smoke.wait_for(lambda:browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',width,height))
            browser.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()');step()
        def capture(name,description):
            smoke.wait_for(lambda:browser.js('return [...document.querySelectorAll(".game-modal img")].every(i=>i.complete&&i.naturalWidth>0)'))
            step()
            state=browser.js('return {viewport:[innerWidth,innerHeight],missionId:s.state.missionId,phase:s.state.phase,wave:s.state.wave,resources:s.state.resources,defenders:s.state.creatures.length,intruders:s.state.heroes.length,paused:s.interaction.playback.paused}')
            browser.frame()
            (out/name).write_bytes(base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')))
            browser.frame(frame);captures.append({'path':name,'description':description,**state})
        capture('selector-desktop.png','Directly selectable Chapter 1, Hold 20 and optional survival entry; native fresh page')
        resize(390,844);capture('selector-phone.png','Phone-size selector; browser emulation')
        resize(1440,900)
        dom('[data-mission-id="known-nuisance"]')
        key('r')
        for row,col in [(0,4),(0,5)]:
            browser.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)',row,col);step()
            p=browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
            browser.click(p['x'],p['y']);step()
        assert browser.js('return s.state.creatures.length')==2
        key('i');key('f');dom('[data-action-id="camera:fit"]')
        capture('known-nuisance-desktop.png','Fresh finale map after two ordinary paid Rats; native Fit, no injected layout')
        key('o');capture('planning-desktop.png','Native planning board with actual next party, supply choices and navigation')
        close();resize(390,844)
        key('f');dom('[data-action-id="camera:box"]')
        capture('known-nuisance-phone.png','Phone-size finale map and grouped controls; native Find Box framing')
        for _ in range(10):
            if browser.js('return s.state.phase')=='wave-active':break
            if browser.js('return !!document.querySelector(".game-modal")'):close()
            else:key(' ')
        assert browser.js('return s.state.phase')=='wave-active'
        step(1800);key('k');assert browser.js('return s.interaction.playback.paused')
        key('f');dom('[data-action-id="camera:entry"]')
        capture('combat-phone.png','Partial wave-one view paused after 1.8 seconds; paid defenders, no completed-wave claim')
        key('f');capture('view-phone.png','Native VIEW card with motion preference and persistent Back')
        close();key('n');capture('roster-phone.png','Live portrait roster in the same paused partial wave')
        assert browser.js('return window.errors')==[]
        browser.js('window.documentationReloadToken=true;location.reload()')
        smoke.wait_for(lambda:browser.js('return !window.documentationReloadToken&&!!window.Phaser'))
        smoke.wait_for(lambda:browser.js('window.s='+smoke.SCENE+';return !!s?.worldTools&&!!document.querySelector(arguments[0])','[data-action-id="survival:setup"]'))
        browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")
        dom('[data-action-id="survival:setup"]')
        capture('survival-setup-phone.png','Optional seed/contract setup through native planning navigation')
        resize(1440,900);capture('survival-setup-desktop.png','Optional seed/contract setup at desktop size')
        assert browser.js('return window.errors')==[]
        (out/'report.json').write_text(json.dumps({'startedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),'build':build,'browser':browser.capabilities,'captures':captures,'completedNativeWaves':0,'partialWaveProbes':1,'domainFixtures':False,'humanEvidence':False,'physicalDeviceEvidence':False,'method':__doc__},indent=2)+'\n')
        print(f'PASS: {len(captures)} native documentation screenshots; zero completed waves',flush=True)
    finally:
        browser.close()


if __name__=='__main__': main()
