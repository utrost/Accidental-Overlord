#!/usr/bin/env python3
"""Native motion-setting proof using one legal partial raid and bounded redraws.

No domain state is injected. A diagnostic camera shake tests presentation cleanup.
Viewport/render-clock controls are diagnostic; this is not physical-device or
human evidence. The partial raid is excluded from completed gameplay totals.
"""
import argparse
import base64
import gzip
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
    parser.add_argument('--reduced-motion', action='store_true')
    parser.add_argument('--allow-dev-build', action='store_true')
    parser.add_argument('--output', required=True)
    parser.add_argument('--checkpoint-root',default='docs/playtest-notes/2026-11-22-next-eight/pure',help='Compatible current-content contracts/playback packs')
    args = parser.parse_args()
    out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
    browser=smoke.Browser(args.webdriver_url,args.browser_binary,args.reduced_motion,True)
    checks,layouts,captures,late_rosters=[],[],[],[]
    started=datetime.now(timezone.utc).isoformat()
    try:
        browser.call('/window/rect',{'width':1600,'height':1200})
        browser.call('/url',{'url':'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",args.app_url)
        frame=browser.element('#app');browser.frame(frame)

        def attach():
            smoke.wait_for(lambda:browser.js('return !!window.Phaser'))
            smoke.wait_for(lambda:browser.js('window.s='+smoke.SCENE+';return !!s?.worldTools'))
            browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")
        attach()
        build=browser.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)")
        if build is None and args.allow_dev_build:build={'revision':browser.js('return document.querySelector(".game-build-marker").dataset.buildRevision'),'dirty':True,'developmentOnly':True}
        assert build is not None

        def step(ms=0):browser.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])',ms)
        def dom(selector):browser.dom_click(selector);step()
        def key(value):browser.key(value);step()
        def close():dom('.game-modal button')
        def exists(selector):return browser.js('return !!document.querySelector(arguments[0])',selector)
        def record(message):checks.append(message);print('PASS:',message,flush=True)
        def button(identity):
            p=browser.js('const b=s.touchButtons.find(b=>b.getData("controlId")===arguments[0]);return {x:b.x+b.width/2,y:b.y+b.height/2}',identity)
            browser.click(p['x'],p['y']);step()
        def modes():return browser.js('return [s.reducedMotion,s.entities.reducedMotion,s.entities.motion.reduced]')
        def snapshot():return browser.js('const {message,...state}=s.state;return {state:JSON.parse(JSON.stringify(state)),ticks:s.runtimeClock.elapsedTicks}')
        def counts():return browser.js('return {children:s.children.list.length,owned:s.entities.objectCount,motion:s.entities.motion.count,effects:s.entities.effects.size,textures:s.textures.getTextureKeys().length,tweens:s.tweens.getTweensOf([...s.entities.owned]).length}')
        def capture(name):
            step();browser.frame();(out/name).write_bytes(base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));browser.frame(frame);captures.append(name)
        def resize(width,height):
            browser.js('s.game.loop.wake()');browser.frame();browser.js('const f=document.querySelector("#app");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"',width,height);browser.frame(frame)
            smoke.wait_for(lambda:browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',width,height))
            browser.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()');step()

        assert modes()==[args.reduced_motion]*3
        dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]')
        if exists('[data-action-id="survival:new-confirmed"]'):dom('[data-action-id="survival:new-confirmed"]')
        button('monsters');button('rat')
        browser.js('const p=s.tileToScreen(0,4);s.cameras.main.setZoom(1.1).centerOn(p.x,p.y)');step()
        p=browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
        browser.click(p['x'],p['y']);step();assert browser.js('return s.state.creatures.length')==1
        for _ in range(8):
            if browser.js('return s.state.phase')=='wave-active':break
            if exists('.game-modal'):close()
            else:button('wave')
        assert browser.js('return s.state.phase')=='wave-active'
        step(1500);key('k');assert browser.js('return s.interaction.playback.paused')
        key('e');dom('[data-action-id="time:2"]');key('k')
        assert browser.js('return s.interaction.playback.paused&&s.interaction.playback.battleSpeed===2')
        key('f')
        if modes()[0]:dom('[data-action-id="motion:toggle"]')
        close();key('k');step(100)
        assert browser.js('return [...s.entities.motion.bodies].some(([b,m])=>Math.abs(b.scaleX-m.baseScaleX)>1e-6||Math.abs(b.angle)>1e-6)'), 'Full motion produced no pose transform'
        key('k');frozen=snapshot();key('f')
        dom('[data-action-id="camera:follow"]');assert browser.js('return s.interaction.cameraMode')=='follow'
        key('f');browser.js('s.cameras.main.shake(1000,.01)');step(16)
        assert browser.js('return s.cameras.main.shakeEffect.isRunning')
        dom('[data-action-id="motion:toggle"]')
        assert modes()==[True]*3 and browser.js('return s.interaction.cameraMode==="manual"&&!s.cameras.main.shakeEffect.isRunning')
        assert snapshot()==frozen
        record('Native reduced-motion choice cancels active follow and the diagnostic shake, rebuilds current actors and preserves complete paused run state')
        key('\ue00c');assert not exists('.game-modal') and browser.js('return s.interaction.playback.paused')
        assert snapshot()==frozen;key('f')
        record('VIEW has persistent Back and Escape dismissal; returning preserves paused state and speed')

        for width,height in [(320,568),(390,844),(844,390),(1440,900),(700,720)]:
            resize(width,height)
            geometry=browser.js('const c=document.querySelector(".game-modal"),r=c.getBoundingClientRect();return {bounds:[r.left,r.top,r.right,r.bottom],overflow:c.scrollWidth-c.clientWidth,buttons:[...c.querySelectorAll("button")].map(b=>{b.scrollIntoView({block:"nearest"});const r=b.getBoundingClientRect();return {width:r.width,height:r.height,top:r.top,bottom:r.bottom}})}')
            assert geometry['overflow']<=1 and geometry['bounds'][0]>=0 and geometry['bounds'][1]>=0 and geometry['bounds'][2]<=width+1 and geometry['bounds'][3]<=height+1,geometry
            assert all(b['width']>=44 and b['height']>=44 and b['top']>=0 and b['bottom']<=height for b in geometry['buttons']),geometry
            baseline=counts()
            for index in range(10):
                dom('[data-action-id="motion:toggle"]');reduced=modes()[0]
                assert modes()==[reduced]*3 and snapshot()==frozen
                assert counts()==baseline,{'before':baseline,'after':counts()}
                assert browser.js('return s.interaction.playback.paused&&s.interaction.playback.battleSpeed===2')
                if reduced:
                    assert browser.js('return [...s.entities.motion.bodies].every(([b,m])=>b.angle===0&&b.scaleX===m.baseScaleX&&b.scaleY===m.baseScaleY&&(!(b instanceof Phaser.GameObjects.Image)||b.originY===m.originY))')
                    assert browser.js('return [...s.state.heroes.map(h=>[h,s.entities.heroSprites.get(h.id)]),...s.state.creatures.map(c=>[c,s.entities.ratSprites.get(c.id)])].every(([u,b])=>{const p=s.tileToScreen(u.row,u.col);return b.x===p.x&&b.y===p.y})')
                    assert 'FOCUS FIGHT' in browser.js('return document.querySelector(arguments[0]).textContent','[data-action-id="camera:follow"]')
                if index in [0,1]:
                    browser.js('document.querySelector(".game-modal").scrollTop=0');capture(f'{"reduced" if reduced else "full"}-{width}x{height}.png')
            layouts.append({'viewport':[width,height],'toggles':10,'counts':counts(),**geometry})
        record('Fifty native toggles across five viewports preserve paused state, readable controls and stable child/owned/motion/effect/texture/tween counts; reduced poses return to baseline')

        dom('[data-action-id="camera:fit"]');assert browser.js('return s.interaction.cameraMode')=='overview'
        key('f');dom('[data-action-id="motion:toggle"]');dom('[data-action-id="motion:toggle"]')
        assert browser.js('return s.interaction.cameraMode')=='overview'
        dom('[data-action-id="camera:follow"]');assert browser.js('return s.interaction.cameraMode')=='manual'
        assert snapshot()==frozen;key('f')
        record('Reduction preserves an explicit Fit overview; reduced Focus fight recenters once and leaves the camera manual')

        override=not args.reduced_motion
        if modes()[0]!=override:dom('[data-action-id="motion:toggle"]')
        close();key('c');key('c')
        assert browser.js('return s.state.wave===0&&s.state.phase==="preparing"')
        assert modes()==[override]*3
        saved=browser.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")');assert saved
        assert 'reducedMotion' not in json.loads(saved)['state']
        key('o');dom('[data-action-id="survival:saved"]')
        browser.js('document.querySelector("#checkpoint-import").value=arguments[0]',saved)
        dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]')
        assert modes()==[override]*3
        if exists('.game-modal'):close()
        resize(390,844)
        for pack_name,label in [('contracts','split-cellar/guard-investment'),('playback','restless/adapt')]:
            source=Path(args.checkpoint_root)/f'{pack_name}.json.gz'
            pack=json.loads(gzip.decompress(source.read_bytes()))
            run=next(r for r in pack['runs'] if r['label']==label)
            held=modes()[0]
            key('o');dom('[data-action-id="survival:saved"]')
            browser.js('document.querySelector("#checkpoint-import").value=arguments[0]',run['finalCheckpoint'])
            dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]')
            assert modes()==[held]*3
            if exists('[data-action-id="battle:report"]'):dom('[data-action-id="battle:report"]')
            if exists('.game-modal'):close()
            key('f');dom('[data-action-id="motion:toggle"]')
            domain=snapshot()['state'];baseline=counts()
            for _ in range(10):
                dom('[data-action-id="motion:toggle"]')
                assert modes()==[modes()[0]]*3 and snapshot()['state']==domain
                assert counts()==baseline,{'before':baseline,'after':counts()}
            inhabitants=browser.js('return {count:s.state.creatures.length,kinds:[...new Set(s.state.creatures.map(c=>c.kind))],wave:s.state.wave,phase:s.state.phase}')
            expected=json.loads(run['finalCheckpoint'])['state']
            assert inhabitants['count']==len(expected['creatures']) and inhabitants['count']>=17
            late_rosters.append({'label':label,'checkpointSourceRevision':pack['revision'],'importedEndingNotReplayed':True,
                'toggles':10,'counts':counts(),**inhabitants})
            dom('[data-action-id="camera:fit"]');capture(f'late-{inhabitants["count"]}-defenders.png')
            record(f'Legal imported {label} ending: {inhabitants["count"]} defenders retain exact domain state and bounded presentation across ten switches; its {inhabitants["wave"]} raids were not replayed')
        key('f')
        if modes()[0]!=override:dom('[data-action-id="motion:toggle"]')
        close()
        key('o');dom('[data-action-id="survival:setup"]');close();dom('[data-mission-id="suspicious-floor-technology"]')
        assert modes()==[override]*3
        record('The explicit viewing choice survives native run reset, legal checkpoint import and mission selection without becoming saved domain state')
        assert browser.js('return window.errors')==[]
        resize(390,844);browser.js('window.motionReloadToken=true;location.reload()')
        smoke.wait_for(lambda:browser.js('return !window.motionReloadToken&&!!window.Phaser'))
        attach();assert modes()==[args.reduced_motion]*3
        dom('[data-mission-id="suspicious-floor-technology"]');key('f');capture('reload-device-default.png')
        assert browser.js('return document.querySelector(".game-build-marker").dataset.buildRevision')==build['revision']
        assert browser.js('return window.errors')==[]
        record('A fresh page restores the actual device motion preference; client revision still matches the tested build')
        (out/'report.json').write_text(json.dumps({'startedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),'build':build,
            'initialReducedMotion':args.reduced_motion,'browser':browser.capabilities,'checks':checks,'layouts':layouts,'captures':captures,'lateRosters':late_rosters,
            'completedNativeRaids':0,'partialNativeRaids':1,'presentationDiagnostic':'An injected camera shake only; no domain injection',
            'deviceEvidence':False,'humanEvidence':False,'method':__doc__},indent=2)+'\n')
    finally:browser.close()


if __name__=='__main__':main()
