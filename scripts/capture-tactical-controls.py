#!/usr/bin/env python3
"""Native Firefox proof for tactical lenses, atomic upkeep and combat playback.

Imports compatible current-content checkpoints produced by retained legal player recipes.
Legal-checkpoint probes inject no gameplay state. --roster additionally includes
an explicitly labelled ten-role presentation fixture, separate from balance evidence.
Phone dimensions and TouchEvents are emulation, not physical-device/player evidence.
"""
import argparse
import base64
from datetime import datetime, timezone
import gzip
import importlib.util
import json
from pathlib import Path

spec = importlib.util.spec_from_file_location('smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5197/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4450')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--checkpoint-pack', default='docs/playtest-notes/2026-11-22-next-eight/pure/styles.json.gz')
    parser.add_argument('--reduced-motion', action='store_true')
    parser.add_argument('--roster', action='store_true', help='Check live roster focus/pause and an explicit ten-role layout fixture')
    parser.add_argument('--guide', action='store_true', help='Include roster checks and illustrated guide navigation, values and mission locks')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    args.roster = args.roster or args.guide
    out = Path(args.output); out.mkdir(parents=True, exist_ok=True)
    source = Path(args.checkpoint_pack)
    pack = json.loads(gzip.decompress(source.read_bytes()) if source.suffix == '.gz' else source.read_text())
    run = next(r for r in pack['runs'] if r['label'] == 'reclamation')
    preparation = next(c['text'] for c in run['checkpoints'] if c['wave'] == 6)
    terminal = run['finalCheckpoint']
    browser = smoke.Browser(args.webdriver_url, args.browser_binary, args.reduced_motion, True)
    captures, checks, layouts, battles, annotations, fixtures = [], [], [], [], [], []
    started = datetime.now(timezone.utc).isoformat()
    try:
        browser.call('/window/rect', {'width': 1600, 'height': 1200})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app'); browser.frame(frame)
        smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
        browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)));window.proofEvents=[];const original=s.applySimulationEvents.bind(s);s.applySimulationEvents=events=>{proofEvents.push(...JSON.parse(JSON.stringify(events)));return original(events)}")

        def record(message):
            checks.append(message); print('PASS:', message, flush=True)

        def step(ms=0):
            browser.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])', ms)

        def exists(selector): return browser.js('return !!document.querySelector(arguments[0])', selector)
        def dom(selector): browser.dom_click(selector); step()
        def key(value): browser.key(value); step()

        def button(identity):
            point = browser.js('const b=s.touchButtons.find(b=>b.getData("controlId")===arguments[0]);if(!b)throw Error("Missing control "+arguments[0]);return {x:b.x+b.width/2,y:b.y+b.height/2}', identity)
            browser.click(point['x'], point['y']); step()

        def close():
            dom('.game-modal button')

        def plan():
            if exists('.game-modal'): close()
            key('o')
            assert exists('[data-action-id="survival:saved"]')

        def import_checkpoint(text, choose=True):
            plan(); dom('[data-action-id="survival:saved"]')
            browser.js('document.querySelector("#checkpoint-import").value=arguments[0]', text)
            dom('[data-action-id="survival:import"]'); dom('[data-action-id="survival:import-confirmed"]')
            assert browser.js('return !s.interaction.playback.paused&&s.interaction.playback.battleSpeed===1&&s.interaction.tacticalLens==="all"')
            if choose and exists('[data-action-id^="upgrade:"]'): dom('[data-action-id^="upgrade:"]')
            if exists('.game-modal') and not exists('[data-action-id="survival:continue"]'): close()

        def resize(width, height):
            browser.js('s.game.loop.wake()'); browser.frame()
            browser.js('const f=document.querySelector("#app");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"', width, height)
            browser.frame(frame)
            smoke.wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]', width, height))
            browser.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()'); step()

        def capture(name):
            smoke.wait_for(lambda: browser.js('return [...document.querySelectorAll(".game-modal img")].every(i=>i.complete&&i.naturalWidth>0)'))
            step(); browser.frame()
            (out / name).write_bytes(base64.b64decode(browser.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET')))
            browser.frame(frame); captures.append(name)

        def fits(label, width, height):
            result = browser.js('const c=document.querySelector(".game-modal"),r=c.getBoundingClientRect();return {bounds:[r.left,r.top,r.right,r.bottom],overflow:c.scrollWidth-c.clientWidth,buttons:[...c.querySelectorAll("button")].map(b=>{const r=b.getBoundingClientRect();return {width:r.width,height:r.height}})}')
            left, top, right, bottom = result['bounds']
            assert left >= 0 and top >= 0 and right <= width + 1 and bottom <= height + 1, result
            assert result['overflow'] <= 1 and all(b['width'] >= 44 and b['height'] >= 44 for b in result['buttons']), result
            assert browser.js('return [...document.querySelectorAll(".game-modal button")].every(b=>{b.scrollIntoView({block:"nearest"});const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})'), label
            browser.js('document.querySelector(".game-modal").scrollTop=0')
            layouts.append({'state': label, 'viewport': [width, height], **result})

        def snapshot():
            return browser.js('const {message,...state}=s.state;return {state:JSON.parse(JSON.stringify(state)),ticks:s.runtimeClock.elapsedTicks,events:proofEvents}')

        def roster_matrix(label, group):
            for width,height in [(320,568),(390,844),(844,390),(1440,900),(700,720)]:
                resize(width,height)
                dom('[data-action-id="roster:'+group+'"]')
                fits(label+'-'+group,width,height)
                smoke.wait_for(lambda:browser.js('return [...document.querySelectorAll(".game-unit-card img")].every(i=>i.complete&&i.naturalWidth>0)'))
                units=browser.js('return [...document.querySelectorAll(".game-unit-card")].map(c=>({id:c.querySelector("button").dataset.actionId.slice(23),value:c.querySelector("meter").value,max:c.querySelector("meter").max,portrait:c.querySelector("img").naturalWidth}))')
                expected=browser.js('return (arguments[0]==="intruders"?s.state.heroes:s.state.creatures).map(x=>({id:x.id,hp:x.hp}))',group)
                assert len(units)==min(64,len(expected)),units
                by_id={u['id']:u for u in expected}
                assert all(u['value']==by_id[u['id']]['hp'] and u['max']>=u['value'] and u['portrait']>0 for u in units),units
                capture(f'{label}-{group}-{width}x{height}.png')

        def guide_matrix(group):
            for width,height in [(320,568),(390,844),(844,390),(1440,900),(700,720)]:
                resize(width,height); dom('[data-action-id="guide:'+group+'"]')
                fits('role-guide-'+group,width,height)
                assert browser.js('return document.querySelectorAll(".game-guide-heading img").length') == (6 if group=='intruders' else 4)
                jump_id=browser.element('.game-role-jump')[smoke.ELEMENT]
                browser.call('/element/'+jump_id+'/value',{'text':'\ue010'})
                jump=browser.js('const j=document.querySelector(".game-role-jump"),r=j.getBoundingClientRect(),t=document.querySelector(".game-modal-toolbar").getBoundingClientRect(),h=[...document.querySelectorAll(".game-modal-section h2")].find(h=>h.textContent===j.selectedOptions[0].textContent).getBoundingClientRect();return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,headingTop:h.top,headingBottom:h.bottom,toolbarBottom:t.bottom,role:j.selectedOptions[0].textContent}')
                assert jump['width']>=44 and jump['height']>=44 and jump['top']>=0 and jump['bottom']<=height,jump
                assert jump['headingTop']>=jump['toolbarBottom'] and jump['headingBottom']<=height,jump
                assert jump['role']==('Shieldbearer' if group=='intruders' else 'Angry Goose'),jump
                key('n');assert exists('.game-role-jump') and browser.js('return s.interaction.playback.paused')
                layouts[-1]['roleJump']=jump
                capture(f'role-guide-{group}-{width}x{height}.png')

        dom('[data-action-id="survival:setup"]'); dom('[data-action-id="survival:start"]')
        if exists('[data-action-id="survival:new-confirmed"]'): dom('[data-action-id="survival:new-confirmed"]')
        build = browser.js("return fetch('version.json').then(r=>r.ok?r.json():null).catch(()=>null)")

        for width, height in [(320, 568), (390, 844), (844, 390), (1440, 900)]:
            import_checkpoint(preparation); resize(width, height)
            if args.roster and width == 320:
                before = snapshot()
                key('o'); dom('[data-action-id="roster:open"]')
                dom('[data-action-id="roster:intruders"]')
                assert not exists('.game-unit-card')
                assert 'No intruders are in the cellar' in browser.js('return document.querySelector(".game-modal-body").textContent')
                close(); button('info'); button('units')
                assert exists('[data-action-id="roster:defenders"]')
                after = snapshot()
                # Preparation continues at normal time; only active combat is
                # paused. Idle attack cooldowns may settle while using cards.
                for state in [before['state'], after['state']]:
                    for creature in state['creatures']: creature.pop('cooldown', None)
                assert after['state'] == before['state'] and after['events'] == before['events'], 'Preparation roster changed stores, layout, health or other domain fields'
                close()
                record('Preparation roster opens through native PLAN and INFO controls; empty intruders explain the snapshot; stores, layout and health are preserved while idle cooldowns settle normally')
            key('o'); dom('[data-action-id="show-routes"]'); fits('tactical-all', width, height)
            roles = browser.js('return [...document.querySelectorAll(".game-modal-navigation button")].map(b=>b.dataset.actionId).filter(id=>!id.endsWith(":all")&&!id.endsWith(":off"))')
            for role in roles:
                before = browser.js('return JSON.stringify(s.state.resources)')
                dom('[data-action-id="' + role + '"]')
                assert browser.js('return document.querySelector(".game-modal-navigation [aria-pressed=true]").dataset.actionId') == role
                assert browser.js('return JSON.stringify(s.state.resources)') == before
            capture(f'tactical-role-{width}x{height}.png')
            close(); assert browser.js('return s.interaction.mode==="inspect"')
            browser.js('s.fitCamera()'); step(); capture(f'tactical-map-{width}x{height}.png')
            if width < 700 or height < 720:
                assert not browser.js('return s.dialogue.visible'), 'Compact survey should not repeat the planning notice'
            # Actual Phaser text bounds, after scaling, must not overlap. This
            # measures rendered labels rather than repeating the pure layout math.
            bounds = browser.js('const c=s.cameras.main;return s.dungeon.routeLabels.map(t=>{const r=t.getBounds();return {text:t.text,x:c.x+c.width/2+(r.x-c.scrollX-c.width/2)*c.zoom,y:c.y+c.height/2+(r.y-c.scrollY-c.height/2)*c.zoom,width:r.width*c.zoom,height:r.height*c.zoom,font:parseFloat(t.style.fontSize)*t.scaleY*c.zoom}})')
            for label in bounds:
                assert abs(label['font'] - 11) < 0.01, label
            for i, a in enumerate(bounds):
                for b in bounds[i+1:]:
                    assert a['x'] + a['width'] <= b['x'] or b['x'] + b['width'] <= a['x'] or a['y'] + a['height'] <= b['y'] or b['y'] + b['height'] <= a['y'], [a,b]
            browser.js('window.oldAnnotationTextures=Object.fromEntries([...s.dungeon.annotationLabels].map(([id,t])=>[id,t.texture.key]));s.cameras.main.scrollX+=1'); step()
            assert browser.js('return [...s.dungeon.annotationLabels].every(([id,t])=>!(id in oldAnnotationTextures)||oldAnnotationTextures[id]===t.texture.key)'), 'Panning recreated existing label textures'
            annotations.append({'viewport':[width,height],'labels':bounds,'sameIdsReuseTextures':True})
            key('o'); dom('[data-action-id="show-routes"]'); dom('[data-action-id="tactical:off"]'); close()
            assert browser.js('return s.dungeon.annotations.length===0&&s.dungeon.routeLabels.length===0')
            key('o'); dom('[data-action-id="maintenance:open"]'); fits('maintenance', width, height)
            capture(f'maintenance-{width}x{height}.png')
            before = browser.js('return JSON.stringify(s.state.resources)')
            dom('[data-action-id="maintenance:review"]'); fits('maintenance-confirm', width, height)
            key('\ue00c'); assert not exists('.game-modal')
            assert browser.js('return JSON.stringify(s.state.resources)') == before
            key('o'); dom('[data-action-id="maintenance:open"]'); dom('[data-action-id="maintenance:review"]')
            cost = browser.js('return s.state.resources.materials')
            price = browser.js('return JSON.parse(document.querySelector("[data-action-id^=\'maintenance:confirm:\']").dataset.actionId.slice(20))[1]')
            dom('[data-action-id^="maintenance:confirm:"]')
            assert browser.js('return s.state.resources.materials') == cost - price
            assert browser.js('return s.state.traps.flat().every(t=>!t||t.usesRemaining>0)')
            assert not exists('[data-action-id="maintenance:review"]')
            close(); key('o'); dom('[data-action-id="battle:report"]')
            for mode in ['overview', 'losses', 'support', 'all', 'recent']:
                dom('[data-action-id="battle:filter:' + mode + '"]'); fits('report-' + mode, width, height)
            capture(f'report-recent-{width}x{height}.png'); close()
            key('e'); fits('time-preparation', width, height); capture(f'time-{width}x{height}.png')
            dom('[data-action-id="time:2"]')
            assert browser.js('return s.interaction.playback.battleSpeed===2&&!s.interaction.playback.paused')
            assert 'BATTLE 2×' in browser.js('return s.hud.detail.text')
            capture(f'next-battle-2x-{width}x{height}.png')
            record(f'{width}×{height}: compatible checkpoint, role filters/clean map, unpaid cancellation, one paid batch, report filters and time controls')

        resize(390, 844)
        for speed in [1, 2]:
            import_checkpoint(preparation)
            # Restore the same pre-battle state and upgrade, then rearm through
            # the actual batch UI; every gameplay action is native input.
            key('o'); dom('[data-action-id="maintenance:open"]'); dom('[data-action-id="maintenance:review"]'); dom('[data-action-id^="maintenance:confirm:"]'); close()
            key('e'); dom(f'[data-action-id="time:{speed}"]')
            browser.js('window.proofEvents=[]')
            for _ in range(8):
                if browser.js('return s.state.phase') == 'wave-active': break
                if exists('.game-modal'): close()
                else: button('wave')
            assert browser.js('return s.state.phase') == 'wave-active', browser.js('return [s.state.phase,s.state.message,s.interaction.titleOverlayAction]')
            step(500 / speed)
            button('wave'); assert browser.js('return s.interaction.playback.paused')
            frozen = snapshot()
            poses_script = 'return [...s.state.creatures.map(c=>s.entities.ratSprites.get(c.id)),...s.state.heroes.map(h=>s.entities.heroSprites.get(h.id))].filter(Boolean).map(x=>[x.x,x.y,x.angle,x.scaleX,x.scaleY])'
            poses = browser.js(poses_script)
            step(30_000)
            assert snapshot() == frozen
            assert browser.js(poses_script) == poses
            capture(f'paused-{speed}x.png')
            key('e'); assert exists('[data-action-id="time:1"]'); key('\ue00c')
            assert not exists('.game-modal') and browser.js('return s.interaction.playback.paused')
            key(' '); assert not browser.js('return s.interaction.playback.paused')
            # Repeated native keyDown events carry repeat=true in Firefox.
            browser.call('/actions', {'actions': [{'type': 'key', 'id': 'held', 'actions': [{'type': 'keyDown', 'value': ' '}, {'type': 'keyDown', 'value': ' '}, {'type': 'keyDown', 'value': ' '}, {'type': 'keyUp', 'value': ' '}]}]}); step()
            assert browser.js('return s.interaction.playback.paused')
            key('k'); assert not browser.js('return s.interaction.playback.paused')
            for _ in range(150):
                # Time alone is accelerated, retaining every fixed simulation step.
                browser.js('for(let i=0;i<60&&s.state.phase==="wave-active";i++){window.auditTime+=1000/60;s.game.step(window.auditTime,1000/60)}')
                if browser.js('return s.state.phase') != 'wave-active': break
            assert browser.js('return s.state.phase') == 'wave-complete'
            assert browser.js('return !s.interaction.playback.paused&&s.interaction.playback.battleSpeed===arguments[0]',speed)
            actual = snapshot(); battles.append({'speed': speed, **actual})
            record(f'{speed}×: 30-second pause freezes complete state and actor poses; time-card Escape keeps pause; held Space toggles once; battle keeps the selected speed')
        (out / 'battles.json').write_text(json.dumps(battles, indent=2) + '\n')
        assert battles[0]['state'] == battles[1]['state'], '1x/2x final domain states differ; see battles.json'
        assert battles[0]['events'] == battles[1]['events'], '1x/2x event streams differ'
        assert battles[0]['ticks'] == battles[1]['ticks'], '1x/2x simulation ticks differ'
        record('Native 1×/2× raids have identical full domain states, events and combat ticks')

        assert 'BATTLE 2×' in browser.js('return s.hud.text')
        for _ in range(8):
            if browser.js('return s.state.phase')=='wave-active':break
            if exists('.game-modal'):close()
            else:button('wave')
        assert browser.js('return s.state.phase==="wave-active"&&s.interaction.playback.battleSpeed===2')
        record('The selected 2× preference survives maintenance and the next confirmed raid; checkpoint import starts fresh at 1×')

        if args.roster:
            key('n');assert browser.js('return s.interaction.playback.paused')
            frozen=snapshot()
            for group in ['intruders','defenders']:roster_matrix('legal-roster',group)
            resize(390,844)
            for group in ['intruders','defenders']:
                dom('[data-action-id="roster:'+group+'"]')
                target=browser.js('const id=document.querySelector(".game-unit-card button").dataset.actionId.slice(23);const x=(arguments[0]==="intruders"?s.state.heroes:s.state.creatures).find(x=>x.id===id);return {row:x.row,col:x.col}',group)
                dom('[data-action-id^="roster:focus:'+group+':"]')
                assert browser.js('return s.interaction.focusedTile')==target
                assert browser.js('return s.cameras.main.zoom>=1.1&&s.interaction.playback.paused')
                assert snapshot()==frozen
                capture('legal-roster-find-'+group+'.png')
                key('n')
            close();step(30_000);assert snapshot()==frozen
            resize(700,720)
            footer=browser.js('const c=s.cameras.main;return {mapBottom:c.y+c.height,legendTop:s.commandLegend.y,legendBottom:s.commandLegend.y+s.commandLegend.height,visible:s.commandLegend.visible}')
            assert footer['visible'] and footer['legendTop']>=footer['mapBottom']-1 and footer['legendBottom']<=720,footer
            capture('roster-focus-desktop-700x720.png')
            resize(390,844)
            record('Legal live roster: native N pauses; both occupant groups/portraits/HP fit five viewports; find uses current identities at readable zoom without spending or advancing state')
            if args.guide:
                key('n'); dom('[data-action-id="guide:intruders"]')
                for group in ['intruders','defenders']: guide_matrix(group)
                assert snapshot() == frozen
                dom('[data-action-id="roster:open"]'); close(); step(30_000)
                assert snapshot() == frozen and browser.js('return s.interaction.playback.paused')
                record('Legal paused guide: ten loaded portraits/counterplay sections fit five viewports; switching groups, returning to live units and Back preserve complete state/events/ticks and pause')
                resize(390,844)

        import_checkpoint(preparation)
        for _ in range(8):
            if browser.js('return s.state.phase') == 'wave-active': break
            if exists('.game-modal'): close()
            else: button('wave')
        key('k'); assert browser.js('return s.interaction.playback.paused')
        before = browser.js('return {resources:{...s.state.resources},ticks:s.runtimeClock.elapsedTicks}')
        button('build'); button('trap')
        browser.js('const p=s.tileToScreen(0,6);s.cameras.main.setZoom(1.1).centerOn(p.x,p.y)'); step()
        point=browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
        browser.click(point['x'],point['y']); step()
        assert browser.js('return s.state.traps[0][6]?.usesRemaining') == 1
        assert browser.js('return s.state.resources.materials') == before['resources']['materials'] - 2
        assert browser.js('return s.runtimeClock.elapsedTicks') == before['ticks']
        frozen=snapshot(); step(10_000); assert snapshot()==frozen
        key('o'); dom('[data-action-id="battle:report"]')
        assert '-2 Materials' in browser.js('return document.querySelector(".game-modal-body").textContent')
        assert 'combat is paused' in browser.js('return document.querySelector(".game-modal-subtitle").textContent')
        capture('paused-purchase-report.png'); close()
        assert browser.js('return s.interaction.playback.paused')
        record('Native paused trap placement pays ordinary cost, advances no combat ticks and appears immediately in the active report economy')

        import_checkpoint(terminal, choose=False)
        if not exists('[data-action-id="battle:report"]'): key(' ')
        dom('[data-action-id="battle:report"]'); dom('[data-action-id="battle:filter:losses"]')
        if not exists('[data-action-id^="battle:focus:"]'): dom('[data-action-id="battle:filter:all"]')
        dom('[data-action-id^="battle:focus:"]')
        assert not exists('.game-modal')
        assert browser.js('return s.touchButtons.find(b=>b.getData("controlId")==="wave").text') == 'RESULTS'
        key(' '); assert exists('[data-action-id="battle:report"]')
        capture('results-return.png')
        record('Terminal report inspection returns through RESULTS / SPACE without resetting the run')
        if args.guide:
            dom('[data-action-id="battle:report"]'); close(); key('n'); dom('[data-action-id^="guide:"]')
            assert 'run has ended' in browser.js('return document.querySelector(".game-modal-body").textContent')
            dom('[data-action-id="battle:results"]');assert exists('[data-action-id="battle:report"]')
            record('Actual legal terminal guide returns to the current results without resetting')
        if args.roster:
            browser.js('''s.clearTitleOverlay();s.entities.clear();s.state.phase='game-over';s.state.heartHp=0;
              s.state.heroes=['fighter','thief','scout','inspector','priest','shieldbearer'].map((kind,i)=>({id:'fixture-hero-'+kind,kind,row:0,col:i,hp:1,progress:0,objective:{...s.state.board.box},...(kind==='priest'?{supportRemaining:2,supportCooldown:0}:kind==='shieldbearer'?{facing:{row:0,col:1}}:{})}));
              s.state.creatures=['rat','goblin','fungus','goose'].map((kind,i)=>({id:'fixture-defender-'+kind,kind,row:0,col:i+4,hp:1,cooldown:0,...(kind==='fungus'||kind==='goose'?{supportRemaining:2}:{}),...(kind==='goose'?{home:{row:0,col:7,radius:2,capacity:1}}:{})}));
              s.state.rooms[0][6]='lair';s.runtimeClock.pendingEvents=[];s.runtimeClock.accumulator=0;s.refreshDefenderPresentation();''')
            step();key('n')
            for group in ['intruders','defenders']:roster_matrix('ten-role-fixture',group)
            fixtures.append({'id':'ten-role-roster','injected':True,'purpose':'Portrait/HP/card layout and terminal navigation only; not legal gameplay or balance evidence','roles':10,'viewports':5})
            record('Explicit ten-role layout fixture: all six intruder/four defender portraits and HP cards fit five viewports; kept separate from legal gameplay evidence')
        if args.guide:
            dom('[data-action-id="guide:defenders"]');close();key('o')
            dom('[data-action-id="survival:setup"]');close()
            dom('[data-mission-id="suspicious-floor-technology"]');key('o')
            dom('[data-action-id="guide:intruders"]')
            assert 'Priests do not appear in this mission' in browser.js('return document.querySelector(".game-modal-body").textContent')
            dom('[data-action-id="guide:defenders"]')
            body=browser.js('return document.querySelector(".game-modal-body").textContent')
            assert body.count('available only in Rumor Economy')==2 and 'tools are locked in this mission' in body
            resize(390,844);fits('mission-locked-guide',390,844);capture('mission-locked-guide-390x844.png')
            before=browser.js('return {...s.state.resources}')
            dom('[data-action-id="roster:open"]');close();button('monsters')
            assert browser.js('return s.touchButtons.filter(b=>["fungus","goose"].includes(b.getData("controlId"))).length')==0
            assert browser.js('return {...s.state.resources}')==before
            record('Native selection of mission 3 labels Priest/support and Goblin habitat as unavailable; guide navigation does not unlock or purchase tools')
        assert browser.js('return window.errors') == [], browser.js('return window.errors')
        result = {'started': started, 'completed': datetime.now(timezone.utc).isoformat(), 'build': build,
                  'checkpointSource': str(source), 'checkpointRevision': pack['revision'], 'reducedMotion': args.reduced_motion,
                  'browser': browser.capabilities, 'checks': checks, 'layouts': layouts, 'captures': captures, 'battles': battles, 'annotations': annotations, 'fixtures': fixtures,
                  'method': __doc__}
        (out / 'report.json').write_text(json.dumps(result, indent=2) + '\n')
    except Exception:
        try:
            capture('failure.png')
            (out / 'failure.json').write_text(json.dumps({'state': snapshot(), 'errors': browser.js('return window.errors'), 'checks': checks}, indent=2) + '\n')
        except Exception:
            pass
        raise
    finally:
        browser.close()


if __name__ == '__main__': main()
