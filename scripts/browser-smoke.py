#!/usr/bin/env python3
"""Firefox WebDriver regressions for runtime, P2 presentation and responsive UI contracts.

Run geckodriver separately and point --app-url at a local dev or production server.
Layout/lifecycle tests use explicit scene fixtures. --replay-file additionally
replays the generated legal Hold 20 transcript through native canvas controls;
only time is accelerated. This is not real-phone or fresh-player evidence.
"""
import argparse
import base64
from datetime import datetime, timezone
import json
import struct
import statistics
from pathlib import Path
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ELEMENT = 'element-6066-11e4-a52e-4f735466cecf'
SCENE = 'Phaser.Display.Canvas.CanvasPool.pool.find(x=>x.parent?.scene?.loadActiveMissionState)?.parent.scene'


class Browser:
    def __init__(self, endpoint, binary=None, reduced_motion=False, touch_input=False):
        self.endpoint = endpoint.rstrip('/')
        self.session = ''
        options = {'args': ['-headless'], 'env': {'MOZ_DISABLE_CONTENT_SANDBOX': '1'}, 'prefs': {'browser.shell.checkDefaultBrowser': False, 'security.sandbox.content.level': 0, 'ui.prefersReducedMotion': 1 if reduced_motion else 0}}
        if touch_input:
            # Firefox's testing override exercises real TouchEvents without claiming a device.
            options['prefs'].update({'dom.w3c_touch_events.enabled':1, 'dom.w3c_touch_events.legacy_apis.enabled':True, 'dom.maxtouchpoints.testing.value':5})
        if binary:
            options['binary'] = binary
        result = self.call('/session', {'capabilities': {'alwaysMatch': {'browserName': 'firefox', 'moz:firefoxOptions': options}}}, session=False)
        self.session = result['sessionId']
        self.capabilities = result['capabilities']

    def call(self, path, body=None, method='POST', session=True):
        url = self.endpoint + ('/session/' + self.session if session else '') + path
        payload = json.dumps(body).encode() if body is not None else None
        try:
            with urlopen(Request(url, data=payload, method=method, headers={'Content-Type': 'application/json'}), timeout=120) as response:
                result = json.load(response)['value']
        except HTTPError as error:
            raise RuntimeError(json.load(error).get('value', {'error': str(error)})) from error
        if isinstance(result, dict) and result.get('error'):
            raise RuntimeError(result)
        return result

    def js(self, script, *args):
        return self.call('/execute/sync', {'script': script, 'args': list(args)})

    def frame(self, frame=None):
        self.call('/frame', {'id': frame})

    def element(self, selector):
        return self.call('/element', {'using': 'css selector', 'value': selector})

    def click(self, x, y):
        self.call('/actions', {'actions': [{'type': 'pointer', 'id': 'mouse', 'parameters': {'pointerType': 'mouse'}, 'actions': [
            {'type': 'pointerMove', 'duration': 0, 'origin': 'viewport', 'x': round(x), 'y': round(y)}, {'type': 'pointerDown', 'button': 0}, {'type': 'pointerUp', 'button': 0},
        ]}]})

    def dom_click(self, selector):
        self.call('/element/' + self.element(selector)[ELEMENT] + '/click', {})

    def key(self, key):
        self.call('/actions', {'actions': [{'type': 'key', 'id': 'keyboard', 'actions': [{'type': 'keyDown', 'value': key}, {'type': 'keyUp', 'value': key}]}]})
        time.sleep(0.05)

    def close(self):
        if self.session:
            self.call('', method='DELETE')


def wait_for(predicate, timeout=20):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        if predicate():
            return
        time.sleep(0.1)
    raise AssertionError('Timed out waiting for the game')


