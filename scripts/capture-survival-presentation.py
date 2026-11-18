#!/usr/bin/env python3
"""Native Fungus hiring, inspection, effects and reset proof in four viewports."""
import argparse, base64, importlib.util, json, time
from pathlib import Path
spec = importlib.util.spec_from_file_location('smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--app-url', default='http://127.0.0.1:5195/overlord/')
    p.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    p.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    p.add_argument('--output', required=True)
    p.add_argument('--reduced-motion', action='store_true')
    a = p.parse_args()
    out = Path(a.output)
    out.mkdir(parents=True, exist_ok=True)
    b = smoke.Browser(a.webdriver_url, a.browser_binary, a.reduced_motion, True)
    states = []
    captures = []
    try:
        b.call('/window/rect', {'width': 1600, 'height': 1200})
        b.call('/url', {'url': 'about:blank'})
        b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", a.app_url)
        frame = b.element('#app')
        b.frame(frame)
        smoke.wait_for(lambda: b.js('return !!window.Phaser'))
        smoke.wait_for(lambda: b.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
        b.js('s.game.loop.sleep();s.audioSettings.enabled=false;window.proofErrors=[];addEventListener("error",e=>proofErrors.push(e.message));addEventListener("unhandledrejection",e=>proofErrors.push(String(e.reason)))')
        build = b.js("return fetch('version.json').then(r=>r.json())")

        def step(ms=0):
            b.js('window.auditTime=Math.max(window.auditTime||performance.now(),s.runtimeClock.lastUpdatedAtMs||0)+arguments[0];s.game.step(auditTime,arguments[0])', ms)

        def button(cid):
            step()
            point = b.js('const x=s.touchButtons.find(x=>x.getData("controlId")===arguments[0]);return {x:x.x+x.width/2,y:x.y+x.height/2}', cid)
            b.click(point['x'], point['y'])
            step()

        def mode(name):
            if b.js('return s.isCompact()'):
                cat = 'monsters' if name in ['rat', 'fungus'] else 'info' if name == 'inspect' else 'build'
                if b.js('return s.interaction.activeTouchCategory') != cat:
                    button(cat)
                button(name)
            else:
                b.key({'dig': 'd', 'lair': 'l', 'rat': 'r', 'fungus': 'u', 'inspect': 'i'}[name])
                step()

        def point(row, col):
            b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)', row, col)
            step()
            v = b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
            b.click(v['x'], v['y'])
            step()

        def capture(name):
            b.frame()
            (out / name).write_bytes(base64.b64decode(b.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET')))
            b.frame(frame)
            captures.append(name)

        def wave():
            for _ in range(2):
                if b.js('return s.isCompact()'):
                    button('wave')
                else:
                    b.key(' ')
                    step()
            if b.js('return !!document.querySelector(".game-modal")'):
                b.dom_click('.game-modal button')
                step()
            assert b.js('return s.state.phase') == 'wave-active'

        def reset():
            for _ in range(2):
                if b.js('return s.isCompact()'):
                    button('reset')
                else:
                    b.key('c')
                    step()
            assert b.js('return [s.state.wave,s.state.phase,s.state.creatures.length,s.state.survival.pendingOffers.length,s.entities.objectCount,s.entities.motion.count,s.interaction.mode]') == [0, 'preparing', 0, 0, 0, 0, 'dig']
        for width, height in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
            b.js('s.game.loop.wake()')
            b.frame()
            b.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", width, height)
            b.frame(frame)
            smoke.wait_for(lambda: b.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
            b.js('s.game.loop.sleep()')
            if not b.js('return [...document.querySelectorAll("[data-action-id]")].some(x=>x.dataset.actionId==="survival:setup")'):
                b.key('o')
                step()
            b.dom_click('[data-action-id="survival:setup"]')
            step()
            if width == 320:
                b.key(' ')
            else:
                b.dom_click('[data-action-id="survival:start"]')
            step()
            assert b.js('return [s.state.phase,s.state.wave,s.state.survival.seed]') == ['preparing',0,'turnips']
            initial = b.js('return s.children.list.length')
            mode('fungus')
            before = b.js('return JSON.stringify(s.state.resources)')
            point(0, 3)
            assert b.js('return JSON.stringify(s.state.resources)') == before
            assert b.js('return s.state.creatures.length') == 0
            mode('dig')
            point(1, 3)
            mode('lair')
            point(1, 3)
            mode('rat')
            point(0, 2)
            mode('fungus')
            point(1, 3)
            assert b.js('return s.state.creatures.map(c=>c.kind)') == ['rat', 'fungus']
            step(3000)
            for raid in [1, 2, 3]:
                wave()
                if raid < 3:
                    b.js('let i=0;while(s.state.phase==="wave-active"&&i++<500){auditTime+=100;s.game.step(auditTime,100)}')
                    step(3000)
            b.js('let i=0;while(s.state.phase==="wave-active"&&s.state.creatures.find(c=>c.kind==="fungus").supportRemaining===6&&i++<500){auditTime+=100;s.game.step(auditTime,100)}')
            assert b.js('return s.state.creatures.find(c=>c.kind==="fungus").supportRemaining') < 6
            mode('inspect')
            point(1, 3)
            assert 'Fungus Tender' in b.js('return s.state.message')
            capture(f'fungus-{width}x{height}.png')
            if a.reduced_motion:
                assert b.js('return s.state.creatures.every(c=>s.entities.ratSprites.get(c.id).angle===0)')
            b.js('let i=0;while(s.state.phase==="wave-active"&&i++<500){auditTime+=100;s.game.step(auditTime,100)}')
            assert b.js('return s.state.phase') == 'wave-complete'
            b.dom_click('.game-modal button')
            b.js('s.game.loop.wake()')
            time.sleep(1.2)
            b.js('s.game.loop.sleep()')
            step()
            assert b.js('return s.entities.effects.size') == 0
            reset()
            after = b.js('return s.children.list.length')
            assert after == initial, (width, height, initial, after)
            reset()
            assert b.js('return s.children.list.length') == initial
            states.append({'viewport': [width, height], 'children': initial, 'postResetChildren': after, 'nativeHealing': True, 'effectsExpired': True, 'resets': 2})
            print('PASS', width, height, 'native hiring/healing/inspection/effect expiry/reset', flush=True)
        assert not b.js('return proofErrors'), b.js('return proofErrors')
        (out / 'report.json').write_text(json.dumps({'build': build, 'reducedMotion': a.reduced_motion, 'humanEvidence': False, 'deviceEvidence': False, 'states': states, 'captures': captures}, indent=2) + '\n')
    finally:
        b.close()
if __name__ == '__main__':
    main()
