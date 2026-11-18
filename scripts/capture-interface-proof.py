#!/usr/bin/env python3
"""Capture paired interface fixtures and verify native input, layout and focus. Not device/player evidence."""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import struct
import time


def module(name, filename):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(filename))
    value = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(value)
    return value


smoke = module('interface_smoke', 'browser-smoke.py')
visuals = module('interface_visuals', 'capture-visual-proof.py')
VIEWPORTS = [(320, 568), (390, 844), (844, 390), (1440, 900), (700, 720), (1024, 768), (1280, 600)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5194/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--baseline', action='store_true')
    parser.add_argument('--reduced-motion', action='store_true')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary, args.reduced_motion, True)
    captures, checks, states, layouts, contrast, resets = [], [], [], [], [], []
    try:
        browser.call('/window/rect', {'width': 1600, 'height': 1200})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app')
        browser.frame(frame)
        smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
        build = browser.js("return fetch('version.json').then(r=>r.ok?r.json():null).catch(()=>null)")
        browser.js("window.interfaceErrors=[];addEventListener('error',e=>interfaceErrors.push(e.message));addEventListener('unhandledrejection',e=>interfaceErrors.push(String(e.reason)))")

        def paint():
            browser.js('s.runtimeClock.accumulator=0;s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER;s.game.step(performance.now(),0)')

        def snapshot():
            return browser.js('return JSON.stringify({tiles:s.state.tiles,rooms:s.state.rooms,traps:s.state.traps,doors:s.state.doors,guards:s.state.guardZones,resources:s.state.resources,hp:s.state.heartHp,heroes:s.state.heroes,creatures:s.state.creatures,wave:s.state.wave,phase:s.state.phase})')

        def capture(name, width, height):
            paint()
            browser.frame()
            png = base64.b64decode(browser.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET'))
            assert struct.unpack('>II', png[16:24]) == (width, height)
            filename = f'{name}-{width}x{height}.png'
            (output / filename).write_bytes(png)
            browser.frame(frame)
            captures.append(filename)

        def dom_fits(width, height):
            metrics = browser.js("const c=document.querySelector('.game-modal'),a=document.querySelector('.game-modal-actions');return {card:c.getBoundingClientRect().toJSON(),scrollWidth:c.scrollWidth,width:c.clientWidth,bodyBottom:document.querySelector('.game-modal-body').getBoundingClientRect().bottom,actionsTop:a.getBoundingClientRect().top,buttons:[...a.querySelectorAll('button')].map(b=>({width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height,disabled:b.disabled}))}")
            assert metrics['card']['left'] >= 0 and metrics['card']['right'] <= width
            assert metrics['card']['top'] >= 0 and metrics['card']['bottom'] <= height
            assert metrics['scrollWidth'] <= metrics['width'] + 1, metrics
            assert metrics['bodyBottom'] <= metrics['actionsTop'], metrics
            assert all(b['height'] >= 44 and b['width'] >= 44 for b in metrics['buttons']), metrics
            return metrics

        def button(control_id):
            paint()
            point = browser.js('const b=s.touchButtons.find(b=>b.getData("controlId")===arguments[0]);return {x:b.x+b.width/2,y:b.y+b.height/2}', control_id)
            browser.click(point['x'], point['y'])
            paint()

        for width, height in VIEWPORTS:
            browser.js('s.game.loop.wake()')
            browser.frame()
            browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", width, height)
            browser.frame(frame)
            smoke.wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
            browser.js('s.game.loop.sleep();s.startSelectedMission("known-nuisance");s.showTitleOverlay("start")')
            paint()
            assert len(browser.js("return [...document.querySelectorAll('[data-mission-id]')].map(b=>b.dataset.missionId)")) == 7
            dom_fits(width, height)
            capture('selector', width, height)
            browser.dom_click('[data-mission-id="known-nuisance"]')
            paint()
            browser.js("s.state.phase='wave-complete';s.state.wave=3;s.state.stats.wavesSurvived=3;s.state.resources={loot:14,materials:20,rumor:28};s.state.message='Wave held. Rearm the traps and check the next party before committing.';s.interaction.postWaveDialogueKey='wave-complete:3';s.interaction.postWaveDialogueCollapsed=true;s.updateTouchButtons();s.updateHud()")
            paint()
            states.append({'name': 'maintenance', 'viewport': [width, height], 'state': json.loads(snapshot())})
            capture('maintenance', width, height)
            compact = browser.js('return s.isCompact()')
            ui = browser.js('const r=b=>{const v=b.getBounds();return {x:v.x,y:v.y,width:v.width,height:v.height,right:v.right,bottom:v.bottom}};return {hud:r(s.hud),banner:r(s.banner),dialogue:r(s.dialogue),buttons:s.touchButtons.map(r),helper:s.touchHelper?r(s.touchHelper):null,legend:r(s.commandLegend)}')
            assert ui['hud']['right'] <= width and ui['banner']['right'] <= width, ui
            assert all(b['width'] >= 44 and b['height'] >= 44 and b['bottom'] <= height and b['right'] <= width for b in ui['buttons']), ui
            if compact:
                assert ui['dialogue']['bottom'] < ui['helper']['y'], ui
            else:
                assert ui['dialogue']['bottom'] < ui['legend']['y'], ui
            layouts.append({'viewport': [width, height], 'maintenance': ui})
            before = snapshot()
            # Click blank panel decoration, which must consume map input as text does.
            for target in ['hud', 'banner']:
                point = browser.js('const r=s[arguments[0]].getBounds();return {x:r.x+3,y:r.y+3}', target)
                browser.click(point['x'], point['y'])
                paint()
            assert snapshot() == before
            browser.key('o')
            paint()
            dom_fits(width, height)
            capture('planning', width, height)
            # Focus trap: first and last enabled actions cycle without reaching the map.
            browser.js("document.querySelector('.game-modal-actions button:not(:disabled)').focus()")
            browser.call('/actions', {'actions': [{'type': 'key', 'id': 'keyboard', 'actions': [{'type': 'keyDown', 'value': '\ue008'}, {'type': 'keyDown', 'value': '\ue004'}, {'type': 'keyUp', 'value': '\ue004'}, {'type': 'keyUp', 'value': '\ue008'}]}]})
            assert browser.js("const a=[...document.querySelectorAll('.game-modal-actions button:not(:disabled)')];return document.activeElement===a.at(-1)")
            if not args.baseline:
                assert browser.js("return getComputedStyle(document.activeElement).outlineStyle") != 'none'
                capture('planning-focus', width, height)
            browser.key('\ue004')
            assert browser.js("return document.activeElement===document.querySelector('.game-modal-actions button:not(:disabled)')")
            browser.dom_click('.game-modal-actions button')
            paint()
            assert snapshot() == before
            # Confirmations are styled but still require the original second activation.
            if compact:
                button('wave')
            else:
                browser.key(' ')
            paint()
            assert browser.js('return s.interaction.waveStartConfirmationPending')
            assert snapshot() == before
            capture('confirmation', width, height)
            browser.key('m')
            paint()
            assert not browser.js('return s.interaction.waveStartConfirmationPending')
            assert snapshot() == before
            if compact:
                button('info')
                capture('info-audio', width, height)
                previous = browser.js('return s.audioSettings.enabled')
                button('audio')
                assert browser.js('return s.audioSettings.enabled') != previous
                assert snapshot() == before
            # Paired combat/inspection fixtures have identical rule state on each build.
            browser.js(visuals.FIXTURE)
            browser.js("s.state.phase='wave-active';s.state.wave=4;s.state.heroesScheduled=s.state.heroes.length;s.state.heroesSpawnedThisWave=s.state.heroes.length;s.state.message='Intruders at the cellar. Inspect a visitor or defender for health and intent.';s.updateTouchButtons();s.fitCamera();s.updateHud()")
            paint()
            states.append({'name': 'combat', 'viewport': [width, height], 'state': json.loads(snapshot())})
            capture('combat', width, height)
            browser.js("s.setMode('inspect');s.focusTile({row:2,col:4})")
            paint()
            capture('inspection', width, height)
            if not args.baseline and compact:
                assert browser.js("const b=s.touchButtons.find(b=>b.getData('controlId')==='wave');return b.getData('interfaceState')==='disabled'&&!b.input.enabled")
            # Recap and actual selected-mission result cards use the same modal family.
            browser.js("s.startSelectedMission('hold-20');s.state.phase='wave-complete';s.state.wave=10;s.state.stats.wavesSurvived=10;s.showChallengeMilestoneOverlayIfReady([{type:'wave-complete',wave:10}])")
            paint()
            dom_fits(width, height)
            capture('recap', width, height)
            browser.dom_click('.game-modal-actions button')
            paint()
            assert browser.js("return !s.interaction.titleOverlayVisible&&s.state.phase==='wave-complete'")
            browser.js("s.state.phase='run-won';s.state.wave=20;s.state.stats.wavesSurvived=20;s.showTitleOverlay('reset')")
            paint()
            dom_fits(width, height)
            capture('result', width, height)
            checks.append(f'{width}x{height}: selector/planning/recap/results fit; 44px controls; focus trap; protected panels; native confirmation and mute')
            print('PASS', checks[-1], flush=True)

        if not args.baseline:
            for width, height in [(390, 844), (844, 390)]:
                browser.js('s.game.loop.wake()')
                browser.frame()
                browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", width, height)
                browser.frame(frame)
                smoke.wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
                browser.js("s.game.loop.sleep();s.startSelectedMission('known-nuisance');s.showLessonGoal()")
                paint()
                capture('supplies', width, height)
                browser.js("s.state.resources.loot=0;s.state.resources.materials=0;s.showLessonGoal()")
                paint()
                assert browser.js("return document.querySelectorAll('[data-action-id^=\"supply:\"]:disabled').length") == 2
                dom_fits(width, height)
                browser.js("document.querySelector('.game-modal-actions button:not(:disabled)').focus()")
                enabled = browser.js("return document.querySelectorAll('.game-modal-actions button:not(:disabled)').length")
                for _ in range(enabled):
                    browser.key('\ue004')
                    assert not browser.js('return document.activeElement.disabled')
                capture('supplies-disabled-focus', width, height)
                if width == 390:
                    contrast = browser.js("return ['.game-modal','.game-modal-eyebrow','.game-modal-section h2','.game-build-marker','.game-modal button.primary','.game-modal button:not(.primary):not(:disabled)','.game-modal button:disabled'].map(selector=>{const e=document.querySelector(selector),s=getComputedStyle(e);return {selector,foreground:s.color,background:s.backgroundColor}})")
                browser.dom_click('.game-modal-actions button')
                paint()
                before = snapshot()
                button('reset')
                assert browser.js('return s.interaction.resetConfirmationPending')
                assert snapshot() == before
                capture('reset-confirmation', width, height)
                browser.key('d')
                paint()
                assert not browser.js('return s.interaction.resetConfirmationPending')
                point = browser.js("const b=s.touchButtons.find(b=>b.getData('controlId')==='dig');return {x:b.x+b.width/2,y:b.y+b.height/2}")
                browser.call('/actions', {'actions': [{'type': 'pointer', 'id': 'mouse', 'parameters': {'pointerType': 'mouse'}, 'actions': [{'type': 'pointerMove', 'duration': 0, 'origin': 'viewport', 'x': round(point['x']), 'y': round(point['y'])}]}]})
                paint()
                assert browser.js("return s.touchButtons.find(b=>b.getData('controlId')==='dig').getData('interfaceHover')")
                browser.js('s.updateTouchButtons()')
                paint()
                assert browser.js("return s.touchButtons.filter(b=>b.getData('interfaceSelected')).every(b=>b.style.color==='#29372a')")
                capture('selected-hover', width, height)
                assert snapshot() == before
                assert browser.js("return document.querySelector('canvas').tabIndex") == 0
                checks.append(f'{width}x{height}: explicit supplies, disabled choices, focus skipping, protected hover, reset confirmation and focusable canvas')
                print('PASS', checks[-1], flush=True)
            for _ in range(8):
                browser.js('s.game.loop.wake();window.previousState=s.state;window.previousChrome=s.interfaceChrome;s.scene.restart()')
                smoke.wait_for(lambda: browser.js('return s.state!==previousState&&!!s.interfaceChrome&&!!document.querySelector(".game-modal")'))
                browser.js('s.game.loop.sleep()')
                paint()
                sample = browser.js('return {surfaces:s.interfaceChrome.count,expectedSurfaces:5+s.touchButtons.length+(s.touchHelper?1:0),chromeObjects:s.children.list.filter(c=>c===s.interfaceChrome.graphics).length,oldSurfaces:previousChrome.count,oldGraphicsDestroyed:!previousChrome.graphics.scene,entities:s.entities.objectCount,children:s.children.list.length}')
                assert sample['surfaces'] == sample['expectedSurfaces'] and sample['chromeObjects'] == 1
                assert sample['oldSurfaces'] == 0 and sample['oldGraphicsDestroyed'] and sample['entities'] == 0
                resets.append(sample)
            assert len({s['children'] for s in resets}) == 1, resets
            checks.append('Eight scene restarts destroy the previous chrome and retain one decoration layer, bounded registrations and stable children')

            def rgb(value):
                import re
                return tuple(float(v) / 255 for v in re.findall(r'[\d.]+', value)[:3])

            def luminance(color):
                linear = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in color]
                return sum(v * w for v, w in zip(linear, [.2126, .7152, .0722]))

            for row in contrast:
                background = row['background']
                if background == 'rgba(0, 0, 0, 0)':
                    background = 'rgb(239, 225, 188)'
                ratio = (max(luminance(rgb(row['foreground'])), luminance(rgb(background))) + .05) / (min(luminance(rgb(row['foreground'])), luminance(rgb(background))) + .05)
                row['contrastRatio'] = round(ratio, 2)
                assert ratio >= 4.5, row
            checks.append('Computed dialog body, labels, headings, build marker, primary, secondary and disabled text pairs exceed 4.5:1 contrast')

            # The narrow desktop sidebar must also fit the longest actual wave label.
            browser.js('s.game.loop.wake()')
            browser.frame()
            browser.js("const f=document.querySelector('#app');f.style.width='700px';f.style.height='720px'")
            browser.frame(frame)
            smoke.wait_for(lambda: browser.js('return s.scale.width===700&&s.scale.height===720'))
            browser.js("s.game.loop.sleep();s.startSelectedMission('hold-20');s.state.phase='wave-active';s.state.wave=19;s.state.resources={loot:99999,materials:99999,rumor:99999};s.updateHud()")
            paint()
            header = browser.js('const title=s.hud.title.getBounds(),progress=s.hud.progress.getBounds();return {titleRight:title.right,progressLeft:progress.left,progress:s.hud.progress.text,values:s.hud.values.map(t=>({right:t.getBounds().right,text:t.text})),hudRight:s.hud.getBounds().right}')
            assert header['titleRight'] + 4 <= header['progressLeft'], header
            assert '19/20' in header['progress'] and all(value['right'] < header['hudRight'] for value in header['values']), header
            capture('narrow-sidebar-large-values', 700, 720)
            checks.append('700x720: longest active challenge progress and five-digit resource values fit without hiding numeric values')

        errors = browser.js('return interfaceErrors')
        assert not errors, errors
        result = {'createdAt': datetime.now(timezone.utc).isoformat(), 'url': args.app_url, 'build': build, 'baseline': args.baseline, 'reducedMotion': args.reduced_motion, 'browser': browser.capabilities, 'checks': checks, 'captures': captures, 'layouts': layouts, 'pairedStates': states, 'contrast': contrast, 'resets': resets, 'errors': errors, 'evidenceType': 'Desktop Firefox Canvas and emulated input; paused injected maintenance/combat fixtures, native controls. No phone/player observations.'}
        (output / 'interface-proof.json').write_text(json.dumps(result, indent=2))
    finally:
        browser.close()


if __name__ == '__main__':
    main()
