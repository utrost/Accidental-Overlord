#!/usr/bin/env python3
"""Capture the explicit playable art fixture with native wave controls and real simulation.

The compact map is staged by ?art-benchmark=1; this is neither a campaign balance
recipe nor a physical-phone/human study. No game resources or entities are injected
by this script. Scene setup pays actual command costs from the Hold 20 budget.
"""
import argparse
import base64
from datetime import datetime, timezone
import hashlib
import importlib.util
import json
from pathlib import Path
import struct
import subprocess

spec = importlib.util.spec_from_file_location('smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5190/overlord/?art-benchmark=1')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    output = Path(args.output); output.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary, touch_input=True)
    captures = []
    try:
        browser.call('/window/rect', {'width': 1600, 'height': 1200})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app'); browser.frame(frame)
        smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.hud'))

        def step(delta=0):
            browser.js('window.auditTime=Math.max(window.auditTime||performance.now(),s.runtimeClock.lastUpdatedAtMs||0)+arguments[0];s.game.step(auditTime,arguments[0])', delta)

        def capture(name, width, height):
            state = browser.js('return {phase:s.state.phase,wave:s.state.wave,resources:s.state.resources,box:s.state.heartHp,heroes:s.state.heroes,creatures:s.state.creatures,zoom:s.cameras.main.zoom}')
            browser.frame()
            png = base64.b64decode(browser.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET'))
            assert struct.unpack('>II', png[16:24]) == (width, height)
            (output / name).write_bytes(png)
            browser.frame(frame)
            captures.append({'file': name, 'viewport': [width, height], 'state': state})

        for index, (width, height) in enumerate([(390, 844), (1440, 900), (320, 568), (844, 390)]):
            browser.js('s.game.loop.wake()')
            browser.frame(); browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", width, height); browser.frame(frame)
            smoke.wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
            if index:
                browser.js('window.previousBenchmarkState=s.state;s.scene.restart()')
                smoke.wait_for(lambda: browser.js('return s.state!==previousBenchmarkState&&s.state.creatures.length===1&&s.state.rooms[4][2]==="treasury"'))
            browser.js('s.game.loop.sleep();window.auditTime=performance.now()')
            step()
            assert browser.js('return [s.state.phase,s.state.wave,s.state.resources.loot,s.state.resources.materials]') == ['preparing', 0, 18, 2]
            capture(f'planning-{width}x{height}.png', width, height)
            for _ in range(2):
                browser.key(' '); step()
            if browser.js('return !!document.querySelector(".game-modal")'):
                browser.dom_click('.game-modal button'); step()
            assert browser.js('return s.state.phase') == 'wave-active'
            engaged = browser.js('''for(let frame=0;frame<3000;frame++){
              auditTime+=1000/60;s.game.step(auditTime,1000/60);
              if(s.state.heroes.some(h=>h.kind==='fighter'&&s.state.creatures.some(c=>Math.abs(h.row-c.row)+Math.abs(h.col-c.col)<=1)))return true;
              if(s.state.phase!=='wave-active')return false;
            }return false''')
            assert engaged, 'The real wave did not reach the staged defender'
            step(100)
            capture(f'combat-{width}x{height}.png', width, height)
        hashes = {str(path): hashlib.sha256(path.read_bytes()).hexdigest() for path in sorted(Path('src').rglob('*.ts')) if not path.name.endswith('.test.ts')}
        report = {'capturedAt': datetime.now(timezone.utc).isoformat(), 'appUrl': args.app_url, 'revision': subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(), 'dirty': bool(subprocess.check_output(['git', 'status', '--porcelain'], text=True).strip()), 'sourceHashes': hashes, 'browser': browser.capabilities['browserName'], 'browserVersion': browser.capabilities['browserVersion'], 'renderer': browser.js("return s.game.renderer.type===Phaser.WEBGL?'webgl':'canvas'"), 'stagedMap': True, 'nativeWaveInput': True, 'manuallyAdvancedClock': True, 'humanEvidence': False, 'physicalDevice': False, 'captures': captures}
        (output / 'benchmark.json').write_text(json.dumps(report, indent=2) + '\n')
        print(f'Captured {len(captures)} playable benchmark views in {output}', flush=True)
    finally:
        browser.close()


if __name__ == '__main__':
    main()
