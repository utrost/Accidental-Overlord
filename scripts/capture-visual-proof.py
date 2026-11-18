#!/usr/bin/env python3
"""Capture explicitly staged rural-family presentation fixtures, never balance/device evidence."""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
import struct
from pathlib import Path
import time

spec = importlib.util.spec_from_file_location('browser_smoke', Path(__file__).with_name('browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)

FIXTURE = """
s.startSelectedMission('known-nuisance');s.game.loop.sleep();
s.state.resources={loot:999,materials:999,rumor:80};
for(let r=0;r<=5;r++)for(let c=0;c<=10;c++)s.state.tiles[r][c].kind='dug';
s.state.rooms[4][3]='treasury';s.state.rooms[4][4]='treasury';
s.state.rooms[4][6]='lair';s.state.rooms[4][7]='lair';
s.state.traps[4][6]={kind:'spike-trap',usesRemaining:1};
s.state.traps[4][7]={kind:'spike-trap',usesRemaining:0};
s.state.guardZones[4][6]={row:4,col:6,radius:3,capacity:1};
s.state.traps[3][9]={kind:'spike-trap',usesRemaining:1};
s.state.traps[5][9]={kind:'spike-trap',usesRemaining:0};
s.state.doors[1][9]={row:1,col:9,state:'closed'};
s.state.doors[2][9]={row:2,col:9,state:'open'};
s.state.guardZones[5][6]={row:5,col:6,radius:3,capacity:1};
for(const [index,kind] of ['fighter','thief','scout','inspector'].entries()){
  const hero={id:'visual-'+kind,kind,row:0,col:2+index*2,hp:5+index,progress:0,objective:{row:10,col:10}};
  s.state.heroes.push(hero);s.entities.createHeroPresentation(hero);
}
for(const [kind,row,col,home] of [['rat',2,4,undefined],['goblin',4,7,s.state.guardZones[5][6]]]){
  const creature={id:'visual-'+kind,kind,row,col,hp:kind==='rat'?6:3,cooldown:0,home};
  s.state.creatures.push(creature);s.entities.createCreaturePresentation(creature.id,kind,row,col);
}
s.state.message='Visual fixture: roles, rooms, beds, Doors and trap states. Not a player replay.';
s.configureCamera();s.redrawTiles();s.entities.sync();s.updateHud();
// Preserve body positions and avoid advancing any combat while painting the fixture.
s.runtimeClock.lastUpdatedAtMs=performance.now();s.game.step(s.runtimeClock.lastUpdatedAtMs,0);
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5190/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary')
    parser.add_argument('--all-layouts', action='store_true', help='Also capture all seven untouched selectable starting maps through native selector actions')
    parser.add_argument('--output', default='.tmp/visual-proof')
    args = parser.parse_args()
    output = Path(args.output); output.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary)
    captures = []
    try:
        browser.call('/window/rect', {'width':1600, 'height':1200})
        browser.call('/url', {'url':'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app'); browser.frame(frame)
        smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda: browser.js('window.s='+smoke.SCENE+';return !!s?.hud'))
        for width, height in [(390,844),(1440,900),(844,390),(320,568)]:
            browser.js('s.game.loop.wake()')
            browser.frame(); browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'", width,height); browser.frame(frame)
            smoke.wait_for(lambda: browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',width,height))
            browser.js(FIXTURE)
            for grayscale, labels in [(False,True),(True,True),(False,False),(True,False)]:
                browser.js("document.querySelector('canvas').style.filter=arguments[0]?'grayscale(1)':''",grayscale)
                browser.js('for(const label of s.entities.heroLabels.values())label.setVisible(arguments[0]);s.runtimeClock.accumulator=0;s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER;s.game.step(performance.now(),0)',labels)
                time.sleep(.05)
                browser.frame()
                name=f"family-{width}x{height}{'-no-letters' if not labels else ''}{'-grayscale' if grayscale else ''}.png"
                png=base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET'))
                assert struct.unpack('>II',png[16:24])==(width,height)
                (output/name).write_bytes(png)
                browser.frame(frame)
                captures.append({'file':name,'viewport':[width,height],'grayscale':grayscale,'roleLabelsVisible':labels,'zoom':browser.js('return s.cameras.main.zoom')})
            browser.js("document.querySelector('canvas').style.filter='';s.startSelectedMission('known-nuisance');s.runtimeClock.lastUpdatedAtMs=performance.now();s.game.step(s.runtimeClock.lastUpdatedAtMs,0)")
            browser.frame();name=f'starting-layout-{width}x{height}.png'
            png=base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET'))
            assert struct.unpack('>II',png[16:24])==(width,height)
            (output/name).write_bytes(png);browser.frame(frame)
            captures.append({'file':name,'viewport':[width,height],'fixture':False,'zoom':browser.js('return s.cameras.main.zoom')})
        layouts=[]
        if args.all_layouts:
            browser.js('s.game.loop.wake()');browser.frame()
            browser.js("const f=document.querySelector('#app');f.style.width='390px';f.style.height='844px'");browser.frame(frame)
            smoke.wait_for(lambda:browser.js('return s.scale.width===390&&s.scale.height===844'))
            browser.js('window.previousLayoutState=s.state;s.scene.restart()')
            smoke.wait_for(lambda:browser.js("return s.state!==previousLayoutState&&!!document.querySelector('[data-mission-id]')"))
            mission_ids=browser.js("return [...document.querySelectorAll('[data-mission-id]')].map(b=>b.dataset.missionId)")
            assert len(mission_ids)==7
            for index,mission_id in enumerate(mission_ids):
                if index:
                    browser.js('window.previousLayoutState=s.state;s.scene.restart()')
                    smoke.wait_for(lambda:browser.js("return s.state!==previousLayoutState&&!!document.querySelector('[data-mission-id]')"))
                browser.dom_click('[data-mission-id="'+mission_id+'"]')
                smoke.wait_for(lambda:browser.js('return s.state.missionId===arguments[0]&&!s.interaction.titleOverlayVisible',mission_id))
                time.sleep(.05)
                layout=browser.js('return {missionId:s.state.missionId,wave:s.state.wave,phase:s.state.phase,resources:s.state.resources,heartHp:s.state.heartHp,heroes:s.state.heroes.length,creatures:s.state.creatures.length,floor:s.state.tiles.flat().filter(t=>t.kind!=="rock").map(t=>({row:t.row,col:t.col,kind:t.kind}))}')
                assert layout['wave']==0 and layout['phase']=='preparing' and layout['heroes']==layout['creatures']==0
                layouts.append(layout)
                browser.frame();name=f'layout-{mission_id}-390x844.png'
                png=base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET'))
                assert struct.unpack('>II',png[16:24])==(390,844)
                (output/name).write_bytes(png);browser.frame(frame)
                captures.append({'file':name,'viewport':[390,844],'fixture':False,'missionId':mission_id,'zoom':browser.js('return s.cameras.main.zoom')})
            assert len({json.dumps(layout['floor']) for layout in layouts})==7
        report={'capturedAt':datetime.now(timezone.utc).isoformat(),'appUrl':args.app_url,'revision':browser.js("return document.querySelector('meta[name=overlord-revision]')?.content"),'browser':browser.capabilities['browserName'],'browserVersion':browser.capabilities['browserVersion'],'evidenceType':'automated staged presentation fixtures and untouched starting layouts','deviceEvidence':False,'captures':captures,'nativeSelectedStartingLayouts':layouts}
        (output/'visual-proof.json').write_text(json.dumps(report,indent=2)+'\n')
        print(f'Captured {len(captures)} views in {output}')
    finally:
        browser.close()


if __name__ == '__main__':
    main()
