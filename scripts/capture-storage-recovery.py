#!/usr/bin/env python3
"""Native checkpoint controls with explicitly injected browser-storage faults.

Construction uses ordinary controls. Only persisted data and Storage methods are
altered to exercise failure handling; this is recovery evidence, not balance.
"""
import argparse
import base64
import importlib.util
import json
import time
from pathlib import Path

spec = importlib.util.spec_from_file_location('smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)
SAVE = 'accidental-overlord:survival:checkpoint'
BACKUP = 'accidental-overlord:survival:previous'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5198/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary, False, True)
    checks = []
    try:
        browser.call('/window/rect', {'width': 390, 'height': 844})
        browser.call('/url', {'url': args.app_url})

        def attach():
            smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
            smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
            browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.proofNow=s.runtimeClock.lastUpdatedAtMs??performance.now();window.proofErrors=[];addEventListener('error',e=>proofErrors.push(e.message));addEventListener('unhandledrejection',e=>proofErrors.push(String(e.reason)))")

        def step():
            browser.js('s.game.step(window.proofNow,0)')

        def click(selector):
            browser.dom_click(selector)
            step()

        def plan():
            browser.key('o')
            step()

        def saved():
            plan()
            click('[data-action-id="survival:saved"]')

        def dig(row, col):
            browser.key('d')
            browser.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.setZoom(1.1).centerOn(p.x,p.y)', row, col)
            step()
            point = browser.js('const c=s.cameras.main;return [c.x+c.width/2,c.y+c.height/2]')
            browser.click(*point)
            step()
            assert browser.js('return s.state.tiles[arguments[0]][arguments[1]].kind', row, col) == 'dug'

        def capture(name):
            (output / name).write_bytes(base64.b64decode(browser.call('/screenshot', method='GET')))

        def reload():
            assert not browser.js('return proofErrors')
            browser.js('location.reload()')
            time.sleep(.1)
            attach()

        attach()
        build = browser.js("return fetch('version.json').then(r=>r.json())")
        click('[data-action-id="survival:setup"]')
        click('[data-action-id="survival:start"]')
        dig(1, 3)
        stored = browser.js('return localStorage.getItem(arguments[0])', SAVE)
        previous = browser.js('return localStorage.getItem(arguments[0])', BACKUP)
        assert stored and previous and stored != previous
        browser.js("window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('test quota','QuotaExceededError')}")
        dig(1, 4)
        assert browser.js('return localStorage.getItem(arguments[0])', SAVE) == stored
        assert browser.js('return localStorage.getItem(arguments[0])', BACKUP) == previous
        saved()
        assert 'unavailable or full' in browser.js('return document.querySelector(".game-modal-body").textContent')
        latest = browser.js('return document.querySelector("#checkpoint-export").value')
        assert json.loads(latest)['state']['tiles'][1][4]['kind'] == 'dug'
        capture('quota-memory-export.png')
        checks.append('Quota failure preserves both stored slots and exports the latest legal in-memory construction')
        browser.js('Storage.prototype.setItem=window.originalSetItem')
        reload()
        click('[data-action-id="survival:saved"]')
        click('[data-action-id="survival:resume"]')
        assert browser.js('return s.state.tiles[1][3].kind') == 'dug'
        assert browser.js('return s.state.tiles[1][4].kind') == 'rock'
        checks.append('A fresh page resumes the last successfully stored construction after quota failure')
        browser.js('localStorage.setItem(arguments[0],"{broken")', SAVE)
        reload()
        click('[data-action-id="survival:saved"]')
        assert 'previous valid' in browser.js('return document.querySelector(".game-modal-body").textContent')
        assert browser.js('return document.querySelector("#checkpoint-export").value') == previous
        capture('previous-valid-recovery.png')
        click('[data-action-id="survival:resume"]')
        assert browser.js('return s.state.tiles[1][3].kind') == 'rock'
        checks.append('Corrupt current data exposes and resumes the previous valid checkpoint')
        incompatible = json.loads(stored)
        incompatible['content'] = 'future-incompatible-content'
        browser.js('localStorage.setItem(arguments[0],arguments[2]);localStorage.removeItem(arguments[1])', SAVE, BACKUP, json.dumps(incompatible))
        reload()
        click('[data-action-id="survival:saved"]')
        assert 'another content version' in browser.js('return document.querySelector(".game-modal-body").textContent')
        assert not browser.js('return !!document.querySelector(arguments[0])', '[data-action-id="survival:resume"]')
        before = browser.js('return JSON.stringify(s.state)')
        raw = browser.js('return localStorage.getItem(arguments[0])', SAVE)
        browser.js('document.querySelector("#checkpoint-import").value=arguments[0]', json.dumps(incompatible))
        click('[data-action-id="survival:import"]')
        assert 'another save/content version' in browser.js('return document.querySelector(".game-modal-body").textContent')
        assert browser.js('return JSON.stringify(s.state)') == before
        assert browser.js('return localStorage.getItem(arguments[0])', SAVE) == raw
        capture('incompatible-preserved.png')
        checks.append('Incompatible storage and import show actionable copy, disable resume and preserve current/stored data')
        assert not browser.js('return proofErrors')
        report = {'build': build, 'deviceEvidence': False, 'humanEvidence': False,
                  'method': 'Native controls; deliberate persisted-data/Storage fault injection; no gameplay state injection',
                  'checks': checks}
        (output / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        print('PASS', json.dumps(checks), flush=True)
    finally:
        browser.close()


if __name__ == '__main__':
    main()
