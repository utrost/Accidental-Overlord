#!/usr/bin/env python3
"""Capture each field-guide role through native menus; no gameplay injection.

Viewport setup and sleeping the render loop are diagnostic; role selection uses
native element key input. Preparation callbacks still consume normal elapsed time.
This completes no raids and is presentation
evidence, not balance, physical-phone or human observation.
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
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4450')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--output', required=True)
    parser.add_argument('--allow-dev-build', action='store_true', help='Discovery only: record an explicitly dirty development build without version.json')
    args = parser.parse_args()
    out = Path(args.output); out.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary)
    captures = []
    started = datetime.now(timezone.utc).isoformat()
    try:
        browser.call('/window/rect', {'width': 1000, 'height': 1100})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app'); browser.frame(frame)
        smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
        browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")
        build = browser.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)")
        if build is None and args.allow_dev_build:
            build = {'revision':browser.js('return document.querySelector(".game-build-marker").dataset.buildRevision'),'dirty':True,'developmentOnly':True}
        assert build is not None, 'Production evidence requires version.json'
        assert browser.js('return document.querySelector(".game-build-marker").dataset.buildRevision') == build['revision']

        def dom(selector): browser.dom_click(selector)
        def close(): dom('.game-modal button')
        def key(value): browser.key(value)

        def role(group, title, name):
            dom('[data-action-id="guide:' + group + '"]')
            smoke.wait_for(lambda: browser.js('return [...document.querySelectorAll(".game-guide-heading img")].every(i=>i.complete&&i.naturalWidth>0)'))
            titles=browser.js('return [...document.querySelector(".game-role-jump").options].slice(1).map(o=>o.textContent)')
            jump=browser.element('.game-role-jump')[smoke.ELEMENT]
            browser.call('/element/'+jump+'/value',{'text':'\ue010'+'\ue013'*(len(titles)-1-titles.index(title))})
            selected=browser.js('return {title:document.querySelector(".game-role-jump").selectedOptions[0].textContent,focus:document.activeElement.tagName}')
            assert selected['title']==title,{'wanted':title,'actual':selected}
            details = browser.js('const section=[...document.querySelectorAll(".game-modal-section")].find(s=>s.querySelector("h2").textContent===arguments[0]);if(!section)throw Error("Missing role");const r=section.querySelector("h2").getBoundingClientRect(),t=document.querySelector(".game-modal-toolbar").getBoundingClientRect();if(r.top<t.bottom||r.bottom>innerHeight)throw Error("Jump hid the role heading");return section.textContent', title)
            browser.frame()
            (out / name).write_bytes(base64.b64decode(browser.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET')))
            browser.frame(frame)
            captures.append({'path': name, 'missionId': browser.js('return s.state.missionId'), 'role': title, 'text': details})

        dom('[data-action-id="survival:setup"]'); dom('[data-action-id="survival:start"]')
        if browser.js('return !!document.querySelector(arguments[0])','[data-action-id="survival:new-confirmed"]'): dom('[data-action-id="survival:new-confirmed"]')
        key('o'); dom('[data-action-id="guide:intruders"]')
        before = browser.js('return JSON.stringify([s.state.tiles,s.state.rooms,s.state.traps,s.state.doors,s.state.creatures,s.state.resources])')
        for group, titles in [('intruders', ['Fighter','Thief','Scout','Inspector','Priest','Shieldbearer']), ('defenders',['Rat','Goblin Stabber','Fungus Tender','Angry Goose'])]:
            for title in titles: role(group,title,title.lower().replace(' ','-')+'-390x844.png')
        assert browser.js('return JSON.stringify([s.state.tiles,s.state.rooms,s.state.traps,s.state.doors,s.state.creatures,s.state.resources])') == before
        close(); key('o'); dom('[data-action-id="survival:setup"]'); close()
        dom('[data-mission-id="suspicious-floor-technology"]'); key('o'); dom('[data-action-id="guide:intruders"]')
        for title in ['Goblin Stabber','Fungus Tender','Angry Goose']: role('defenders',title,'locked-'+title.lower().replace(' ','-')+'-390x844.png')
        role('intruders','Priest','locked-priest-390x844.png')
        role('intruders','Shieldbearer','locked-shieldbearer-390x844.png')
        assert browser.js('return window.errors') == []
        (out / 'report.json').write_text(json.dumps({'startedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),
            'build':build,'browser':browser.capabilities,'captures':captures,'completedNativeRaids':0,
            'deviceEvidence':False,'humanEvidence':False,'method':__doc__},indent=2)+'\n')
        print(f'PASS: {len(captures)} native role/availability closeups; no purchases or domain-layout changes',flush=True)
    finally:
        browser.close()


if __name__ == '__main__': main()
