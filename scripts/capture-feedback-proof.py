#!/usr/bin/env python3
"""Capture real simulation events from explicit injected presentation fixtures.

These snapshots establish presentation behavior, never balance, phone, or player evidence.
Run geckodriver separately. The game revision comes from the served artifact.
"""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import struct
import time

spec = importlib.util.spec_from_file_location('browser_smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

SETUP = """
s.startSelectedMission('known-nuisance');s.game.loop.sleep();s.audioSettings.enabled=false;
for(let r=0;r<4;r++)for(let c=0;c<7;c++)s.state.tiles[r][c].kind='dug';
s.state.wave=4;s.state.phase='wave-active';s.state.heroesScheduled=1;s.state.heroesSpawnedThisWave=1;
s.state.resources={loot:30,materials:20,rumor:50};
s.runtimeClock.wave=4;s.runtimeClock.heroKinds=[];s.runtimeClock.pendingEvents=[];
window.proofEvents=[];window.proofTime=performance.now();s.runtimeClock.lastUpdatedAtMs=proofTime;
if(!s.originalProofEvents){s.originalProofEvents=s.applySimulationEvents.bind(s);s.applySimulationEvents=events=>{proofEvents.push(...events);s.originalProofEvents(events)}}
const name=arguments[0];
if(['theft','disarm','citation'].includes(name)){
 const kind={theft:'thief',disarm:'scout',citation:'inspector'}[name];
 if(name==='theft')s.state.rooms[0][3]='treasury';
 if(name==='disarm')s.state.traps[0][3]={kind:'spike-trap',usesRemaining:1};
 if(name==='citation')s.state.guardZones[0][3]={row:0,col:3,radius:2,capacity:1};
 const hero={id:'proof-'+kind,kind,row:0,col:3,hp:kind==='inspector'?9:8,progress:0,objective:{row:0,col:3}};
 s.state.heroes.push(hero);s.entities.createHeroPresentation(hero);
}else if(['combat','death'].includes(name)){
 const hero={id:'proof-fighter',kind:'fighter',row:0,col:3,hp:name==='death'?3:10,progress:.8,objective:{row:10,col:10}};
 const rat={id:'proof-rat',kind:'rat',row:0,col:4,hp:8,cooldown:0};
 s.state.heroes.push(hero);s.entities.createHeroPresentation(hero);
 s.state.creatures.push(rat);s.entities.createCreaturePresentation(rat.id,rat.kind,rat.row,rat.col);
}else{
 s.state.phase='preparing';s.state.heroesScheduled=0;s.state.heroesSpawnedThisWave=0;
 s.state.rooms[0][5]='lair';const home={row:0,col:5,radius:1,capacity:1};s.state.guardZones[0][5]=home;
 const goblin={id:'proof-goblin',kind:'goblin',row:0,col:3,hp:4,cooldown:1,home};
 s.state.creatures.push(goblin);s.entities.createCreaturePresentation(goblin.id,goblin.kind,goblin.row,goblin.col);
}
s.interaction.mode='inspect';s.interaction.focusedTile={row:0,col:3};s.configureCamera();s.redrawTiles();
s.entities.sync(s.interaction.focusedTile);s.dungeon.syncBeds();s.updateHud();
"""

SNAPSHOT = """return {
 phase:s.state.phase,loot:s.state.resources.loot,rumor:s.state.resources.rumor,
 heroes:s.state.heroes,creatures:s.state.creatures,events:proofEvents,
 labels:[...s.entities.heroLabels.values()].map(label=>label.text),
 activity:[...s.entities.activityLabels.values()].filter(label=>label.visible).map(label=>label.text),
 bars:s.entities.bars.size,effects:s.entities.effects.size,inspection:s.state.message,
 trap:s.state.traps[0][3],beds:[...s.dungeon.beds.values()].map(bed=>({occupied:bed.occupied}))
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5194/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary')
    parser.add_argument('--reduced-motion', action='store_true')
    parser.add_argument('--output', default='.tmp/feedback-proof')
    args = parser.parse_args()
    output = Path(args.output); output.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary, args.reduced_motion)
    captures = []
    try:
        browser.call('/window/rect', {'width':1600,'height':1200})
        browser.call('/url', {'url':'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app'); browser.frame(frame)
        smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda: browser.js('window.s='+smoke.SCENE+';return !!s?.hud'))
        browser.js("window.proofErrors=[];addEventListener('error',e=>proofErrors.push(e.message));addEventListener('unhandledrejection',e=>proofErrors.push(String(e.reason)))")
        build = browser.js("return fetch('release-manifest.json').then(r=>r.json())")
        revision = browser.js("return document.querySelector('meta[name=overlord-revision]').content")
        assert revision == build['build']['revision'] and not build['build']['dirty']

        def step(milliseconds):
            browser.js('proofTime+=arguments[0];s.game.step(proofTime,arguments[0])', milliseconds)

        def capture(name, width, height):
            snapshot = browser.js(SNAPSHOT)
            browser.frame()
            png = base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET'))
            assert struct.unpack('>II',png[16:24]) == (width,height)
            filename=f'{name}-{width}x{height}.png';(output/filename).write_bytes(png)
            browser.frame(frame)
            captures.append({'file':filename,'viewport':[width,height],'snapshot':snapshot})
            return snapshot

        for width,height in [(390,844),(1440,900)]:
            browser.js('s.game.loop.wake()');browser.frame()
            browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'",width,height)
            browser.frame(frame)
            smoke.wait_for(lambda:browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',width,height))
            for name,event in [('theft','loot-stolen'),('disarm','trap-disarmed'),('citation','evidence-inspected'),('combat','hero-damaged'),('death','hero-defeated'),('return-home',None)]:
                browser.js(SETUP,name);step(17)
                snapshot=capture(name,width,height)
                if event:
                    assert any(e['type']==event for e in snapshot['events']),snapshot
                if name in ['theft','disarm','citation']:
                    assert snapshot['heroes'][0]['escaping'] and '↩' in snapshot['labels'][0],snapshot
                    assert 'Escaping' in snapshot['inspection'],snapshot
                if name=='theft':assert snapshot['loot']==27 and snapshot['heroes'][0]['stolenLoot']==3
                if name=='disarm':assert snapshot['trap']['usesRemaining']==0
                if name=='citation':assert snapshot['rumor']==51
                if name=='combat':assert snapshot['bars']==2 and snapshot['heroes'][0]['hp']==7 and snapshot['creatures'][0]['hp']==7
                if name=='death':assert not snapshot['heroes'] and snapshot['effects']>0
                if name=='return-home':
                    assert snapshot['activity']==['HOME'] and not snapshot['beds'][0]['occupied'],snapshot
                    # Allow the original real-time tween clock to settle after simulation ticks.
                    for _ in range(200):step(17)
                    browser.js('s.game.loop.wake()');time.sleep(.4);browser.js('s.game.loop.sleep()');step(0)
                    returned=capture('home-occupied',width,height)
                    assert returned['creatures'][0]['col']==5 and returned['beds'][0]['occupied'] and returned['activity']==[],returned
                else:
                    # Freeze rules while the real presentation clock expires transient effects.
                    browser.js("s.state.phase='run-won';s.game.loop.wake()")
                    time.sleep(.9);browser.js('s.game.loop.sleep()');step(0)
                    assert browser.js('return s.entities.effects.size')==0
        # Scene restart also recreates presentation/input, unlike a selected-mission reset.
        # Compare a stable selector baseline to catch leaked global handlers/cameras/objects.
        restarts=[]
        for _ in range(13):
            browser.js('s.game.loop.wake();window.beforeProofRestart=s.state;s.scene.restart()')
            smoke.wait_for(lambda:browser.js("return s.state!==beforeProofRestart&&s.state.wave===0&&s.interaction.titleOverlayVisible&&!!document.querySelector('.game-modal')"))
            restarts.append(browser.js("""return {
              children:s.children.length,cameras:s.cameras.cameras.length,pointers:s.input.manager.pointers.length,
              down:s.input.listenerCount('pointerdown'),move:s.input.listenerCount('pointermove'),
              up:s.input.listenerCount('pointerup'),outside:s.input.listenerCount('pointerupoutside'),
              visible:s.game.events.listenerCount('visible'),resume:s.game.events.listenerCount('resume'),
              blur:s.game.events.listenerCount('blur'),resize:s.scale.listenerCount('resize'),
              entityObjects:s.entities.objectCount,tweens:s.tweens.getTweens().length,
              modals:document.querySelectorAll('.game-modal').length
            }"""))
        assert all(sample==restarts[0] for sample in restarts),restarts
        assert restarts[0]['cameras']==2 and restarts[0]['pointers']==3 and restarts[0]['modals']==1,restarts[0]
        assert restarts[0]['entityObjects']==0 and restarts[0]['tweens']==0,restarts[0]
        errors=browser.js('return proofErrors');assert not errors,errors
        (output/'feedback-proof.json').write_text(json.dumps({
            'capturedAt':datetime.now(timezone.utc).isoformat(),'appUrl':args.app_url,
            'revision':revision,'artifactId':build['artifactId'],'dirty':False,
            'evidenceType':'injected presentation fixtures advanced through the real simulation/event path',
            'deviceEvidence':False,'humanEvidence':False,'balanceEvidence':False,
            'reducedMotion':args.reduced_motion,'browser':browser.capabilities['browserName'],
            'browserVersion':browser.capabilities['browserVersion'],'captures':captures,
            'restartBaseline':restarts[0],'subsequentRestarts':restarts[1:],'runtimeErrors':errors,
        },indent=2)+'\n')
        print(f'Captured {len(captures)} feedback states; event, HP, escape, bed and effect-lifetime assertions passed')
    finally:
        browser.close()


if __name__=='__main__':
    main()
