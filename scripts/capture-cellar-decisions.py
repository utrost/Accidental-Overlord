#!/usr/bin/env python3
"""Native optional-mode UI proof using imports from legal recipe checkpoints.

Storage compatibility faults are explicitly separate fixtures, not balance evidence.
Phone sizes and TouchEvents are emulation; no physical device or human is claimed.
"""
import argparse
import base64
import gzip
import importlib.util
import json
import time
from datetime import datetime, timezone
from pathlib import Path

spec = importlib.util.spec_from_file_location('smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5194/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4450')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--pack', action='append', required=True)
    parser.add_argument('--reduced-motion', action='store_true')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    packs = []
    for name in args.pack:
        path = Path(name)
        packs.append(json.loads(gzip.decompress(path.read_bytes()) if path.suffix == '.gz' else path.read_text()))
    runs = [run for pack in packs for run in pack['runs']]
    captures, checks, layouts = [], [], []
    browser = smoke.Browser(args.webdriver_url, args.browser_binary, args.reduced_motion, True)
    try:
        browser.call('/window/rect', {'width': 1600, 'height': 1200})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app')
        browser.frame(frame)

        def attach():
            smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
            smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
            browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")

        def step():
            browser.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0);s.game.step(window.auditTime,0)')

        def exists(selector):
            return browser.js('return !!document.querySelector(arguments[0])', selector)

        def dom(selector):
            browser.dom_click(selector)
            step()

        def resize(width, height):
            browser.js('s.game.loop.wake()')
            browser.frame()
            browser.js('const f=document.querySelector("#app");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"', width, height)
            browser.frame(frame)
            smoke.wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
            browser.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()')
            step()

        def capture(name):
            smoke.wait_for(lambda: browser.js('return [...document.querySelectorAll(".game-modal img")].every(i=>i.complete&&i.naturalWidth>0)'))
            step()
            browser.frame()
            (output / name).write_bytes(base64.b64decode(browser.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET')))
            browser.frame(frame)
            captures.append(name)

        def fits(label, width, height):
            result = browser.js('const c=document.querySelector(".game-modal"),r=c.getBoundingClientRect();return {bounds:[r.left,r.top,r.right,r.bottom],inner:[innerWidth,innerHeight],overflow:c.scrollWidth-c.clientWidth,buttons:[...c.querySelectorAll("button")].map(b=>({height:b.getBoundingClientRect().height,width:b.getBoundingClientRect().width})),images:[...c.querySelectorAll("img")].map(i=>({loaded:i.complete&&i.naturalWidth>0,height:i.getBoundingClientRect().height,width:i.getBoundingClientRect().width}))}')
            left, top, right, bottom = result['bounds']
            assert left >= 0 and top >= 0 and right <= width + 1 and bottom <= height + 1, result
            assert result['overflow'] <= 1 and all(b['height'] >= 44 for b in result['buttons']), result
            assert browser.js('return [...document.querySelectorAll(".game-modal button")].every(b=>{b.scrollIntoView({block:"nearest"});const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})')
            assert browser.js('const b=document.querySelector(".game-modal-back");if(!b)return true;const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight'), 'Sticky Back left the viewport'
            result['stickyBackVisible']=True
            browser.js('document.querySelector(".game-modal").scrollTop=0')
            layouts.append({'state': label, 'viewport': [width, height], **result})

        def plan():
            if exists('.game-modal') and not exists('[data-action-id="survival:saved"]'):
                dom('.game-modal button')
            if not exists('.game-modal'):
                browser.key('o')
                step()

        def import_checkpoint(text):
            plan()
            dom('[data-action-id="survival:saved"]')
            browser.js('document.querySelector("#checkpoint-import").value=arguments[0]', text)
            dom('[data-action-id="survival:import"]')
            assert exists('[data-action-id="survival:import-confirmed"]')
            dom('[data-action-id="survival:import-confirmed"]')
            assert browser.js('const p=JSON.parse(arguments[0]);return Object.keys(p.state).every(k=>JSON.stringify(p.state[k])===JSON.stringify(s.state[k]))', text)

        def matrix(label):
            for width, height in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
                resize(width, height)
                fits(label, width, height)
                capture(f'{label}-{width}x{height}.png')

        attach()
        build = browser.js("return fetch('version.json').then(r=>r.json())")
        for pack in packs:
            assert build['revision'] == pack['revision'] and build['dirty'] == pack['dirty'], (build, pack['revision'], pack['dirty'])
        dom('[data-action-id="survival:setup"]')
        matrix('contract-setup')
        for contract, goal in [('standard', 12), ('scrap-shortage', 12), ('small-crew', 15), ('split-cellar', 18)]:
            before = browser.js('return [s.state.wave,s.state.phase,JSON.stringify(s.state.resources)]')
            dom('#survival-contract option[value="' + contract + '"]')
            browser.key(' ')
            browser.key('\ue00c')
            step()
            assert browser.js('return [s.state.wave,s.state.phase,JSON.stringify(s.state.resources)]') == before
            browser.js('document.querySelector("#survival-seed").value=" UI-CHECK "')
            dom('[data-action-id="survival:start"]')
            if exists('[data-action-id="survival:new-confirmed"]'):
                dom('[data-action-id="survival:new-confirmed"]')
            assert browser.js('return [s.state.survival.seed,s.state.survival.contract,s.state.phase,s.state.wave]') == ['ui-check', contract, 'preparing', 0]
            assert f'0/{goal}' in browser.js('return s.hud.progress.text')
            browser.key('o')
            step()
            assert f'hold {goal} raids' in browser.js('return document.querySelector(".game-modal-body").textContent').lower()
            dom('[data-action-id="survival:setup"]')
        checks.append('All four contracts start through native selection with actual goals; select Space does not start combat or spend resources')

        styles = [r for r in runs if r.get('specialization')]
        for replay in styles:
            style = replay['specialization']
            def contribution(checkpoint):
                report = json.loads(checkpoint['text'])['state']['battleLedger']['report']
                key = 'materialsRecovered' if style == 'reclamation' else 'upgradeDamage' if style == 'lone-watch' else 'networkHealing'
                return sum(d.get(key, 0) for d in report['defenses'])
            candidates = [c for c in replay['checkpoints'] if c['phase'] == 'wave-complete']
            checkpoint = next((c for c in candidates if contribution(c) > 0), candidates[-1])
            import_checkpoint(checkpoint['text'])
            assert exists('[data-action-id^="upgrade:"]')
            matrix(style + '-choice')
            offers = browser.js('return [...s.state.survival.pendingOffers]')
            dom('.game-modal button')
            assert browser.js('return s.state.survival.pendingOffers') == offers
            plan()
            resources = browser.js('return JSON.stringify(s.state.resources)')
            dom('[data-action-id="battle:report"]')
            matrix(style + '-report')
            assert browser.js('return JSON.stringify(s.state.resources)') == resources
            dom('[data-action-id^="battle:focus:"]')
            assert browser.js('return s.interaction.mode') == 'inspect'
            assert browser.js('return JSON.stringify(s.state.resources)') == resources
            capture(style + '-inspected-post.png')
        checks.append('Legal milestone imports retain offers, show illustrations and detailed reports at four viewports, and inspect posts without spending')

        for contract in ['scrap-shortage', 'small-crew', 'split-cellar']:
            replay = next(r for r in runs if r.get('contract') == contract and r['finalPhase'] == 'run-won')
            import_checkpoint(replay['finalCheckpoint'])
            assert not exists('[data-action-id="survival:continue"]') and not exists('[data-action-id="survival:continue-restless"]')
            matrix(contract + '-result')
            dom('[data-action-id="battle:report"]')
            dom('[data-action-id="battle:results"]')
            assert browser.js('return s.state.wave') == replay['raids'][-1]['wave']
        checks.append('All short contracts end at their actual goal, show safe-turnip art and return from reports without resetting or offering continuation')

        standard = next(r for r in styles if r['finalPhase'] == 'run-won')
        import_checkpoint(standard['finalCheckpoint'])
        assert exists('[data-action-id="survival:continue"]') and exists('[data-action-id="survival:continue-restless"]')
        before = browser.js('return JSON.stringify({resources:s.state.resources,stats:s.state.stats})')
        dom('[data-action-id="survival:continue-restless"]')
        assert browser.js('return [s.state.survival.restless,s.state.phase,s.state.wave]') == [True, 'wave-complete', 12]
        assert browser.js('return JSON.stringify({resources:s.state.resources,stats:s.state.stats})') == before
        dom('.game-modal button')
        plan()
        matrix('restless-notice')
        price = browser.js('return s.state.survival.ordinance.price')
        resources = browser.js('return {...s.state.resources}')
        if resources['loot'] >= price['loot'] and resources['materials'] >= price['materials']:
            dom('[data-action-id="survival:exemption"]')
            assert browser.js('return s.state.survival.ordinance.waived')
            assert browser.js('return s.state.resources.loot') == resources['loot'] - price['loot']
            assert browser.js('return s.state.resources.materials') == resources['materials'] - price['materials']
            assert not exists('[data-action-id="survival:exemption"]')
            assert 'Exemption filed' in browser.js('return document.querySelector(".game-modal-body").textContent')
            capture('restless-exemption-paid.png')
        checks.append('Restless continuation is explicit, pays no duplicate rewards, previews fixed terms and spends an exemption at most once')

        extended = next((r for r in runs if r.get('label') == 'restless/adapt'), None)
        if extended:
            checkpoint = next(c for c in extended['checkpoints'] if c['wave'] == 30)
            import_checkpoint(checkpoint['text'])
            if exists('[data-action-id^="upgrade:"]'):
                choice = browser.js('return s.state.survival.pendingOffers[0]')
                dom('[data-action-id="upgrade:' + choice + '"]')
            for width, height in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
                resize(width, height)
                resources = browser.js('return {...s.state.resources}')
                event = browser.js('return s.state.survival.nextEvent')
                loot = max(0, resources['loot'] - 40) // 10
                materials = max(0, resources['materials'] - 24) // 8
                complaint = min(1, resources['loot'] - loot) if event and event['id'] == 'complaint' and not event.get('resolved') and not event.get('applied') else 0
                for _ in range(6):
                    if browser.js('return s.interaction.waveStartConfirmationPending'):
                        break
                    if exists('.game-modal'):
                        dom('.game-modal button')
                    else:
                        browser.key(' ')
                        step()
                assert browser.js('return [s.state.phase,s.state.wave,s.interaction.waveStartConfirmationPending]') == ['wave-complete', 30, True]
                banner = browser.js('return s.banner.text')
                if width < 700 or height < 720:
                    assert f'{loot+complaint}L / {materials}M charge' in banner and 'WAVE again' in banner, banner
                else:
                    assert f'{loot+complaint} Loot / {materials} Materials charges' in banner, banner
                assert browser.js('return s.state.resources') == resources
                capture(f'pressure-confirmation-{width}x{height}.png')
                browser.key('i')
                step()
                assert not browser.js('return s.interaction.waveStartConfirmationPending')
            checks.append('Real late-run WAVE confirmations show exact charges at all four viewports without starting combat or spending')

            cold = next(c for c in extended['checkpoints'] if c['phase'] == 'wave-complete' and json.loads(c['text'])['state']['survival'].get('ordinance', {}).get('id') == 'cold-cellar')
            import_checkpoint(cold['text'])
            if exists('.game-modal'):
                dom('.game-modal button')
            import re
            assert not browser.js('return s.state.survival.taughtRoles.includes("goose")')
            # The legal recipe can fill every bed. Free one through the normal
            # dismissal flow instead of silently skipping the teaching check.
            while True:
                capacity = re.search(r'Defenders (\d+)/(\d+)', browser.js('return s.hud.detail.text'))
                assert capacity, 'Shared capacity was not exposed in the HUD'
                if int(capacity[1]) < int(capacity[2]):
                    break
                identity = browser.js('return s.state.creatures.find(c=>c.kind==="rat"||c.kind==="goblin")?.id')
                assert identity, 'No ordinary defender can be dismissed for this UI check'
                before_count = browser.js('return s.state.creatures.length')
                resources = browser.js('return s.state.resources')
                plan()
                dom('[data-action-id="survival:posts"]')
                dom('[data-action-id="defender:select:' + identity + '"]')
                dom('[data-action-id="defender:dismiss:' + identity + '"]')
                dom('[data-action-id="defender:confirmed:' + identity + '"]')
                dom('.game-modal button')
                assert browser.js('return s.state.creatures.length') == before_count - 1
                assert browser.js('return s.state.resources') == resources
            assert browser.js('return s.state.resources.loot>=6')
            resize(390, 844)
            target = browser.js('const occupied=s.state.creatures;return s.state.tiles.flat().filter(t=>t.kind==="dug"&&!s.state.board.entries.some(e=>e.row===t.row&&e.col===t.col)&&!s.state.doors[t.row][t.col]&&!occupied.some(c=>c.row===t.row&&c.col===t.col)).sort((a,b)=>(b.row+b.col)-(a.row+a.col))[0]')
            browser.key('j')
            browser.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.setZoom(1.1).centerOn(p.x,p.y)', target['row'], target['col'])
            step()
            point = browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
            browser.click(point['x'], point['y'])
            step()
            assert 'Next raid: 2 honks' in browser.js('return document.querySelector(".game-modal-body").textContent')
            fits('cold-cellar-goose-introduction', 390, 844)
            capture('cold-cellar-goose-introduction.png')
            dom('.game-modal button')
            checks.append('After native dismissals free capacity, a Goose hire under Draft inspection teaches the actual two-honk budget')

        # Explicit storage compatibility fixture: no gameplay/balance evidence is inferred.
        old = json.loads(standard['finalCheckpoint'])
        old['content'] = old['state']['survival']['version'] = 'rumor-economy-v2'
        older = json.dumps(old)
        browser.js('localStorage.clear();localStorage.setItem("accidental-overlord:survival:checkpoint",arguments[0]);location.reload()', older)
        time.sleep(0.1)
        attach()
        dom('[data-action-id="survival:saved"]')
        assert browser.js('return document.querySelector("#checkpoint-older-export").value') == older
        assert not exists('[data-action-id="survival:resume"]')
        capture('older-content-export.png')
        dom('[data-action-id="survival:setup"]')
        browser.js('document.querySelector("#survival-seed").value="new-content"')
        dom('[data-action-id="survival:start"]')
        assert exists('[data-action-id="survival:new-confirmed"]')
        assert browser.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")') == older
        dom('[data-action-id="survival:new-confirmed"]')
        assert browser.js('return localStorage.getItem("accidental-overlord:survival:older-export")') == older
        plan()
        dom('[data-action-id="survival:saved"]')
        assert browser.js('return document.querySelector("#checkpoint-older-export").value') == older
        dom('[data-action-id="survival:delete"]')
        dom('.game-modal button')
        assert browser.js('return localStorage.getItem("accidental-overlord:survival:older-export")') == older
        plan()
        dom('[data-action-id="survival:saved"]')
        dom('[data-action-id="survival:delete"]')
        dom('[data-action-id="survival:delete-confirmed"]')
        assert browser.js('return ["checkpoint","previous","older-export"].every(k=>localStorage.getItem("accidental-overlord:survival:"+k)===null)')
        checks.append('Injected incompatible storage stays exportable, requires replacement confirmation, archives before overwriting, and deletes only after confirmation')
        assert not browser.js('return window.errors'), browser.js('return window.errors')
        report = {'testedAt': datetime.now(timezone.utc).isoformat(), 'build': build, 'reducedMotion': args.reduced_motion,
                  'humanEvidence': False, 'deviceEvidence': False, 'storageFaultsAreFixtures': True,
                  'checks': checks, 'layouts': layouts, 'captures': captures}
        (output / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        print('PASS', len(checks), 'checks;', len(layouts), 'card/viewport cases;', len(captures), 'captures', flush=True)
    finally:
        browser.close()


if __name__ == '__main__':
    main()
