#!/usr/bin/env python3
"""Camera, preparation, connected-room and timed motion proof. Injected fixtures are not balance/device evidence."""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import struct
import time

def module(name,filename):
    spec=importlib.util.spec_from_file_location(name,Path(__file__).with_name(filename))
    result=importlib.util.module_from_spec(spec);spec.loader.exec_module(result);return result

smoke=module('smoke','browser-smoke.py')
visuals=module('visuals','capture-visual-proof.py')
feedback=module('feedback','capture-feedback-proof.py')
characters=module('characters','capture-character-family.py')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url',default='http://127.0.0.1:5196/overlord/')
    parser.add_argument('--webdriver-url',default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--reduced-motion',action='store_true')
    parser.add_argument('--output',required=True)
    args=parser.parse_args();output=Path(args.output);output.mkdir(parents=True,exist_ok=True)
    browser=smoke.Browser(args.webdriver_url,args.browser_binary,args.reduced_motion,True)
    captures,starts,motion,rooms=[],[],[],[]
    try:
        browser.call('/window/rect',{'width':1600,'height':1200});browser.call('/url',{'url':'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",args.app_url)
        frame=browser.element('#app');browser.frame(frame)
        smoke.wait_for(lambda:browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda:browser.js('window.s='+smoke.SCENE+';return !!s?.worldTools'))
        build=browser.js("return fetch('release-manifest.json').then(r=>r.json())")
        assert not build['build']['dirty']
        browser.js("window.playabilityErrors=[];addEventListener('error',e=>playabilityErrors.push(e.message));addEventListener('unhandledrejection',e=>playabilityErrors.push(String(e.reason)))")

        def paint(milliseconds=0):
            browser.js('s.runtimeClock.accumulator=0;s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER;window.captureTime=Math.max(window.captureTime||0,performance.now())+arguments[0];s.game.step(captureTime,arguments[0])',milliseconds)

        def resize(width,height):
            browser.js('s.game.loop.wake()');browser.frame()
            browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'",width,height);browser.frame(frame)
            smoke.wait_for(lambda:browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',width,height));browser.js('s.game.loop.sleep()');paint()

        def capture(name,width,height):
            browser.frame();png=base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET'))
            assert struct.unpack('>II',png[16:24])==(width,height)
            filename=f'{name}-{width}x{height}.png';(output/filename).write_bytes(png);browser.frame(frame)
            captures.append(filename)

        def world_button(name):
            paint();point=browser.js('const r=s.worldTools[arguments[0]].getBounds();return {x:r.centerX,y:r.centerY}',name)
            browser.click(point['x'],point['y']);paint()

        def action(id):
            browser.dom_click('[data-action-id="'+id+'"]');paint()

        mission_ids=browser.js('s.showTitleOverlay("start");return [...document.querySelectorAll("[data-mission-id]")].map(b=>b.dataset.missionId)')
        for width,height in [(320,568),(390,844),(844,390),(1440,900)]:
            resize(width,height)
            for mission_id in mission_ids:
                browser.js('s.showTitleOverlay("start")');browser.dom_click('[data-mission-id="'+mission_id+'"]');paint()
                sample=browser.js("const bounds=b=>{const r=b.getBounds();return {x:r.x,y:r.y,width:r.width,height:r.height,left:r.left,right:r.right}};return {missionId:s.state.missionId,zoom:s.cameras.main.zoom,map:{x:s.cameras.main.x,y:s.cameras.main.y,width:s.cameras.main.width,height:s.cameras.main.height},plan:bounds(s.worldTools.plan),view:bounds(s.worldTools.view),viewLabel:s.worldTools.view.text,toolsVisible:s.worldTools.plan.visible&&s.worldTools.view.visible,resources:structuredClone(s.state.resources)}")
                assert sample['zoom']>=1.1 and sample['toolsVisible'],sample
                assert sample['plan']['height']>=44 and sample['view']['height']>=44
                assert sample['plan']['right']<sample['view']['left'],sample
                starts.append({'viewport':[width,height],**sample})
                if width==390 or mission_id=='known-nuisance':capture('start-'+mission_id,width,height)
                if width==390 and mission_id=='known-nuisance':
                    browser.js("document.querySelector('canvas').style.filter='grayscale(1)'");capture('start-known-nuisance-grayscale',width,height);browser.js("document.querySelector('canvas').style.filter=''")
                world_button('view');action('camera:box')
                assert browser.js('return s.interaction.cameraMode')=='manual'
                center=browser.js('const c=s.cameras.main;return c.getWorldPoint(c.x+c.width/2,c.y+c.height/2)')
                box=browser.js('const p=s.tileToScreen(10,10);return {x:p.x,y:p.y-20}')
                assert abs(center['x']-box['x'])<.01 and abs(center['y']-box['y'])<.01,(center,box)
                # INFO > VIEW is reachable even when a post-wave panel fills the map.
                browser.key('f');paint();action('camera:fit')
                assert browser.js('return s.interaction.cameraMode')=='overview'
                assert browser.js('return s.state.resources')==sample['resources']
            # Native planning action uses exact next-wave targets and does not spend.
            browser.js("s.startSelectedMission('known-nuisance')");paint();world_button('plan')
            body=browser.js('return document.querySelector(".game-modal-body").textContent')
            assert 'route tiles' in body and 'Maintenance:' in body and 'Budget:' in body and 'supply cart' in body
            capture('planning-board',width,height);action('show-routes')
            assert browser.js("return s.interaction.mode==='inspect'&&s.dungeon.routeLabels.length>0")
            capture('planning-routes',width,height)

        resize(390,844);browser.js(visuals.FIXTURE);browser.js(characters.CROWD);paint()
        browser.js("s.state.phase='wave-active';s.state.wave=4;s.state.heroesScheduled=4;s.state.heroesSpawnedThisWave=4;s.runtimeClock.wave=4;s.runtimeClock.accumulator=0;s.runtimeClock.heroKinds=[];s.runtimeClock.pendingEvents=[];window.fightTime=performance.now();s.runtimeClock.lastUpdatedAtMs=fightTime;s.game.step(fightTime+17,17);s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER")
        world_button('view');action('camera:follow')
        assert browser.js('return s.interaction.cameraMode')==('manual' if args.reduced_motion else 'follow')
        for _ in range(15):paint(16)
        capture('developed-focus',390,844)
        browser.js("document.querySelector('canvas').style.filter='grayscale(1)'");capture('developed-focus-grayscale',390,844);browser.js("document.querySelector('canvas').style.filter=''")
        # A deliberate native pan stops follow and remains stable afterward.
        browser.key('p');paint()
        assert browser.js('return s.interaction.cameraMode')=='manual'
        point=browser.js('const c=s.cameras.main;return {x:Math.round(c.x+c.width/2),y:Math.round(c.y+c.height/2)}')
        browser.call('/actions',{'actions':[{'type':'pointer','id':'mouse','parameters':{'pointerType':'mouse'},'actions':[
            {'type':'pointerMove','duration':0,'origin':'viewport',**point},{'type':'pointerDown','button':0},
            {'type':'pointerMove','duration':150,'origin':'viewport','x':point['x']+30,'y':point['y']+18},{'type':'pointerUp','button':0}]}]});paint()
        manual=browser.js('return {x:s.cameras.main.scrollX,y:s.cameras.main.scrollY,zoom:s.cameras.main.zoom}')
        for _ in range(10):paint(16)
        assert browser.js('return {x:s.cameras.main.scrollX,y:s.cameras.main.scrollY,zoom:s.cameras.main.zoom}')==manual
        assert browser.js('return s.interaction.cameraMode')=='manual'
        center=browser.js('const c=s.cameras.main;return c.getWorldPoint(c.x+c.width/2,c.y+c.height/2)')
        resize(844,390)
        rotated=browser.js('const c=s.cameras.main;return c.getWorldPoint(c.x+c.width/2,c.y+c.height/2)')
        assert abs(center['x']-rotated['x'])<.01 and abs(center['y']-rotated['y'])<.01

        for width,height in [(390,844),(1440,900)]:
            resize(width,height)
            # Strip, single, L, and joined footprints, shared overlays and actual occupied beds.
            browser.js(visuals.FIXTURE)
            browser.js("for(const [r,c] of [[1,1],[1,2],[2,1],[1,4]])s.state.rooms[r][c]='treasury';for(const [r,c] of [[2,6],[2,7],[3,7]])s.state.rooms[r][c]='lair';s.redrawTiles();s.fitCamera()");paint()
            before=browser.js('return {objects:s.dungeon.tileSprites.length,beds:s.dungeon.beds.size,resources:structuredClone(s.state.resources),roomTiles:s.state.rooms.flat().filter(Boolean).length}')
            capture('room-compositions',width,height)
            browser.js("document.querySelector('canvas').style.filter='grayscale(1)'");capture('room-compositions-grayscale',width,height);browser.js("document.querySelector('canvas').style.filter=''")
            browser.js("s.state.rooms[1][3]='treasury';s.redrawTiles()");paint();capture('room-joined',width,height)
            stable=[]
            for _ in range(8):
                browser.js('s.redrawTiles();s.dungeon.syncBeds()');paint();stable.append(browser.js('return s.dungeon.tileSprites.length'))
            assert len(set(stable))==1,stable
            assert browser.js('return s.state.resources')==before['resources']
            rooms.append({'viewport':[width,height],'before':before,'joinedObjectCounts':stable})

        resize(390,844)
        for name in ['brace','combat','death','theft','disarm','citation','return-home']:
            browser.js(feedback.SETUP,'combat' if name=='brace' else name)
            if name=='brace':browser.js('s.state.heroes[0].progress=.7;s.state.creatures[0].cooldown=.1')
            if name=='return-home':browser.js('s.state.creatures[0].cooldown=0')
            browser.js('window.captureTime=performance.now()+17;s.runtimeClock.lastUpdatedAtMs=captureTime-17;s.runtimeClock.accumulator=0;s.game.step(captureTime,17)')
            browser.js('s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER;window.motionStarted=performance.now();s.game.loop.wake()')
            frozen=browser.js('return JSON.stringify(s.toSimulationState())')
            samples=[]
            for elapsed in [0,80,160,320,700]:
                actual=browser.js('return performance.now()-motionStarted')
                if actual<elapsed:time.sleep((elapsed-actual)/1000)
                sample=browser.js("return {effects:s.entities.effects.size,motionBodies:s.entities.motion.count,actors:[...s.state.heroes,...s.state.creatures].map(e=>{const b=s.entities.heroSprites.get(e.id)||s.entities.ratSprites.get(e.id);return {id:e.id,kind:e.kind,hp:e.hp,angle:b.angle,originY:b.originY,pose:b.getData('motion'),x:b.x,y:b.y}})}")
                sample['elapsedMs']=browser.js('return performance.now()-motionStarted');samples.append(sample)
                assert browser.js('return JSON.stringify(s.toSimulationState())')==frozen
                if args.reduced_motion:assert all(abs(actor['angle'])<.001 for actor in sample['actors'])
                if not args.reduced_motion or elapsed in [0,160,700]:capture('motion-'+name+'-'+str(elapsed),390,844)
            assert samples[-1]['effects']==0,(name,samples)
            assert all(sample['effects']<=12 for sample in samples)
            if not args.reduced_motion and name not in ['death']:
                assert any(abs(actor['angle'])>.01 or actor['pose']=='moving' for sample in samples for actor in sample['actors']),(name,samples)
            motion.append({'fixture':name,'clock':'one real rules tick, then rules frozen while presentation advances','samples':samples})
            browser.js('s.game.loop.sleep()')
        resets=[]
        for _ in range(8):
            browser.js('s.startSelectedMission("known-nuisance")');paint()
            resets.append(browser.js('return {objects:s.entities.objectCount,motion:s.entities.motion.count,tweens:s.tweens.getTweens().length,routeLabels:s.dungeon.routeLabels.length,tools:s.children.list.filter(child=>child===s.worldTools.plan||child===s.worldTools.view).length}'))
        assert all(sample=={'objects':0,'motion':0,'tweens':0,'routeLabels':0,'tools':2} for sample in resets),resets
        errors=browser.js('return playabilityErrors');assert not errors,errors
        report={'capturedAt':datetime.now(timezone.utc).isoformat(),'revision':build['build']['revision'],'artifactId':build['artifactId'],'dirty':False,'browser':browser.capabilities['browserName'],'browserVersion':browser.capabilities['browserVersion'],'reducedMotion':args.reduced_motion,'deviceEvidence':False,'humanEvidence':False,'evidenceType':'Native mission/camera/planning input and explicit room/combat presentation fixtures','starts':starts,'rooms':rooms,'motion':motion,'resets':resets,'runtimeErrors':errors,'captures':captures}
        (output/'playability-proof.json').write_text(json.dumps(report,indent=2)+'\n')
        print(f'{len(starts)} native mission/viewport starts, camera/planning/room checks, {len(motion)} timed motion sequences, and reset checks passed')
    finally:browser.close()

if __name__=='__main__':main()
