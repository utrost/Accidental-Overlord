#!/usr/bin/env python3
"""Firefox WebDriver regressions for P1 runtime and responsive UI contracts.

Run geckodriver separately and point --app-url at a local dev or production server.
Layout/lifecycle tests use explicit scene fixtures. --replay-file additionally
replays the generated legal Hold 20 transcript through native canvas controls;
only time is accelerated. This is not real-phone or fresh-player evidence.
"""
import argparse
import base64
from datetime import datetime, timezone
import json
from pathlib import Path
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ELEMENT = 'element-6066-11e4-a52e-4f735466cecf'
SCENE = 'Phaser.Display.Canvas.CanvasPool.pool.find(x=>x.parent?.scene?.loadActiveMissionState)?.parent.scene'


class Browser:
    def __init__(self, endpoint, binary=None):
        self.endpoint = endpoint.rstrip('/')
        self.session = ''
        options = {'args': ['-headless'], 'env': {'MOZ_DISABLE_CONTENT_SANDBOX': '1'}, 'prefs': {'browser.shell.checkDefaultBrowser': False, 'security.sandbox.content.level': 0}}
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
    browser = Browser(args.webdriver_url, args.browser_binary)
    results = []
    started = datetime.now(timezone.utc).isoformat()
    frame = None
    artifact = None
    replay_source = None

    def record(message):
        results.append(message)
        print('PASS:', message, flush=True)

    def resize(width, height):
        browser.frame()
        browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", width, height)
        browser.frame(frame)
        wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
        time.sleep(0.05)

    def screenshot(name):
        browser.frame()
        data = browser.call('/element/' + frame[ELEMENT] + '/screenshot', method='GET')
        (output / name).write_bytes(base64.b64decode(data))
        browser.frame(frame)

    def modal_fits(width, height):
        metrics = browser.js("const card=document.querySelector('.game-modal'),body=document.querySelector('.game-modal-body'),actions=document.querySelector('.game-modal-actions');return {card:card.getBoundingClientRect().toJSON(),bodyBottom:body.getBoundingClientRect().bottom,actionsTop:actions.getBoundingClientRect().top,buttons:[...actions.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)}")
        assert metrics['bodyBottom'] <= metrics['actionsTop'], metrics
        assert metrics['card']['x'] >= 0 and metrics['card']['right'] <= width and metrics['card']['bottom'] <= height, metrics
        assert all(height >= 44 for height in metrics['buttons']), metrics

    def step(delta=0):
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
        browser.call('/window/rect', {'width': 1500, 'height': 1000})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app')
        browser.frame(frame)
        wait_for(lambda: browser.js('return !!window.Phaser'))
        wait_for(lambda: browser.js('window.s=' + SCENE + ';return !!s?.hud'))
        browser.js("window.auditErrors=[];window.addEventListener('error',e=>auditErrors.push(String(e.message||e.target?.src)),true);window.addEventListener('unhandledrejection',e=>auditErrors.push(String(e.reason)))")
        assert browser.js("return ['oga-rocks','oga-dug-hole','oga-turnip-box','oga-treasury','oga-lair'].every(key=>s.textures.exists(key))")
        mission_ids = browser.js("s.showTitleOverlay('start');return [...document.querySelectorAll('[data-mission-id]')].map(b=>b.dataset.missionId)")
        assert len(mission_ids) == 7
        for width, height in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
            resize(width, height)
            for mission in mission_ids:
                browser.js("s.showTitleOverlay('start')")
                modal_fits(width, height)
                if mission == mission_ids[0]:
                    screenshot(f'selector-{width}x{height}.png')
                browser.dom_click('[data-mission-id="' + mission + '"]')
                assert browser.js('return [s.activeMissionId,s.phase,s.interaction.mode]') == [mission, 'preparing', 'dig']
            record(f'{width}x{height}: all seven mission actions reachable; modal content does not overlap')

        intro_cases = [('root-cellar-allegedly', 1), ('root-cellar-allegedly', 7), ('visible-wealth-was-a-mistake', 2), ('suspicious-floor-technology', 2), ('municipal-dungeon-rating', 2), ('door-with-aspirations', 1), ('door-with-aspirations', 2), ('known-nuisance', 1), ('hold-20', 4)]
        for width, height in [(320, 568), (844, 390), (1440, 900)]:
            resize(width, height)
            for mission, wave in intro_cases:
                browser.js("s.startSelectedMission(arguments[0]);s.wave=arguments[1]-1;s.stats.wavesSurvived=s.wave;s.showMechanicIntroOverlay(arguments[1])", mission, wave)
                modal_fits(width, height)
                browser.dom_click('.game-modal button')
                assert browser.js('return [s.phase,s.wave]') == ['wave-active', wave]
            for mission in ['root-cellar-allegedly', 'visible-wealth-was-a-mistake', 'hold-20']:
                for phase in ['run-won', 'game-over']:
                    browser.js("s.startSelectedMission(arguments[0]);s.phase=arguments[1];s.showTitleOverlay('reset')", mission, phase)
                    modal_fits(width, height)
                    browser.dom_click('.game-modal button')
                    wait_for(lambda: browser.js("return s.phase==='preparing'&&document.querySelector('#game-modal-title')?.textContent==='Accidental Overlord'"))
            record(f'{width}x{height}: role introductions and terminal card actions remain reachable')

        for width, height in [(390, 844), (844, 390), (1440, 900), (390, 844)]:
            resize(width, height)
            browser.js("s.startSelectedMission('known-nuisance');s.interaction.mode='dig';const p=s.tileToScreen(1,4);s.cameras.main.centerOn(p.x,p.y)")
            time.sleep(0.05)
            metrics = browser.js('const c=s.cameras.main;return {point:{x:c.x+c.width/2,y:c.y+c.height/2},loot:s.resources.loot,buttons:s.touchButtons.map(b=>({visible:b.visible,x:b.x,y:b.y,width:b.width,height:b.height}))}')
            assert all(b['visible'] and b['x'] >= 0 and b['y'] + b['height'] <= height and b['x'] + b['width'] <= width for b in metrics['buttons'])
            assert bool(metrics['buttons']) == (width < 700 or height < 720)
            browser.click(metrics['point']['x'], metrics['point']['y'])
            assert browser.js('return [s.tiles[1][4].kind,s.resources.loot]') == ['dug', metrics['loot'] - 1]
            screenshot(f'play-{width}x{height}.png')
            record(f'{width}x{height}: controls relayout and native tile picking agree after resizing')

        focal = browser.js('const c=s.cameras.main;window.zoomPoint={x:c.x+42,y:c.y+31};const before=c.getWorldPoint(zoomPoint.x,zoomPoint.y);s.zoomAt(zoomPoint.x,zoomPoint.y,1.2);return {x:before.x,y:before.y}')
        time.sleep(0.05)
        actual = browser.js('const p=s.cameras.main.getWorldPoint(zoomPoint.x,zoomPoint.y);return {x:p.x,y:p.y}')
        assert abs(focal['x'] - actual['x']) < 0.001 and abs(focal['y'] - actual['y']) < 0.001, (focal, actual)
        record('Zoom preserves its focal world point in an offset camera viewport')

        resize(844, 390)
        browser.js("s.startSelectedMission('suspicious-floor-technology');s.wave=2;s.stats.wavesSurvived=2;s.phase='wave-complete';s.updateHud()")
        point = browser.js('return {x:s.dialogue.x+12,y:s.dialogue.y+12}')
        browser.click(point['x'], point['y'])
        assert browser.js("return document.querySelector('#game-modal-title')?.textContent") == 'Maintenance planning'
        modal_fits(844, 390)
        assert 'Tap TRES' not in browser.js("return document.querySelector('.game-modal-body').textContent")
        screenshot('planning-844x390.png')
        browser.dom_click('.game-modal button')
        assert browser.js('return [s.phase,s.wave]') == ['wave-complete', 2]
        resize(390, 844)
        browser.js("s.startSelectedMission('known-nuisance')")
        record('Short landscape Planning shows the complete mission guide and returns to preparation')

        # UI fixtures exercise the specific post-wave and modal lifecycle boundaries.
        browser.js("s.phase='wave-complete';s.wave=2;s.interaction.postWaveDialogueKey='';s.updateHud()")
        point = browser.js('return {x:s.dialogue.x+30,y:s.dialogue.y+15,loot:s.resources.loot}')
        browser.click(point['x'], point['y'])
        assert browser.js('return s.interaction.postWaveDialogueCollapsed')
        assert browser.js('return s.resources.loot') == point['loot']
        record('Planning tap collapses the panel without spending Loot')
        browser.js("s.startSelectedMission('known-nuisance');s.phase='wave-complete';s.wave=2;s.updateHud()")
        snapshot_script = 'return JSON.stringify({resources:s.resources,tiles:s.tiles,rooms:s.rooms,traps:s.traps,doors:s.doors,zones:s.guardZones,creatures:s.rats})'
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
        assert browser.js('return s.tiles[1][4].kind') == 'dug'
        record('UI-started drags stay blocked; releasing on HTML outside the canvas restores the next map gesture')

        for wave in [5, 10, 15]:
            browser.js("s.startSelectedMission('hold-20');s.wave=arguments[0];s.phase='wave-complete';s.showChallengeMilestoneOverlayIfReady([{type:'wave-complete',wave:s.wave}])", wave)
            browser.dom_click('.game-modal button')
            assert browser.js('return [s.phase,s.wave,s.interaction.waveStartConfirmationPending]') == ['wave-complete', wave, False]
            browser.js('s.requestStartWave()')
            assert browser.js('return [s.phase,s.wave,s.interaction.waveStartConfirmationPending]') == ['wave-complete', wave, True]
            record(f'Wave {wave} recap returns to maintenance and preserves ordinary wave confirmation')

        browser.js("s.startSelectedMission('known-nuisance');s.interaction.mode='trap';s.interaction.shownMechanicIntroWaves.add(1);s.interaction.focusedTile={row:0,col:3};s.interaction.waveStartConfirmationPending=true;s.showTitleOverlay('start')")
        browser.dom_click('[data-mission-id="visible-wealth-was-a-mistake"]')
        assert browser.js('return [s.interaction.mode,s.interaction.focusedTile??null,s.interaction.shownMechanicIntroWaves.size,s.interaction.waveStartConfirmationPending]') == ['dig', None, 0, False]
        before = browser.js('return structuredClone(s.resources)')
        browser.js("s.executePlayerPlacementCommand('trap',{row:0,col:3})")
        assert browser.js('return s.traps[0][3]') is None
        assert browser.js('return s.resources') == before
        record('Mission changes reset interaction history; execution rejects a stale locked trap action')
        browser.js("s.startSelectedMission('root-cellar-allegedly');s.wave=2;s.phase='wave-active';s.heroesScheduled=99;s.stats.wavesSurvived=1;s.resources.materials=20;s.executePlayerPlacementCommand('treasury',{row:0,col:3})")
        assert browser.js('return s.rooms[0][3]') is None
        browser.js("s.phase='wave-complete';s.stats.wavesSurvived=2;s.executePlayerPlacementCommand('treasury',{row:0,col:3})")
        assert browser.js('return s.rooms[0][3]') == 'treasury'
        record('Prologue tools unlock only after the active lesson has completed')


        browser.key('c')
        assert browser.js('return s.interaction.resetConfirmationPending')
        browser.key('r')
        assert browser.js('return !s.interaction.resetConfirmationPending')
        browser.key('c')
        assert browser.js('return s.interaction.resetConfirmationPending')
        browser.key('c')
        wait_for(lambda: browser.js('return s.interaction.titleOverlayVisible&&s.wave===0'))
        assert browser.js('return [s.interaction.mode,s.interaction.shownMechanicIntroWaves.size,s.interaction.resetConfirmationPending,s.rats.length,s.heroes.length]') == ['dig', 0, False, 0, 0]
        browser.dom_click('[data-mission-id="known-nuisance"]')
        browser.key('r')
        assert browser.js('return s.interaction.mode') == 'rat'
        record('Native two-step reset creates a clean run and keeps keyboard handlers usable')
        pointer_count = browser.js('return s.input.manager.pointers.length')
        for _ in range(6):
            browser.js('s.scene.restart()')
            wait_for(lambda: browser.js('return s.interaction.titleOverlayVisible&&s.wave===0'))
            browser.dom_click('[data-mission-id="known-nuisance"]')
        assert browser.js('return s.input.manager.pointers.length') == pointer_count
        record('Repeated resets keep the pointer pool bounded and confirmation cancellation works')


        browser.js("s.showTitleOverlay('start')")
        assert browser.js("return document.activeElement.getAttribute('role')") == 'dialog'
        browser.key(' ')
        assert browser.js('return [s.phase,s.wave,s.interaction.titleOverlayVisible]') == ['preparing', 0, False]
        browser.key(' ')
        assert browser.js('return [s.phase,s.wave,s.interaction.waveStartConfirmationPending]') == ['preparing', 0, True]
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
                assert browser.js('return [s.phase,s.wave]') == ['wave-active', wave], browser.js('return {phase:s.phase,wave:s.wave,message:s.message,mode:s.interaction.mode,pending:s.interaction.waveStartConfirmationPending,modal:s.interaction.titleOverlayVisible,action:s.interaction.titleOverlayAction,buttons:s.touchButtons.map(b=>b.text)}')
                if wave == 2:
                    assert not browser.js("return s.touchButtons.some(b=>b.text==='TRES')")
                    resources = browser.js('return structuredClone(s.resources)')
                    browser.js("s.executePlayerPlacementCommand('treasury',{row:0,col:7})")
                    assert browser.js('return s.resources') == resources
                browser.js('let frames=0;while(s.phase==="wave-active"&&frames++<160){auditTime+=350;s.game.step(auditTime,350)}')
                assert browser.js('return s.phase') == 'wave-complete'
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
                        s.handlePointer({x:c.x+c.width/2,y:c.y+c.height/2,isDown:true,event:{timeStamp:origin+620},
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
                return {before:ticks,after:s.runtimeClock.elapsedTicks,phase:s.phase};
            """)
            assert resumed['after'] == resumed['before'] + 1 and resumed['phase'] == 'wave-active', resumed
            record('Visibility resume excludes paused time while preserving in-flight simulation state')

        finally:
            browser.js('s.game.loop.wake()')

        if args.replay_file:
            data = json.loads(Path(args.replay_file).read_text())
            replay_source = {'revision': data['revision'], 'dirty': data.get('dirty')}
            if artifact:
                assert replay_source == {key: artifact['build'][key] for key in ['revision', 'dirty']}, 'Replay source does not match the served build'
            replay = next(run for run in data['runs'] if run['recipe']['id'] == 'hold-20-staged-proof')
            resize(390, 844)
            # Restart tears down any fixture presentations before the native replay.
            browser.js('s.scene.restart()')
            wait_for(lambda: browser.js('return s.interaction.titleOverlayVisible&&s.wave===0'))
            browser.dom_click('[data-mission-id="hold-20"]')
            browser.js('s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=performance.now()')
            summary = []
            mode_for = {'dig': ('build', 'DIG'), 'place-door': ('build', 'DOOR'), 'place-trap': ('build', 'TRAP'), 'rearm-trap': ('build', 'TRAP'), 'place-guard-zone': ('build', 'GUARD'), 'place-creature': ('monsters', 'RAT')}
            try:
                for wave in range(1, 21):
                    step(data.get('maintenanceSettleSeconds', 0) * 1000)
                    if browser.js('return !!document.querySelector(".game-modal")'):
                        assert browser.js('return s.interaction.titleOverlayAction') == 'prepare-wave'
                        dom_button()
                        assert browser.js('return s.phase') == 'wave-complete'
                    if browser.js('return s.dialogue.visible&&!s.interaction.postWaveDialogueCollapsed'):
                        point = browser.js('return {x:s.dialogue.x+30,y:s.dialogue.y+15}')
                        browser.click(point['x'], point['y'])
                        step()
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
                        browser.click(point['x'], point['y'])
                        step()
                        assert browser.js('return s.interaction.focusedTile') == {'row': command['row'], 'col': command['col']}
                        step(data.get('commandSettleSeconds', 0) * 1000)
                    step(data['preparationSeconds'] * 1000)
                    button('WAVE')
                    assert browser.js('return s.interaction.waveStartConfirmationPending')
                    button('WAVE')
                    if browser.js('return !!document.querySelector(".game-modal")'):
                        dom_button()
                    assert browser.js('return [s.phase,s.wave]') == ['wave-active', wave], browser.js('return {phase:s.phase,wave:s.wave,message:s.message,mode:s.interaction.mode,pending:s.interaction.waveStartConfirmationPending,modal:s.interaction.titleOverlayVisible,action:s.interaction.titleOverlayAction,buttons:s.touchButtons.map(b=>b.text)}')
                    result = browser.js('let frames=0;while(s.phase==="wave-active"&&frames++<160){auditTime+=350;s.game.step(auditTime,350)}return {wave:s.wave,phase:s.phase,heartHp:s.heartHp,loot:s.resources.loot,materials:s.resources.materials,rumor:s.resources.rumor}')
                    expected = replay['summaries'][wave - 1]
                    for key in result:
                        assert result[key] == expected[key], (wave, key, result, expected)
                    summary.append(result)
                (output / 'challenge-replay.json').write_text(json.dumps(summary, indent=2) + '\n')
                screenshot('challenge-victory.png')
                record(f"{len(replay['commands'])} native control/map commands and 20 waves match simulation HP and resources")
            finally:
                browser.js('s.game.loop.wake()')
        else:
            results.append('NOT RUN: full challenge replay (--replay-file was not provided)')
        assert browser.js('return auditErrors') == [], browser.js('return auditErrors')
        record('No captured runtime errors or unhandled rejections during the checks')
        revision = browser.js("return document.querySelector('meta[name=overlord-revision]')?.content")
        if artifact:
            assert artifact['build']['revision'] == revision
            with urlopen(args.app_url.rstrip('/') + '/release-manifest.json', timeout=10) as response:
                assert json.load(response)['artifactId'] == artifact['artifactId'], 'Release changed during browser validation'
        report = {'startedAt': started, 'finishedAt': datetime.now(timezone.utc).isoformat(), 'appUrl': args.app_url, 'browser': browser.capabilities['browserName'], 'browserVersion': browser.capabilities['browserVersion'], 'revision': revision, 'build': artifact['build'] if artifact else None, 'artifactId': artifact['artifactId'] if artifact else None, 'replaySource': replay_source, 'deviceEvidence': False, 'results': results}
        (output / 'results.json').write_text(json.dumps(report, indent=2) + '\n')
    except Exception:
        if frame is not None:
            try:
                screenshot('failure.png')
                state = browser.js('return {phase:s?.phase,wave:s?.wave,message:s?.message,interaction:s?.interaction,dialogue:s?.dialogue?.getBounds()}')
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
    parser.add_argument('--output', default='.tmp/browser-smoke')
    run(parser.parse_args())


if __name__ == '__main__':
    main()