def run(args):
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    browser = Browser(args.webdriver_url, args.browser_binary, args.reduced_motion, args.touch_input)
    results = []
    started = datetime.now(timezone.utc).isoformat()
    frame = None
    artifact = None
    replay_source = None
    native_real_time = False

    def record(message):
        results.append(message)
        print('PASS:', message, flush=True)

    def resize(width, height):
        was_running = browser.js('return s.game.loop.running')
        if not was_running:
            browser.js('s.game.loop.wake()')
        browser.frame()
        browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", width, height)
        browser.frame(frame)
        wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
        time.sleep(0.05)
        if not was_running:
            browser.js('s.game.loop.sleep()')

    def screenshot(name):
        browser.frame()
        data = browser.call('/element/' + frame[ELEMENT] + '/screenshot', method='GET')
        png = base64.b64decode(data)
        dimensions = struct.unpack('>II', png[16:24])
        expected = browser.js('const r=document.querySelector("#app").getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]')
        assert list(dimensions) == expected, (name, dimensions, expected)
        (output / name).write_bytes(png)
        browser.frame(frame)

    def modal_fits(width, height):
        metrics = browser.js("const card=document.querySelector('.game-modal'),body=document.querySelector('.game-modal-body'),actions=document.querySelector('.game-modal-actions');return {card:card.getBoundingClientRect().toJSON(),bodyBottom:body.getBoundingClientRect().bottom,actionsTop:actions.getBoundingClientRect().top,buttons:[...actions.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)}")
        assert metrics['bodyBottom'] <= metrics['actionsTop'], metrics
        assert metrics['card']['x'] >= 0 and metrics['card']['right'] <= width and metrics['card']['bottom'] <= height, metrics
        assert all(height >= 44 for height in metrics['buttons']), metrics

    def step(delta=0):
        if native_real_time:
            time.sleep(delta / 1000 if delta > 0 else .05)
            return
        browser.js('window.auditTime=Math.max(window.auditTime||performance.now(),s.runtimeClock.lastUpdatedAtMs||0)+arguments[0];s.game.step(auditTime,arguments[0])', delta)

    def button(label):
        # Manual clock mode must process newly created Phaser interactive objects.
        step()
        point = browser.js('const b=s.touchButtons.find(b=>b.text===arguments[0]);if(!b)throw Error("Missing button "+arguments[0]);return {x:b.x+b.width/2,y:b.y+b.height/2}', label)
        browser.click(point['x'], point['y'])
        step()

    def dom_button(selector='.game-modal button'):
        browser.dom_click(selector)
        step()

    try:
        # Production artifacts identify the exact bytes under test. A Vite
        # development server has no release manifest.
        try:
            with urlopen(args.app_url.rstrip('/') + '/release-manifest.json', timeout=10) as response:
                artifact = json.load(response)
        except (HTTPError, json.JSONDecodeError):
            pass
        browser.call('/window/rect', {'width': 1600, 'height': 1200})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app')
        browser.frame(frame)
        wait_for(lambda: browser.js('return !!window.Phaser'))
        wait_for(lambda: browser.js('window.s=' + SCENE + ';return !!s?.hud'))
        browser.js("window.auditErrors=[];window.addEventListener('error',e=>auditErrors.push(String(e.message||e.target?.src)),true);window.addEventListener('unhandledrejection',e=>auditErrors.push(String(e.reason)))")
        assert browser.js('return !!s.dungeon?.tileGraphics && !!s.entities')
        assert browser.js("return matchMedia('(prefers-reduced-motion: reduce)').matches") == args.reduced_motion
        mission_ids = browser.js("s.showTitleOverlay('start');return [...document.querySelectorAll('[data-mission-id]')].map(b=>b.dataset.missionId)")
        assert len(mission_ids) == 8
        for width, height in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
            resize(width, height)
            for mission in mission_ids:
                browser.js("s.showTitleOverlay('start')")
                modal_fits(width, height)
                if mission == mission_ids[0]:
                    screenshot(f'selector-{width}x{height}.png')
                browser.dom_click('[data-mission-id="' + mission + '"]')
                assert browser.js('return [s.state.missionId,s.state.phase,s.interaction.mode]') == [mission, 'preparing', 'dig']
            record(f'{width}x{height}: all eight incident actions reachable; modal content does not overlap')

        intro_cases = [('root-cellar-allegedly', 1), ('root-cellar-allegedly', 7), ('visible-wealth-was-a-mistake', 2), ('suspicious-floor-technology', 2), ('municipal-dungeon-rating', 2), ('door-with-aspirations', 1), ('door-with-aspirations', 2), ('known-nuisance', 1), ('hold-20', 4)]
        for width, height in [(320, 568), (844, 390), (1440, 900)]:
            resize(width, height)
            for mission, wave in intro_cases:
                browser.js("s.startSelectedMission(arguments[0]);s.state.wave=arguments[1]-1;s.state.stats.wavesSurvived=s.state.wave;s.showMechanicIntroOverlay(arguments[1])", mission, wave)
                modal_fits(width, height)
                browser.dom_click('.game-modal button')
                assert browser.js('return [s.state.phase,s.state.wave]') == ['wave-active', wave]
            for mission in ['root-cellar-allegedly', 'visible-wealth-was-a-mistake', 'hold-20']:
                for phase in ['run-won', 'game-over']:
                    browser.js("s.startSelectedMission(arguments[0]);s.state.phase=arguments[1];s.showTitleOverlay('reset')", mission, phase)
                    modal_fits(width, height)
                    browser.dom_click('.game-modal button')
                    wait_for(lambda: browser.js("return s.state.phase==='preparing'&&document.querySelector('#game-modal-title')?.textContent==='Accidental Overlord'"))
            record(f'{width}x{height}: role introductions and terminal card actions remain reachable')

        for width, height in [(390, 844), (844, 390), (1440, 900), (390, 844)]:
            resize(width, height)
            browser.js("s.startSelectedMission('known-nuisance');s.interaction.mode='dig';const p=s.tileToScreen(1,4);s.cameras.main.centerOn(p.x,p.y)")
            time.sleep(0.05)
            metrics = browser.js('const c=s.cameras.main;return {point:{x:c.x+c.width/2,y:c.y+c.height/2},loot:s.state.resources.loot,buttons:s.touchButtons.map(b=>({visible:b.visible,x:b.x,y:b.y,width:b.width,height:b.height}))}')
            assert all(b['visible'] and b['x'] >= 0 and b['y'] + b['height'] <= height and b['x'] + b['width'] <= width for b in metrics['buttons'])
            assert bool(metrics['buttons']) == (width < 700 or height < 720)
            browser.click(metrics['point']['x'], metrics['point']['y'])
            assert browser.js('return [s.state.tiles[1][4].kind,s.state.resources.loot]') == ['dug', metrics['loot'] - 1]
            screenshot(f'play-{width}x{height}.png')
            record(f'{width}x{height}: controls relayout and native tile picking agree after resizing')

        focal = browser.js('const c=s.cameras.main;window.zoomPoint={x:c.x+42,y:c.y+31};const before=c.getWorldPoint(zoomPoint.x,zoomPoint.y);s.zoomAt(zoomPoint.x,zoomPoint.y,1.2);return {x:before.x,y:before.y}')
        time.sleep(0.05)
        actual = browser.js('const p=s.cameras.main.getWorldPoint(zoomPoint.x,zoomPoint.y);return {x:p.x,y:p.y}')
        assert abs(focal['x'] - actual['x']) < 0.001 and abs(focal['y'] - actual['y']) < 0.001, (focal, actual)
        record('Zoom preserves its focal world point in an offset camera viewport')

        resize(844, 390)
        browser.js("s.startSelectedMission('suspicious-floor-technology');s.state.wave=2;s.state.stats.wavesSurvived=2;s.state.phase='wave-complete';s.updateHud()")
        point = browser.js('return {x:s.dialogue.x+12,y:s.dialogue.y+12}')
        browser.click(point['x'], point['y'])
        assert browser.js("return document.querySelector('#game-modal-title')?.textContent") == 'Maintenance planning'
        modal_fits(844, 390)
        assert 'Tap TRES' not in browser.js("return document.querySelector('.game-modal-body').textContent")
        screenshot('planning-844x390.png')
        browser.dom_click('.game-modal button')
        assert browser.js('return [s.state.phase,s.state.wave]') == ['wave-complete', 2]
        resize(390, 844)
        browser.js("s.startSelectedMission('known-nuisance')")
        record('Short landscape Planning shows the complete mission guide and returns to preparation')

        # UI fixtures exercise the specific post-wave and modal lifecycle boundaries.
        browser.js("s.state.phase='wave-complete';s.state.wave=2;s.interaction.postWaveDialogueKey='';s.updateHud()")
        point = browser.js('return {x:s.dialogue.x+30,y:s.dialogue.y+15,loot:s.state.resources.loot}')
        browser.click(point['x'], point['y'])
        assert browser.js('return s.interaction.postWaveDialogueCollapsed&&s.dialogue.height>=44')
        assert browser.js('return s.state.resources.loot') == point['loot']
        record('Planning tap collapses the panel without spending Loot')
        browser.js("s.startSelectedMission('known-nuisance');s.state.phase='wave-complete';s.state.wave=2;s.updateHud()")
        snapshot_script = 'return JSON.stringify({resources:s.state.resources,tiles:s.state.tiles,rooms:s.state.rooms,traps:s.state.traps,doors:s.state.doors,zones:s.state.guardZones,creatures:s.state.creatures})'
        for mode in ['dig', 'seal', 'door', 'trap', 'guard', 'treasury', 'lair', 'rat']:
            browser.js('s.setMode(arguments[0])', mode)
            before = browser.js(snapshot_script)
            for panel in ['hud', 'banner', 'dialogue']:
                point = browser.js('const p=s[arguments[0]];return {x:p.x+12,y:p.y+12,visible:p.visible&&!!p.text}', panel)
                if point['visible']:
                    browser.click(point['x'], point['y'])
            assert browser.js(snapshot_script) == before, mode
        record('HUD, banner, and Planning clicks leave every build mode’s resources and map unchanged')
        browser.js("s.setMode('dig');s.interaction.postWaveDialogueCollapsed=true;s.updateHud();const p=s.tileToScreen(1,4);s.cameras.main.centerOn(p.x,p.y)")
        time.sleep(0.05)
        target = browser.js('const c=s.cameras.main;return {x:Math.round(c.x+c.width/2),y:Math.round(c.y+c.height/2)}')
        before = browser.js(snapshot_script)
        browser.call('/actions', {'actions': [{'type': 'pointer', 'id': 'mouse', 'parameters': {'pointerType': 'mouse'}, 'actions': [
            {'type': 'pointerMove', 'duration': 0, 'origin': 'viewport', 'x': 20, 'y': 20}, {'type': 'pointerDown', 'button': 0},
            {'type': 'pointerMove', 'duration': 50, 'origin': 'viewport', **target}, {'type': 'pointerUp', 'button': 0},
        ]}]})
        assert browser.js(snapshot_script) == before
        browser.call('/actions', {'actions': [{'type': 'pointer', 'id': 'mouse', 'parameters': {'pointerType': 'mouse'}, 'actions': [
            {'type': 'pointerMove', 'duration': 0, 'origin': 'viewport', 'x': 20, 'y': 20}, {'type': 'pointerDown', 'button': 0},
        ]}]})
        browser.js("const div=document.createElement('div');div.id='outside-release';div.style.cssText='position:absolute;left:0;top:300px;width:200px;height:50px;z-index:30';document.body.append(div)")
        browser.call('/actions', {'actions': [{'type': 'pointer', 'id': 'mouse', 'parameters': {'pointerType': 'mouse'}, 'actions': [
            {'type': 'pointerMove', 'duration': 50, 'origin': 'viewport', 'x': 50, 'y': 320}, {'type': 'pointerUp', 'button': 0},
        ]}]})
        browser.js("document.querySelector('#outside-release').remove()")
        assert not browser.js('return s.interaction.pointerGestureConsumed')
        browser.click(target['x'], target['y'])
        assert browser.js('return s.state.tiles[1][4].kind') == 'dug'
        record('UI-started drags stay blocked; releasing on HTML outside the canvas restores the next map gesture')

        for wave in [5, 10, 15]:
            browser.js("s.startSelectedMission('hold-20');s.state.wave=arguments[0];s.state.phase='wave-complete';s.showChallengeMilestoneOverlayIfReady([{type:'wave-complete',wave:s.state.wave}])", wave)
            browser.dom_click('.game-modal button')
            assert browser.js('return [s.state.phase,s.state.wave,s.interaction.waveStartConfirmationPending]') == ['wave-complete', wave, False]
            browser.js('s.requestStartWave()')
            assert browser.js('return [s.state.phase,s.state.wave,s.interaction.waveStartConfirmationPending]') == ['wave-complete', wave, True]
            record(f'Wave {wave} recap returns to maintenance and preserves ordinary wave confirmation')

        browser.js("s.startSelectedMission('known-nuisance');s.interaction.mode='trap';s.interaction.shownMechanicIntroWaves.add(1);s.interaction.focusedTile={row:0,col:3};s.interaction.waveStartConfirmationPending=true;s.showTitleOverlay('start')")
        browser.dom_click('[data-mission-id="visible-wealth-was-a-mistake"]')
        assert browser.js('return [s.interaction.mode,s.interaction.focusedTile??null,s.interaction.shownMechanicIntroWaves.size,s.interaction.waveStartConfirmationPending]') == ['dig', None, 0, False]
        before = browser.js('return structuredClone(s.state.resources)')
        browser.js("s.executePlayerPlacementCommand('trap',{row:0,col:3})")
        assert browser.js('return s.state.traps[0][3]') is None
        assert browser.js('return s.state.resources') == before
        record('Mission changes reset interaction history; execution rejects a stale locked trap action')
        browser.js("s.startSelectedMission('root-cellar-allegedly');s.state.wave=2;s.state.phase='wave-active';s.state.heroesScheduled=99;s.state.stats.wavesSurvived=1;s.state.resources.materials=20;s.executePlayerPlacementCommand('treasury',{row:0,col:3})")
        assert browser.js('return s.state.rooms[0][3]') is None
        browser.js("s.state.phase='wave-complete';s.state.stats.wavesSurvived=2;s.executePlayerPlacementCommand('treasury',{row:0,col:3})")
        assert browser.js('return s.state.rooms[0][3]') == 'treasury'
        record('Prologue tools unlock only after the active lesson has completed')


        browser.key('c')
        assert browser.js('return s.interaction.resetConfirmationPending')
        browser.key('r')
        assert browser.js('return !s.interaction.resetConfirmationPending')
        browser.key('c')
        assert browser.js('return s.interaction.resetConfirmationPending')
        browser.key('c')
        wait_for(lambda: browser.js('return s.interaction.titleOverlayVisible&&s.state.wave===0'))
        assert browser.js('return [s.interaction.mode,s.interaction.shownMechanicIntroWaves.size,s.interaction.resetConfirmationPending,s.state.creatures.length,s.state.heroes.length]') == ['dig', 0, False, 0, 0]
        browser.dom_click('[data-mission-id="known-nuisance"]')
        browser.key('r')
        assert browser.js('return s.interaction.mode') == 'rat'
        record('Native two-step reset creates a clean run and keeps keyboard handlers usable')
        pointer_count = browser.js('return s.input.manager.pointers.length')
        for _ in range(6):
            browser.js('s.scene.restart()')
            wait_for(lambda: browser.js('return s.interaction.titleOverlayVisible&&s.state.wave===0'))
            browser.dom_click('[data-mission-id="known-nuisance"]')
        assert browser.js('return s.input.manager.pointers.length') == pointer_count
        assert browser.js('return document.querySelectorAll(".game-map-action-bar").length')==1
        record('Repeated resets keep pointer/native-row ownership bounded and confirmation cancellation works')


        browser.js("s.showTitleOverlay('start')")
        assert browser.js("return document.activeElement.getAttribute('role')") == 'dialog'
        browser.key(' ')
        assert browser.js('return [s.state.phase,s.state.wave,s.interaction.titleOverlayVisible]') == ['preparing', 0, False]
        browser.key(' ')
        assert browser.js('return [s.state.phase,s.state.wave,s.interaction.waveStartConfirmationPending]') == ['preparing', 0, True]
        record('Space dismisses a focused HTML modal without also starting a canvas wave')

        browser.js('s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=performance.now()')
        try:
            browser.js("s.startSelectedMission('root-cellar-allegedly');s.executePlayerPlacementCommand('rat',{row:0,col:4});s.executePlayerPlacementCommand('dig',{row:1,col:4});s.executePlayerPlacementCommand('dig',{row:1,col:5});s.executePlayerPlacementCommand('rat',{row:1,col:5})")
            step()
            for wave in [1, 2]:
                button('WAVE')
                button('WAVE')
                if browser.js('return !!document.querySelector(".game-modal")'):
                    dom_button()
                assert browser.js('return [s.state.phase,s.state.wave]') == ['wave-active', wave], browser.js('return {phase:s.state.phase,wave:s.state.wave,message:s.state.message,mode:s.interaction.mode,pending:s.interaction.waveStartConfirmationPending,modal:s.interaction.titleOverlayVisible,action:s.interaction.titleOverlayAction,buttons:s.touchButtons.map(b=>b.text)}')
                if wave == 2:
                    assert not browser.js("return s.touchButtons.some(b=>b.text==='TRES')")
                    resources = browser.js('return structuredClone(s.state.resources)')
                    browser.js("s.executePlayerPlacementCommand('treasury',{row:0,col:7})")
                    assert browser.js('return s.state.resources') == resources
                browser.js('let frames=0;while(s.state.phase==="wave-active"&&frames++<160){auditTime+=350;s.game.step(auditTime,350)}')
                assert browser.js('return s.state.phase') == 'wave-complete'
            assert browser.js("return s.touchButtons.some(b=>b.text==='TRES'&&b.visible)")
            record('Completing lesson 2 reveals Treasury immediately; it stays locked during that active wave')
        finally:
            browser.js('s.game.loop.wake()')

        # Use the actual Phaser TimeStep, including its long-frame input boundary.
        browser.js('s.game.loop.sleep();s.audioSettings.enabled=false')
        try:
            assert browser.js('return s.game.loop.smoothStep') is False
            states = []
            for long_frame in [False, True]:
                browser.js("s.clearTitleOverlay();s.startSelectedMission('known-nuisance');s.startWave();s.game.loop.lastTime=performance.now();window.auditTime=s.game.loop.lastTime;s.runtimeClock.lastUpdatedAtMs=auditTime")
                if long_frame:
                    browser.js('auditTime+=6000;s.game.loop.step(auditTime)')
                    assert browser.js('return s.runtimeClock.accumulator') > 1.9
                    browser.js('s.game.loop.step(auditTime)')
                else:
                    browser.js('for(let i=0;i<360;i++){auditTime+=1000/60;s.game.loop.step(auditTime)}')
                states.append(browser.js('return structuredClone(s.toSimulationState())'))
            assert states[0] == states[1]
            record('Phaser six-second frame and backlog recovery match 360 ordinary frames')
        finally:
            browser.js('s.game.loop.wake()')

        browser.js('s.game.loop.sleep()')
        try:
            timed_states = []
            for fps in [30, 120]:
                timed_states.append(browser.js("""
                    s.startSelectedMission('suspicious-floor-technology');
                    s.setMode('trap');
                    const tile=s.tileToScreen(0,1);s.cameras.main.centerOn(tile.x,tile.y);
                    s.startWave();
                    const origin=performance.now();s.runtimeClock.lastUpdatedAtMs=origin;
                    s.game.step(origin,0);
                    let applied=false;
                    for(let frame=1;frame<=arguments[0]*5;frame++){
                      const time=frame*1000/arguments[0];
                      if(!applied&&time>=620){
                        const c=s.cameras.main;
                        s.handlePointer({x:c.x+c.width/2,y:c.y+c.height/2,isDown:true,event:{type:'pointerdown',timeStamp:origin+620},
                          positionToCamera(camera){return camera.getWorldPoint(this.x,this.y)}});
                        applied=true;
                      }
                      s.game.step(origin+time,1000/arguments[0]);
                    }
                    return structuredClone(s.toSimulationState());
                """, fps))
            assert timed_states[0] == timed_states[1]
            assert timed_states[0]['traps'][0][1]['usesRemaining'] == 1
            record('A 620 ms mid-wave scene input produces the same state at 30 and 120 FPS')
            resumed = browser.js("""
                const now=performance.now();
                const ticks=s.runtimeClock.elapsedTicks;
                s.runtimeClock.lastUpdatedAtMs=now-60000;
                s.game.events.emit(Phaser.Core.Events.VISIBLE);
                const resumedAt=s.runtimeClock.lastUpdatedAtMs;
                s.game.step(resumedAt+1000/60,1000/60);
                return {before:ticks,after:s.runtimeClock.elapsedTicks,phase:s.state.phase};
            """)
            assert resumed['after'] == resumed['before'] + 1 and resumed['phase'] == 'wave-active', resumed
            record('Visibility resume excludes paused time while preserving in-flight simulation state')

        finally:
            browser.js('s.game.loop.wake()')

        # P2 fixtures isolate presentation/lifecycle; they are not player strategies.
        browser.js('s.game.loop.sleep();window.auditTime=performance.now()')
        try:
            for width, height in [(320, 568), (390, 844), (844, 390)]:
                resize(width, height)
                browser.js("s.startSelectedMission('known-nuisance')")
                step()
                assert browser.js('return s.cameras.main.zoom>=1.1&&s.worldTools.view.visible')
                browser.key('f');step()
                dom_button('[data-action-id="camera:fit"]')
                framing = browser.js("""
                    const c=s.cameras.main, topLeft=c.getWorldPoint(c.x,c.y), bottomRight=c.getWorldPoint(c.x+c.width,c.y+c.height);
                    const panels=[s.hud,s.banner,s.dialogue].filter(p=>p.visible&&p.text);return {visible:s.state.tiles.flat().filter(t=>t.kind!=='rock').every(t=>{const p=s.tileToScreen(t.row,t.col);return p.x-30>=topLeft.x&&p.x+44<=bottomRight.x&&p.y-54>=topLeft.y&&p.y+16<=bottomRight.y}),hudBottom:Math.max(...panels.map(p=>p.y+p.height)),mapTop:c.y,hudRight:Math.max(...panels.map(p=>p.x+p.width)),mapLeft:c.x};
                """)
                assert framing['visible'] and (framing['hudBottom'] <= framing['mapTop'] or framing['hudRight'] <= framing['mapLeft']), framing
                for category in ['BUILD', 'MON', 'INFO']:
                    button(category)
                    bounds = browser.js('return s.touchButtons.map(b=>({x:b.x,y:b.y,w:b.width,h:b.height}))')
                    assert all(b['w'] >= 44 and b['h'] >= 44 and b['x'] >= 0 and b['x'] + b['w'] <= width and b['y'] + b['h'] <= height for b in bounds), bounds
                    for i, a in enumerate(bounds):
                        for b in bounds[i+1:]:
                            assert a['x']+a['w']<=b['x'] or b['x']+b['w']<=a['x'] or a['y']+a['h']<=b['y'] or b['y']+b['h']<=a['y'], bounds
                before = browser.js('return s.audioSettings.enabled')
                button('MUTE' if before else 'UNMUTE')
                assert browser.js('return s.audioSettings.enabled') != before
                button('UNMUTE' if before else 'MUTE')
                assert browser.js('return s.audioSettings.enabled') == before
                browser.key('m');step()
                assert browser.js('return s.touchButtons.find(b=>b.getData("controlId")==="audio").text') == ('MUTE' if not before else 'UNMUTE')
                browser.key('m');step()
                assert browser.js('return s.audioSettings.enabled') == before
                button('GOAL')
                modal_fits(width, height)
                assert 'optional' in browser.js("return document.querySelector('.game-modal-body').textContent")
                dom_button()
                assert browser.js('return [s.state.phase,s.interaction.titleOverlayVisible]') == ['preparing', False]
                screenshot(f'p2-controls-{width}x{height}.png')
                record(f'{width}x{height}: every command target is at least 44 px; audio and objectives work through native controls')

            resize(390, 844)
            browser.js("s.startSelectedMission('known-nuisance');s.state.phase='wave-active';s.state.wave=3;s.state.heroesScheduled=99;s.updateHud()")
            button('INFO'); button('GOAL'); dom_button()
            assert browser.js('return [s.state.phase,s.state.wave,s.interaction.titleOverlayVisible]') == ['wave-active', 3, False]
            record('Objectives opened during combat return to the same active wave')

            browser.js("s.startSelectedMission('known-nuisance');s.requestResetScene();s.state.message='Hovered tile details';s.updateHud()")
            assert 'Discard this run?' in browser.js('return s.banner.text')
            browser.key('m');step()
            assert browser.js('return !s.interaction.resetConfirmationPending')
            browser.key('c');step()
            assert browser.js('return s.interaction.resetConfirmationPending&&s.state.wave===0')
            browser.key('d');browser.key(' ');step()
            assert browser.js('return s.interaction.waveStartConfirmationPending')
            browser.js("s.state.message='Hovered tile details';s.updateHud()")
            assert 'Start the next wave?' in browser.js('return s.banner.text')
            browser.key('o');step()
            assert browser.js('return !s.interaction.waveStartConfirmationPending&&!s.interaction.resetConfirmationPending')
            dom_button();browser.key(' ');step()
            assert browser.js('return s.interaction.waveStartConfirmationPending&&s.state.phase==="preparing"')
            browser.key('d')
            record('Pending confirmations stay visible through hover; audio and objectives cancel them before another lifecycle action')

            browser.js("s.startSelectedMission('visible-wealth-was-a-mistake');s.state.phase='wave-active';s.state.wave=4;s.state.stats.wavesSurvived=3;s.state.heroesScheduled=s.state.heroesSpawnedThisWave=0;s.runtimeClock.lastUpdatedAtMs=performance.now()-20;s.showLessonGoal()")
            assert browser.js('return s.interaction.playback.paused')
            browser.dom_click('[data-action-id="inspection:resume"]');step(20)
            assert browser.js('return [s.state.phase,s.state.wave,s.interaction.titleOverlayAction]')==['run-won',4,'reset']
            assert 'Visible Wealth' in browser.js("return document.querySelector('#game-modal-title').textContent")
            record('Explicitly resuming from objectives at the winning tick preserves the new result card instead of resetting it')

            for width, height in [(1366, 768), (1440, 720), (1440, 900)]:
                resize(width, height)
                browser.js("s.startSelectedMission('hold-20');s.state.phase='wave-complete';s.state.wave=10;s.state.stats.wavesSurvived=10;s.state.resources={loot:50,materials:20,rumor:80};for(const col of [2,3,4,5,6,7])s.state.rooms[0][col]=col<4?'treasury':'lair';s.state.message='Maintain the cellar before the next wave.';s.updateHud()")
                step()
                bounds=browser.js('return {hudBottom:s.hud.y+s.hud.height,bannerBottom:s.banner.y+s.banner.height,dialogueBottom:s.dialogue.y+s.dialogue.height,dialogueHeight:s.dialogue.height,legendTop:s.commandLegend.y,legendHeight:s.commandLegend.height}')
                assert max(bounds['hudBottom'],bounds['bannerBottom'],bounds['dialogueBottom']) < bounds['legendTop'],bounds
                assert bounds['dialogueHeight']>=44 and bounds['legendHeight']<=66,bounds
                browser.key('o');step();modal_fits(width,height)
                assert browser.js("return document.querySelector('#game-modal-title').textContent")=='Cellar objectives'
                dom_button()
                assert browser.js('return s.state.phase')=='wave-complete'
                screenshot(f'maintenance-{width}x{height}.png')
                record(f'{width}x{height}: concise desktop maintenance stays above the legend; O opens full scrollable guidance')
            resize(390,844)

            if args.touch_input:
                assert browser.js('return !!s.input.manager.touch?.enabled&&navigator.maxTouchPoints>=2')
                touch_results=[]
                def touch_source(identifier, actions):
                    return {'type':'pointer','id':identifier,'parameters':{'pointerType':'touch'},'actions':actions}
                def touch_point(x,y,duration=0):
                    return {'type':'pointerMove','origin':'viewport','duration':duration,'x':round(x),'y':round(y)}
                def prepare_touch():
                    browser.call('/actions',method='DELETE')
                    browser.js("s.startSelectedMission('known-nuisance');const p=s.tileToScreen(1,4);s.cameras.main.centerOn(p.x,p.y)")
                    step()
                    return browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2,loot:s.state.resources.loot,zoom:c.zoom}')
                def touch_tap(x,y):
                    browser.call('/actions',{'actions':[touch_source('finger0',[touch_point(x,y),{'type':'pointerDown','button':0},{'type':'pause','duration':60},{'type':'pointerUp','button':0}])]})
                    step()

                point=prepare_touch()
                touch_tap(point['x'],point['y'])
                assert browser.js('return [s.state.tiles[1][4].kind,s.state.resources.loot]')==['dug',point['loot']-1]
                touch_results.append('single-finger tap builds exactly once')

                point=prepare_touch()
                browser.call('/actions',{'actions':[touch_source('finger0',[touch_point(point['x'],point['y']),{'type':'pointerDown','button':0},touch_point(point['x']+2,point['y']+1,90)])]})
                assert browser.js('return s.state.resources.loot')==point['loot']
                assert browser.js('return Object.keys(s.interaction.touchGesture.origin).sort()')==['x','y']
                browser.call('/actions',{'actions':[touch_source('finger1',[touch_point(point['x']+60,point['y']),{'type':'pointerDown','button':0}])]})
                browser.call('/actions',{'actions':[touch_source('finger0',[{'type':'pointerUp','button':0}]),touch_source('finger1',[{'type':'pointerUp','button':0}])]})
                step()
                assert browser.js('return s.state.resources.loot')==point['loot']
                touch_results.append('small finger jitter before a second touch stays pending and retains only coordinate data')

                point=prepare_touch()
                browser.call('/actions',{'actions':[touch_source('finger0',[touch_point(point['x'],point['y']),{'type':'pointerDown','button':0},{'type':'pause','duration':60},touch_point(point['x']+29*point['zoom'],point['y']+15*point['zoom'],150),{'type':'pointerUp','button':0}])]})
                step()
                assert browser.js('return [s.state.tiles[1][4].kind,s.state.tiles[1][5].kind,s.state.resources.loot]')==['dug','dug',point['loot']-2]
                touch_results.append('single-finger drag includes its first tile and adjacent tile exactly once')

                point=prepare_touch()
                browser.call('/actions',{'actions':[
                    touch_source('finger0',[touch_point(point['x'],point['y']),{'type':'pointerDown','button':0}]),
                    touch_source('finger1',[touch_point(point['x']+60,point['y']),{'type':'pointerDown','button':0}]),
                ]})
                assert browser.js('return s.state.resources.loot')==point['loot']
                browser.call('/actions',{'actions':[
                    touch_source('finger0',[touch_point(point['x']-30,point['y'],180),{'type':'pointerUp','button':0}]),
                    touch_source('finger1',[touch_point(point['x']+90,point['y'],180),{'type':'pause','duration':30},touch_point(point['x']+95,point['y'],50),{'type':'pointerUp','button':0}]),
                ]})
                step()
                assert browser.js('return s.state.resources.loot')==point['loot']
                assert browser.js('return s.cameras.main.zoom')>point['zoom']
                assert browser.js('return !s.interaction.pointerGestureConsumed&&!s.interaction.touchGesture.multi')
                touch_results.append('pinch zoom and the remaining finger spend nothing; all gesture state clears')

                point=prepare_touch()
                browser.call('/actions',{'actions':[
                    touch_source('finger0',[touch_point(20,20),{'type':'pointerDown','button':0},touch_point(point['x'],point['y'],100),{'type':'pointerUp','button':0}]),
                    touch_source('finger1',[touch_point(point['x']+60,point['y']),{'type':'pointerDown','button':0},touch_point(point['x']+90,point['y'],100),{'type':'pointerUp','button':0}]),
                ]})
                step()
                assert browser.js('return [s.state.resources.loot,s.cameras.main.zoom]')==[point['loot'],point['zoom']]
                touch_tap(point['x'],point['y'])
                assert browser.js('return s.state.resources.loot')==point['loot']-1
                touch_results.append('UI-started multi-touch stays blocked and releases into a usable next gesture')

                point=prepare_touch()
                browser.call('/actions',{'actions':[touch_source('finger0',[touch_point(point['x'],point['y']),{'type':'pointerDown','button':0}])]})
                browser.key('r')
                browser.call('/actions',{'actions':[touch_source('finger0',[{'type':'pointerUp','button':0}])]})
                step()
                assert browser.js('return [s.state.resources.loot,s.state.creatures.length]')==[point['loot'],0]
                touch_tap(point['x'],point['y'])
                # The original rock was never dug, so the new Rat tap is rejected without cost.
                assert browser.js('return s.state.resources.loot')==point['loot']
                browser.key('d');touch_tap(point['x'],point['y'])
                assert browser.js('return s.state.resources.loot')==point['loot']-1
                touch_results.append('mode changes cancel pending touch edits and the next gesture remains usable')

                point=prepare_touch()
                for label in ['MON','RAT']:
                    position=browser.js('const p=s.touchButtons.find(b=>b.text===arguments[0]);return {x:p.x+p.width/2,y:p.y+p.height/2}',label)
                    touch_tap(position['x'],position['y'])
                browser.js('const p=s.tileToScreen(0,4);s.cameras.main.centerOn(p.x,p.y)');step()
                touch_tap(point['x'],point['y'])
                assert browser.js('return [s.state.creatures.length,s.state.resources.loot]')==[1,point['loot']-2]
                touch_results.append('native touch tray actions release cleanly into the next map tap')

                point=prepare_touch()
                browser.js("s.spawnHero();s.setMode('inspect');const hero=s.state.heroes[0],sprite=s.entities.heroSprites.get(hero.id);s.cameras.main.centerOn(sprite.x+20/s.cameras.main.zoom,sprite.y-20);s.runtimeClock.lastUpdatedAtMs=Math.max(performance.now(),window.auditTime||0);window.auditTime=s.runtimeClock.lastUpdatedAtMs")
                step()
                touch_tap(point['x'],point['y'])
                assert browser.js('return s.interaction.focusedTile')=={'row':0,'col':0}
                assert 'Fighter' in browser.js('return s.state.message')
                assert browser.js('return s.state.resources.loot')==point['loot']
                touch_results.append('off-centre touch inspection finds the unit within its 44-pixel target without spending')
                browser.call('/actions',method='DELETE')
                (output/'touch-gestures.json').write_text(json.dumps({'deviceEvidence':False,'results':touch_results},indent=2)+'\n')
                record('Emulated native TouchEvents: tap, drag, pinch, remaining finger, mode cancellation, and tray/map handoff pass')

            browser.js("s.startSelectedMission('known-nuisance');s.spawnHero();s.setMode('inspect');const h=s.state.heroes[0];h.hp=4;s.entities.sync();const p=s.entities.heroSprites.get(h.id);s.cameras.main.centerOn(p.x,p.y-25)")
            step()
            point = browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
            resources = browser.js('return structuredClone(s.state.resources)')
            browser.click(point['x'], point['y']); step()
            assert browser.js('return s.interaction.focusedTile') == {'row': 0, 'col': 0}
            assert 'Fighter' in browser.js('return s.state.message') and '4/' in browser.js('return s.state.message')
            assert browser.js('return s.state.resources') == resources
            browser.js('s.state.heroes[0].hp=3'); step()
            assert '3/' in browser.js('return s.state.message')
            screenshot('p2-inspection-phone.png')
            record('Tapping a unit body inspects the occupant’s live HP and intent without spending resources')

            lifecycle = browser.js("""
                s.startSelectedMission('known-nuisance');
                s.executePlayerPlacementCommand('lair',{row:0,col:3});
                s.executePlayerPlacementCommand('rat',{row:0,col:3});
                s.dungeon.syncBeds();
                const bed=s.dungeon.beds.get('0,3'), prop=bed.prop;
                const occupied=bed.occupied;
                s.state.creatures[0].col=4;s.dungeon.syncBeds();
                const vacated=!bed.occupied&&prop===bed.prop;
                s.state.creatures[0].col=3;s.dungeon.syncBeds();
                const returned=bed.occupied;
                const identity=s.toSimulationState()===s.state;
                const propBeforeSpawn=s.dungeon.tileSprites[0];s.spawnHero();
                const localCreation=s.dungeon.tileSprites[0]===propBeforeSpawn;
                const counts=[];
                for(let i=0;i<12;i++){
                    s.spawnHero();s.entities.hit(0,0,1);s.entities.sync();s.focusTile({row:0,col:3});
                    s.startSelectedMission(i%2?'known-nuisance':'hold-20');
                    counts.push({objects:s.entities.objectCount,heroes:s.entities.heroSprites.sprites.size,creatures:s.entities.ratSprites.sprites.size,tweens:s.tweens.getTweens().length,focusCommands:s.dungeon.focusGraphics.commandBuffer.length});
                }
                return {occupied,vacated,returned,identity,localCreation,counts};
            """)
            assert all(lifecycle[key] for key in ['occupied', 'vacated', 'returned', 'identity', 'localCreation']), lifecycle
            assert all(c['objects'] == 0 and c['heroes'] == 0 and c['creatures'] == 0 and c['tweens'] == 0 and c['focusCommands'] == 0 for c in lifecycle['counts']), lifecycle
            (output / 'p2-renderer-lifecycle.json').write_text(json.dumps(lifecycle, indent=2)+'\n')
            record('Run state has one identity; beds track occupancy; 12 mission resets remove all entity objects, registries, and tweens')

            for mission in mission_ids:
                for phase in ['run-won', 'game-over']:
                    browser.js("s.startSelectedMission(arguments[0]);s.state.phase=arguments[1];s.state.stats.wavesSurvived=2;s.state.heartHp=7;s.state.stats.heroesDefeated=13;s.showTitleOverlay('reset')", mission, phase)
                    assert '13 heroes defeated' in browser.js("return document.querySelector('.game-modal-body').textContent")
                    assert browser.js("return document.querySelector('#game-modal-title').textContent").endswith(browser.js('return s.currentMission().title'))
                    modal_fits(390, 844)
            browser.js("s.startSelectedMission('hold-20');s.state.phase='run-won';s.state.wave=20;s.state.stats.wavesSurvived=20;s.state.heartHp=7;s.showChallengeMilestoneOverlayIfReady([{type:'wave-complete',wave:20}])")
            assert '20/20 waves held' in browser.js("return document.querySelector('.game-modal-body').textContent")
            assert 'Box 7 HP' in browser.js("return document.querySelector('.game-modal-body').textContent")
            modal_fits(390, 844)
            record('All eight selected incidents show actual win/loss results; final challenge recap retains actual statistics')
        finally:
            browser.js('s.game.loop.wake()')

        if args.replay_file:
            data = json.loads(Path(args.replay_file).read_text())
            replay_source = {'revision': data['revision'], 'dirty': data.get('dirty')}
            if artifact:
                assert replay_source == {key: artifact['build'][key] for key in ['revision', 'dirty']}, 'Replay source does not match the served build'
            selected = []
            for mission_id in mission_ids:
                selected.append(next(run for run in data['runs'] if run['mission']['id'] == mission_id
                    and run['finalPhase'] == 'run-won' and run.get('lesson', {}).get('achieved')
                    and (mission_id != 'root-cellar-allegedly' or run['recipe']['id'] == 'staged-defense')))
            if args.all_recipes:
                selected = [run for run in data['runs'] if run['summaries']]
            if args.recipe_id:
                selected = [run for run in data['runs'] if run['recipe']['id'] == args.recipe_id and run['summaries']]
                assert len(selected) == 1, 'Unknown or empty recipe: ' + args.recipe_id
            resize(390, 844)
            native_runs = []
            mode_for = {'dig': ('build', 'DIG'), 'seal': ('build', 'SEAL'), 'place-door': ('build', 'DOOR'), 'place-trap': ('build', 'TRAP'), 'rearm-trap': ('build', 'TRAP'), 'place-guard-zone': ('build', 'GUARD'), 'place-creature': ('monsters', 'RAT')}
            for replay in selected:
                mission_id = replay['mission']['id']
                # Only the first reset removes synthetic fixtures; subsequent resets use the real result card.
                browser.js('s.game.loop.wake()')
                if native_runs:
                    browser.dom_click('.game-modal button')
                else:
                    browser.js('s.scene.restart()')
                wait_for(lambda: browser.js('return s.interaction.titleOverlayVisible&&s.state.wave===0'))
                browser.dom_click('[data-mission-id="' + mission_id + '"]')
                native_real_time = args.real_time
                browser.js('s.audioSettings.enabled=false;window.auditTime=performance.now();if(!arguments[0])s.game.loop.sleep()', native_real_time)
                if replay['recipe'].get('supplyPlanId'):
                    browser.key('o');step()
                    browser.dom_click('[data-action-id="supply:'+replay['recipe']['supplyPlanId']+'"]');step()
                    assert browser.js('return s.state.supplyPlanId')==replay['recipe']['supplyPlanId']
                    browser.dom_click('.game-modal button');step()
                browser.js("""
                  window.nativeProfile={frames:0,frameMs:[],maxObjects:0,maxUnits:0,maxRoutines:0,maxFacings:0,maxEffects:0,boundFailures:0,previous:performance.now()};
                  window.captureNativeProfile=()=>{const p=nativeProfile,now=performance.now();p.frames++;
                    if(p.frames%5===0)p.frameMs.push(now-p.previous);p.previous=now;
                    const units=s.state.heroes.length+s.state.creatures.length;
                    p.maxUnits=Math.max(p.maxUnits,units);p.maxObjects=Math.max(p.maxObjects,s.entities.objectCount);
                    const routines=s.entities.routines?.size??0,facings=s.entities.facings?.size??0,effects=s.entities.effects.size;p.maxRoutines=Math.max(p.maxRoutines,routines);p.maxFacings=Math.max(p.maxFacings,facings);p.maxEffects=Math.max(p.maxEffects,effects);if(routines>24||facings>5||effects>12||s.entities.objectCount>3*units+12+routines+facings)p.boundFailures++};
                  s.game.events.on(Phaser.Core.Events.POST_STEP,captureNativeProfile);
                """)
                native_started = time.monotonic()
                summary = []
                try:
                    for wave in range(1, len(replay['summaries']) + 1):
                        step(data.get('maintenanceSettleSeconds', 0) * 1000)
                        if browser.js('return !!document.querySelector(".game-modal")'):
                            assert browser.js('return s.interaction.titleOverlayAction') == 'prepare-wave'
                            dom_button()
                            assert browser.js('return s.state.phase') == 'wave-complete'
                        if browser.js('return s.dialogue.visible&&!s.interaction.postWaveDialogueCollapsed'):
                            point = browser.js('return {x:s.dialogue.x+30,y:s.dialogue.y+15}')
                            browser.click(point['x'], point['y']); step()
                        for entry in [entry for entry in replay['commands'] if entry['wave'] == wave - 1]:
                            command = entry['command']
                            category, label = mode_for.get(command['type'], ('build', command.get('room', '').upper()))
                            if label == 'TREASURY':
                                label = 'TRES'
                            if browser.js('return s.interaction.activeTouchCategory') != category:
                                button('MON' if category == 'monsters' else 'BUILD')
                            button(label)
                            browser.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)', command['row'], command['col'])
                            step()
                            point = browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
                            browser.click(point['x'], point['y']); step()
                            assert browser.js('return s.interaction.focusedTile') == {'row': command['row'], 'col': command['col']}
                            step(data.get('commandSettleSeconds', 0) * 1000)
                        step(data['preparationSeconds'] * 1000)
                        browser.js('window.defeatedBeforeWave=s.state.stats.heroesDefeated')
                        button('WAVE')
                        assert browser.js('return s.interaction.waveStartConfirmationPending')
                        button('WAVE')
                        if browser.js('return !!document.querySelector(".game-modal")'):
                            dom_button()
                        assert browser.js('return [s.state.phase,s.state.wave]') == ['wave-active', wave]
                        if args.battle_speed != 1 and browser.js('return s.interaction.playback.battleSpeed') != args.battle_speed:
                            browser.key('e'); step()
                            browser.dom_click('[data-action-id="time:' + str(args.battle_speed) + '"]'); step()
                            assert browser.js('return s.interaction.playback.battleSpeed') == args.battle_speed
                        if args.pause_every and wave % args.pause_every == 0:
                            browser.key('k'); step()
                            assert browser.js('return s.interaction.playback.paused')
                            paused = browser.js('return {state:JSON.stringify(s.state),ticks:s.runtimeClock.elapsedTicks}')
                            step(30_000)
                            assert browser.js('return {state:JSON.stringify(s.state),ticks:s.runtimeClock.elapsedTicks}') == paused
                            browser.key('k'); step()
                            assert not browser.js('return s.interaction.playback.paused')
                        if native_real_time:
                            wave_deadline=time.monotonic()+100
                            combat_captured=False
                            while time.monotonic()<wave_deadline:
                                status=browser.js('const h=s.state.heroes.find(h=>s.state.creatures.some(c=>Math.abs(h.row-c.row)+Math.abs(h.col-c.col)<=1));return {phase:s.state.phase,engagement:h?{row:h.row,col:h.col}:null}')
                                if status['phase']!='wave-active':
                                    break
                                if mission_id=='hold-20' and wave in [1,10,20] and status['engagement'] and not combat_captured:
                                    browser.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)',status['engagement']['row'],status['engagement']['col'])
                                    time.sleep(.05)
                                    screenshot(f'challenge-combat-wave-{wave}.png')
                                    snapshot=browser.js('return {wave:s.state.wave,phase:s.state.phase,heroes:s.state.heroes.map(h=>({kind:h.kind,row:h.row,col:h.col,hp:h.hp})),defenders:s.state.creatures.map(c=>({kind:c.kind,row:c.row,col:c.col,hp:c.hp}))}')
                                    (output/f'challenge-combat-wave-{wave}.json').write_text(json.dumps(snapshot,indent=2)+'\n')
                                    combat_captured=True
                                time.sleep(.1)
                            assert browser.js('return s.state.phase!=="wave-active"'),'Normal-clock wave timed out'
                        else:
                            if mission_id=='hold-20' and wave in [1,10,20]:
                                step(350);screenshot(f'challenge-wave-start-{wave}.png')
                            browser.js('let frames=0;while(s.state.phase==="wave-active"&&frames++<160){auditTime+=350;s.game.step(auditTime,350)}')
                        result = browser.js('const defeated=s.state.stats.heroesDefeated-defeatedBeforeWave;return {wave:s.state.wave,phase:s.state.phase,heartHp:s.state.heartHp,...(s.state.delivery?{deliveryHp:s.state.delivery.hp}:{}),loot:s.state.resources.loot,materials:s.state.resources.materials,rumor:s.state.resources.rumor,spawned:s.state.heroesSpawnedThisWave,defeated,escaped:s.state.heroesSpawnedThisWave-defeated-s.state.heroes.length,ratsLost:s.state.stats.ratsLost}')
                        expected = replay['summaries'][wave - 1]
                        (output / 'last-native-wave.json').write_text(json.dumps({'missionId':mission_id,'wave':wave,'actual':result,'expected':expected},indent=2)+'\n')
                        for key in result:
                            assert result[key] == expected[key], (mission_id, wave, key, result, expected)
                        summary.append(result)
                        (output / 'native-progress.json').write_text(json.dumps({'missionId':mission_id,'completedWave':wave,'elapsedSeconds':time.monotonic()-native_started,'summary':result},indent=2)+'\n')
                        if native_real_time:
                            print(f'PASS normal-clock {mission_id} wave {wave}: {result["phase"]}',flush=True)
                    ending = browser.js('return document.querySelector(".game-modal-body").textContent')
                    expected_lesson = 'Demonstrated' if replay.get('lesson',{}).get('achieved') else 'Not demonstrated'
                    assert ('20/20 waves held' if mission_id == 'hold-20' and replay['finalPhase']=='run-won' else expected_lesson) in ending, (mission_id, ending)
                    if mission_id=='special-delivery':screenshot(replay['recipe']['id']+'-result.png')
                    profile = browser.js('s.game.events.off(Phaser.Core.Events.POST_STEP,captureNativeProfile);return nativeProfile')
                    assert profile['boundFailures'] == 0, profile
                    frames = sorted(profile.pop('frameMs'))
                    if native_real_time and frames:
                        profile['frameIntervalsMs'] = {'sampleCount':len(frames),'median':statistics.median(frames),'p95':frames[min(len(frames)-1,int(len(frames)*.95))],'max':max(frames)}
                    native_runs.append({'profile':profile,'elapsedSeconds':time.monotonic()-native_started,'missionId':mission_id,'recipeId':replay['recipe']['id'],'commands':len(replay['commands']),'summaries':summary,'ending':ending,'battleSpeed':args.battle_speed,'pauseEvery':args.pause_every})
                    (output / 'native-replays.json').write_text(json.dumps(native_runs, indent=2)+'\n')
                    if mission_id == 'hold-20' and replay['finalPhase']=='run-won':
                        (output / 'challenge-replay.json').write_text(json.dumps(summary, indent=2) + '\n')
                        screenshot('challenge-victory.png')
                    else:
                        screenshot(replay['recipe']['id']+'-result.png')
                    record(f"{mission_id}: {len(replay['commands'])} native commands / {len(summary)} waves match HP, resources, spawns, defeats, escapes, and defender losses; lesson result matches")
                finally:
                    native_real_time = False
                    browser.js('if(window.captureNativeProfile)s.game.events.off(Phaser.Core.Events.POST_STEP,captureNativeProfile);s.game.loop.wake()')
            (output / 'native-replays.json').write_text(json.dumps(native_runs, indent=2)+'\n')
        else:
            results.append('NOT RUN: full challenge replay (--replay-file was not provided)')
        assert browser.js('return auditErrors') == [], browser.js('return auditErrors')
        record('No captured runtime errors or unhandled rejections during the checks')
        revision = browser.js("return document.querySelector('meta[name=overlord-revision]')?.content")
        if artifact:
            assert artifact['build']['revision'] == revision
            with urlopen(args.app_url.rstrip('/') + '/release-manifest.json', timeout=10) as response:
                assert json.load(response)['artifactId'] == artifact['artifactId'], 'Release changed during browser validation'
        report = {'startedAt': started, 'finishedAt': datetime.now(timezone.utc).isoformat(), 'appUrl': args.app_url, 'browser': browser.capabilities['browserName'], 'browserVersion': browser.capabilities['browserVersion'], 'revision': revision, 'build': artifact['build'] if artifact else None, 'artifactId': artifact['artifactId'] if artifact else None, 'replaySource': replay_source, 'deviceEvidence': False, 'reducedMotion': args.reduced_motion, 'realTimeNativeReplay': args.real_time, 'touchInputEmulated': args.touch_input, 'humanEvidence': False, 'renderer': browser.js("return s.game.renderer.type===Phaser.WEBGL?'webgl':'canvas'"), 'results': results}
        (output / 'results.json').write_text(json.dumps(report, indent=2) + '\n')
    except Exception:
        if frame is not None:
            try:
                screenshot('failure.png')
                state = browser.js("if(!window.s)return {sceneUnavailable:true};return {run:structuredClone(s.toSimulationState()),clock:structuredClone(s.runtimeClock),interaction:{mode:s.interaction.mode,focusedTile:s.interaction.focusedTile,touchGesture:s.interaction.touchGesture,consumed:s.interaction.pointerGestureConsumed,overlayAction:s.interaction.titleOverlayAction},renderer:{objects:s.entities.objectCount,tweens:s.tweens.getTweens().length},revision:document.querySelector('meta[name=overlord-revision]')?.content}")
                (output / 'failure.json').write_text(json.dumps(state, indent=2) + '\n')
            except Exception:
                pass
        raise
    finally:
        browser.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    parser.add_argument('--app-url', default='http://127.0.0.1:5190/overlord/')
    parser.add_argument('--browser-binary')
    parser.add_argument('--replay-file')
    parser.add_argument('--reduced-motion', action='store_true')
    parser.add_argument('--all-recipes', action='store_true', help='Replay every generated success and comparison-control recipe, including actual defeats and optional-goal misses')
    parser.add_argument('--recipe-id', help='Replay one named generated recipe for a focused diagnosis; overrides the default/all selection')
    parser.add_argument('--touch-input', action='store_true', help='Enable Firefox testing touch capabilities and native single/multi-finger gesture cases')
    parser.add_argument('--real-time', action='store_true', help='Replay native strategies with normal browser time; never advances the replay clock manually')
    parser.add_argument('--battle-speed', type=int, choices=[1,2], default=1, help='Set combat viewing speed through the native time card in legal mission replays')
    parser.add_argument('--pause-every', type=int, default=0, help='Freeze and resume every Nth legal replay wave with native K; zero disables')
    parser.add_argument('--output', default='.tmp/browser-smoke')
    run(parser.parse_args())


if __name__ == '__main__':
    main()
