#!/usr/bin/env python3
"""Native seeded-run proof; accelerates time only, never injects game state/resources."""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
import time
from pathlib import Path
spec = importlib.util.spec_from_file_location('smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--app-url', default='http://127.0.0.1:5190/overlord/')
    p.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    p.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    p.add_argument('--replay-file', required=True)
    p.add_argument('--output', required=True)
    p.add_argument('--reduced-motion', action='store_true')
    p.add_argument('--real-time', action='store_true')
    p.add_argument('--run-index', type=int)
    a = p.parse_args()
    out = Path(a.output)
    out.mkdir(parents=True, exist_ok=True)
    data = json.loads(Path(a.replay_file).read_text())
    b = smoke.Browser(a.webdriver_url, a.browser_binary, a.reduced_motion, True)
    checks = []
    runs = []
    captures = []
    try:
        b.call('/window/rect', {'width': 1600, 'height': 1200})
        b.call('/url', {'url': 'about:blank'})
        b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", a.app_url)
        frame = b.element('#app')
        b.frame(frame)
        smoke.wait_for(lambda: b.js('return !!window.Phaser'))
        smoke.wait_for(lambda: b.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
        build = b.js("return fetch('version.json').then(r=>r.ok?r.json():null).catch(()=>null)")
        artifact = b.js("return fetch('release-manifest.json').then(r=>r.ok?r.json():null).catch(()=>null)")
        if artifact:
            assert {k: build[k] for k in ['revision', 'dirty']} == {k: data[k] for k in ['revision', 'dirty']}, 'Replay/build mismatch'
        b.js("if(!arguments[0])s.game.loop.sleep();s.audioSettings.enabled=false;window.auditErrors=[];addEventListener('error',e=>auditErrors.push(e.message));addEventListener('unhandledrejection',e=>auditErrors.push(String(e.reason)))", a.real_time)

        def step(ms=0):
            if a.real_time:
                time.sleep(ms / 1000 if ms > 0 else 0.05)
                return
            b.js('window.auditTime=Math.max(window.auditTime||performance.now(),s.runtimeClock.lastUpdatedAtMs||0)+arguments[0];s.game.step(auditTime,arguments[0])', ms)

        def resize(w, h):
            b.js('s.game.loop.wake()')
            b.frame()
            b.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", w, h)
            b.frame(frame)
            smoke.wait_for(lambda: b.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', w, h))
            b.js('if(!arguments[0])s.game.loop.sleep()', a.real_time)

        def capture(name):
            step()
            b.frame()
            (out / name).write_bytes(base64.b64decode(b.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET')))
            b.frame(frame)
            captures.append(name)

        def dom(selector):
            b.dom_click(selector)
            step()

        def button(cid):
            step()
            point = b.js('const b=s.touchButtons.find(b=>b.getData("controlId")===arguments[0]);if(!b)throw Error("Missing "+arguments[0]);return {x:b.x+b.width/2,y:b.y+b.height/2}', cid)
            b.click(point['x'], point['y'])
            step()

        def seed_run(seed):
            if not b.js('return !!document.querySelector("#survival-seed")'):
                b.key('o')
                step()
                dom('[data-action-id="survival:setup"]')
            step()
            el = b.element('#survival-seed')
            b.call('/element/' + el[smoke.ELEMENT] + '/clear', {})
            b.call('/element/' + el[smoke.ELEMENT] + '/value', {'text': seed})
            dom('[data-action-id="survival:start"]')
            assert b.js('return [s.state.survival.seed,s.state.phase,s.state.wave]') == [seed.strip().lower(), 'preparing', 0]
            b.js('if(!arguments[0])s.game.loop.sleep();s.audioSettings.enabled=false', a.real_time)
            step()

        def fits(w, h):
            m = b.js('const c=document.querySelector(".game-modal"),a=document.querySelector(".game-modal-actions");return {r:c.getBoundingClientRect().toJSON(),sw:c.scrollWidth,cw:c.clientWidth,body:document.querySelector(".game-modal-body").getBoundingClientRect().bottom,actions:a.getBoundingClientRect().top,buttons:[...a.querySelectorAll("button")].map(x=>({w:x.offsetWidth,h:x.offsetHeight}))}')
            assert m['r']['left'] >= 0 and m['r']['right'] <= w and (m['r']['top'] >= 0) and (m['r']['bottom'] <= h), m
            assert m['sw'] <= m['cw'] + 1 and m['body'] <= m['actions'], m
            assert all((x['w'] >= 44 and x['h'] >= 44 for x in m['buttons'])), m
        for w, h in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
            b.js('s.game.loop.wake()')
            b.frame()
            b.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", w, h)
            b.frame(frame)
            smoke.wait_for(lambda: b.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', w, h))
            b.js('if(!arguments[0])s.game.loop.sleep();s.loadActiveMissionState();s.showTitleOverlay("start")', a.real_time)
            step()
            dom('[data-action-id="survival:setup"]')
            fits(w, h)
            capture(f'setup-{w}x{h}.png')
            before = b.js('return JSON.stringify(s.state)')
            b.dom_click('#survival-seed')
            b.key(' ')
            step()
            assert b.js('return JSON.stringify(s.state)') == before and b.js('return !!document.querySelector("#survival-seed")')
            b.key('!')
            b.key('\ue007')
            step()
            assert b.js('return !!document.querySelector("#survival-seed")')
            checks.append(f'{w}x{h}: seed setup fits; invalid seed/Space/Enter protected')
        b.js('s.game.loop.wake()')
        b.frame()
        b.js("const f=document.querySelector('#app');f.style.width='390px';f.style.height='844px'")
        b.frame(frame)
        smoke.wait_for(lambda: b.js('return s.scale.width===390&&s.scale.height===844'))
        b.js('if(!arguments[0])s.game.loop.sleep()', a.real_time)
        seed_run(' TURNIPS ')
        b.key('o')
        step()
        dom('[data-action-id="survival:copy-seed"]')
        assert b.js('return document.querySelector("#shared-survival-seed").value') == 'turnips'
        b.dom_click('#shared-survival-seed')
        b.key('x')
        assert b.js('return document.querySelector("#shared-survival-seed").value') == 'turnips'
        dom('.game-modal button')
        checks.append('Copyable seed is read-only and keyboard input cannot alter the run')
        button('monsters')
        assert b.js('return s.touchButtons.some(x=>x.text==="FUNGUS")')
        button('fungus')
        assert b.js('return s.interaction.mode') == 'fungus'
        checks.append('Fungus hiring reachable in MON; normal mission lock checked after reset')
        for replay_index, replay in enumerate(data['runs']):
            if a.run_index is not None and replay_index != a.run_index:
                continue
            tag = f'{replay_index:02d}-{replay['seed']}-{replay['approach']}'
            seed_run(replay['seed'])
            actual = []
            for expected in replay['raids']:
                wave = expected['wave']
                step(3000)
                for action in [x for x in replay['actions'] if x['wave'] == wave - 1]:
                    if 'upgrade' in action:
                        assert b.js('return [...document.querySelectorAll("[data-action-id]")].some(el=>el.dataset.actionId.startsWith("upgrade:"))')
                        offers = b.js('return [...s.state.survival.pendingOffers]')
                        assert len(set(offers)) == 3
                        fits(b.js('return s.scale.width'), b.js('return s.scale.height'))
                        if replay_index == 0 and wave == 4:
                            for width, height in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
                                resize(width, height)
                                fits(width, height)
                                capture(f'choices-{width}x{height}.png')
                                for _ in range(6):
                                    b.key('\ue004')
                                    assert b.js('return !!document.activeElement?.closest(".game-modal")')
                            resize(390, 844)
                            checks.append('Live milestone choice fits four viewports; Tab focus remains trapped')
                        capture(f'choices-{tag}-{wave - 1}.png')
                        dom('.game-modal button')
                        assert b.js('return s.state.phase') == 'wave-complete'
                        button('wave')
                        assert b.js('return s.state.survival.pendingOffers') == offers
                        dom('[data-action-id="upgrade:' + action['upgrade'] + '"]')
                        assert not b.js('return !!document.querySelector(".game-modal")')
                        continue
                    c = action['command']
                    mode = {'place-room': c.get('room'), 'place-creature': c.get('creature'), 'place-trap': 'trap', 'rearm-trap': 'trap', 'place-guard-zone': 'guard', 'dig': 'dig', 'place-door': 'door', 'seal': 'seal'}[c['type']]
                    category = 'monsters' if mode in ['rat', 'fungus'] else 'build'
                    if b.js('return s.interaction.activeTouchCategory') != category:
                        button(category)
                    button(mode if mode != 'treasury' else 'treasury')
                    b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)', c['row'], c['col'])
                    step()
                    point = b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
                    b.click(point['x'], point['y'])
                    step()
                    assert b.js('return s.interaction.focusedTile') == {'row': c['row'], 'col': c['col']}
                    step(3000)
                step(3000)
                button('wave')
                assert b.js('return s.interaction.waveStartConfirmationPending')
                button('wave')
                if b.js('return !!document.querySelector(".game-modal")'):
                    dom('.game-modal button')
                assert b.js('return [s.state.phase,s.state.wave]') == ['wave-active', wave]
                party = b.js('return [...s.state.survival.committedRaid.heroKinds]')
                assert party == expected['party']
                if replay_index == 0 and wave == 7:
                    if a.real_time:
                        smoke.wait_for(lambda: b.js('return s.state.phase!=="wave-active"||s.state.creatures.some(c=>c.kind==="fungus"&&(c.supportRemaining??0)<6)'), 60)
                    else:
                        b.js('let count=0;while(s.state.phase==="wave-active"&&s.state.creatures.some(c=>c.kind==="fungus"&&(c.supportRemaining??0)===6)&&count++<200){auditTime+=100;s.game.step(auditTime,100)}')
                    b.key('i')
                    step()
                    b.js('const c=s.state.creatures.find(c=>c.kind==="fungus");const p=s.tileToScreen(c.row,c.col);s.cameras.main.centerOn(p.x,p.y)')
                    step()
                    point = b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
                    b.click(point['x'], point['y'])
                    step()
                    assert 'Fungus Tender' in b.js('return s.state.message')
                    capture('fungus-live-inspection.png')
                    checks.append('Native healer inspection shows actual support during combat')
                if a.real_time:
                    smoke.wait_for(lambda: b.js('return s.state.phase!=="wave-active"'), 150)
                else:
                    b.js('let count=0;while(s.state.phase==="wave-active"&&count++<430){auditTime+=350;s.game.step(auditTime,350)}')
                result = b.js('return {wave:s.state.wave,heartHp:s.state.heartHp,...s.state.resources,creatures:s.state.creatures.length,elapsedTicks:s.runtimeClock.elapsedTicks,party:s.state.survival.committedRaid.heroKinds,offers:[...s.state.survival.pendingOffers]}')
                (out / 'last-native-raid.json').write_text(json.dumps({'seed': replay['seed'], 'approach': replay['approach'], 'expected': expected, 'actual': result}, indent=2) + '\n')
                assert result == expected, (replay['seed'], replay['approach'], expected, result)
                actual.append(result)
                assert b.js('return s.state.creatures.filter(c=>c.kind==="fungus").every(c=>c.supportRemaining>=0&&c.supportRemaining<=6)')
            assert b.js('return s.state.phase') == replay['finalPhase']
            assert replay['seed'] in b.js('return document.querySelector(".game-modal").textContent')
            if replay['approach'] == 'supported-defenders':
                capture(f'result-{tag}.png')
            dom('.game-modal button')
            assert b.js('return [s.state.survival.seed,s.state.wave,s.state.survival.upgrades.length,s.state.creatures.length]') == [replay['seed'], 0, 0, 0]
            assert b.js('return [s.entities.objectCount,s.entities.motion.count,s.state.survival.pendingOffers.length,s.interaction.mode]') == [0, 0, 0, 'dig']
            runs.append({'adapt': replay['adapt'], 'supportPlacement': replay['supportPlacement'], 'seed': replay['seed'], 'approach': replay['approach'], 'raids': actual, 'actions': len(replay['actions']), 'finalPhase': replay['finalPhase']})
            (out / 'native-replays.json').write_text(json.dumps(runs, indent=2) + '\n')
            print('PASS', replay['seed'], replay['approach'], len(actual), 'raids', flush=True)
        b.js('s.startSelectedMission("root-cellar-allegedly")')
        step()
        button('monsters')
        assert not b.js('return s.touchButtons.some(b=>b.text==="FUNGUS")')
        b.key('u')
        step()
        assert b.js('return s.interaction.mode') != 'fungus'
        checks.append('Normal missions cannot select Fungus with tray or keyboard')
        assert not b.js('return auditErrors'), b.js('return auditErrors')
        report = {'testedAt': datetime.now(timezone.utc).isoformat(), 'build': build, 'artifactId': artifact['artifactId'] if artifact else None, 'reducedMotion': a.reduced_motion, 'realTime': a.real_time, 'humanEvidence': False, 'deviceEvidence': False, 'checks': checks, 'nativeRuns': len(runs), 'nativeRaids': sum((len(r['raids']) for r in runs)), 'nativeActions': sum((r['actions'] for r in runs)), 'captures': captures}
        (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        print(json.dumps(report, indent=2))
    finally:
        b.close()
if __name__ == '__main__':
    main()
