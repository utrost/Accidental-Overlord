#!/usr/bin/env python3
"""Character inspection, crowding and texture lifetime proof; injected fixtures, not balance/device evidence."""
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
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result

smoke = module('smoke', 'browser-smoke.py')
visuals = module('visuals', 'capture-visual-proof.py')

CROWD = """
s.entities.clear();s.state.heroes=[];s.state.creatures=[];window.characterCombatEvents=[];
for(const [index,kind] of ['fighter','thief','scout','inspector'].entries()){
 const h={id:'crowd-'+kind,kind,row:2,col:4+index,hp:4,progress:0,objective:{row:10,col:10}};
 s.state.heroes.push(h);s.entities.createHeroPresentation(h);
}
for(const [index,kind] of ['rat','goblin'].entries()){
 const c={id:'crowd-'+kind,kind,row:3,col:5+index,hp:kind==='rat'?8:4,cooldown:0};
 s.state.creatures.push(c);s.entities.createCreaturePresentation(c.id,kind,c.row,c.col);
}
s.state.message='Crowded art fixture: adjacent roles and live HP. Not a player replay.';
s.configureCamera();s.entities.sync();s.updateHud();
s.runtimeClock.accumulator=0;s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER;s.game.step(performance.now(),0);
"""

SNAPSHOT = """return {
 zoom:s.cameras.main.zoom,phase:s.state.phase,resources:structuredClone(s.state.resources),
 heroes:s.state.heroes,creatures:s.state.creatures,
 bodies:[...s.state.heroes,...s.state.creatures].map(e=>{
 const body=s.entities.heroSprites.get(e.id)||s.entities.ratSprites.get(e.id);
 return {id:e.id,kind:e.kind,type:body.type,key:body.texture?.key,frame:[body.displayWidth,body.displayHeight],origin:[body.originX,body.originY],ground:[body.x,body.y],depth:body.depth};}),
 bars:[...s.entities.bars.entries()].map(([key,bar])=>({key,x:bar.x,y:bar.y,depth:bar.depth,visible:bar.visible})),
 labels:[...s.entities.heroLabels.values()].map(label=>({text:label.text,visible:label.visible,x:label.x,y:label.y})),
 effects:s.entities.effects.size,entityObjects:s.entities.objectCount,events:window.characterCombatEvents||[]
}"""

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url', default='http://127.0.0.1:5196/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4447')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    output = Path(args.output); output.mkdir(parents=True, exist_ok=True)
    browser = smoke.Browser(args.webdriver_url, args.browser_binary, touch_input=True)
    captures, inspection, resets = [], [], []
    try:
        browser.call('/window/rect', {'width':1600,'height':1200})
        browser.call('/url', {'url':'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame=browser.element('#app');browser.frame(frame)
        smoke.wait_for(lambda:browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda:browser.js('window.s='+smoke.SCENE+';return !!s?.hud'))
        browser.js("window.characterErrors=[];addEventListener('error',e=>characterErrors.push(e.message));addEventListener('unhandledrejection',e=>characterErrors.push(String(e.reason)))")
        build=browser.js("return fetch('release-manifest.json').then(r=>r.json())")
        assert not build['build']['dirty']
        assert browser.js("return document.querySelector('meta[name=overlord-revision]').content")==build['build']['revision']
        browser.js('window.characterCombatEvents=[];window.originalCharacterEvents=s.applySimulationEvents.bind(s);s.applySimulationEvents=events=>{characterCombatEvents.push(...events);originalCharacterEvents(events)}')

        def paint():
            # Native input also synchronizes elapsed time. Freeze that shared clock
            # explicitly while inspecting injected enemies during preparation.
            browser.js('s.runtimeClock.accumulator=0;s.runtimeClock.lastUpdatedAtMs=Number.MAX_SAFE_INTEGER;s.game.step(performance.now(),0)')

        def capture(name,width,height):
            state=browser.js(SNAPSHOT);browser.frame()
            png=base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET'))
            assert struct.unpack('>II',png[16:24])==(width,height)
            filename=f'{name}-{width}x{height}.png';(output/filename).write_bytes(png);browser.frame(frame)
            captures.append({'file':filename,'viewport':[width,height],'state':state})
            return state

        texture_baseline=None
        for width,height in [(390,844),(1440,900),(320,568),(844,390)]:
            browser.js('s.game.loop.wake()');browser.frame()
            browser.js("const f=document.querySelector('#app');f.style.width=arguments[0]+'px';f.style.height=arguments[1]+'px'",width,height);browser.frame(frame)
            smoke.wait_for(lambda:browser.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',width,height))
            browser.js(visuals.FIXTURE);browser.js(CROWD);paint()
            state=capture('crowded',width,height)
            assert len(state['bodies'])==6 and all(b['type']=='Image' for b in state['bodies']),state
            assert len(state['bars'])==6 and all(b['visible'] for b in state['bars']),state
            assert {b['key'] for b in state['bodies']}=={f'storybook-{kind}-game-v1' for kind in ['fighter','thief','scout','inspector','rat','goblin']}
            for body in state['bodies']:
                bar=next(b for b in state['bars'] if b['key'].endswith(':'+body['id']))
                assert bar['y']<body['ground'][1]-body['frame'][1]*body['origin'][1],(body,bar)
            browser.js("for(const label of s.entities.heroLabels.values())label.setVisible(false);document.querySelector('canvas').style.filter='grayscale(1)'");paint()
            capture('crowded-no-letters-grayscale',width,height)
            browser.js("for(const label of s.entities.heroLabels.values())label.setVisible(true);document.querySelector('canvas').style.filter='';s.setMode('inspect')")
            resources=browser.js('return structuredClone(s.state.resources)')
            for body in state['bodies']:
                point=browser.js("const b=s.entities.heroSprites.get(arguments[0])||s.entities.ratSprites.get(arguments[0]);s.cameras.main.centerOn(b.x,b.y-b.displayHeight*.6);return {x:s.cameras.main.x+s.cameras.main.width/2,y:s.cameras.main.y+s.cameras.main.height/2}",body['id']);paint()
                browser.click(point['x'],point['y']);paint()
                actual=browser.js('return {tile:s.interaction.focusedTile,message:s.state.message,resources:structuredClone(s.state.resources)}')
                entity=next(e for e in state['heroes']+state['creatures'] if e['id']==body['id'])
                assert actual['tile']=={'row':entity['row'],'col':entity['col']},(body,actual)
                assert body['kind'].capitalize() in actual['message'] and ' HP ' in actual['message'],actual
                assert actual['resources']==resources,actual
                browser.call('/actions',{'actions':[{'type':'pointer','id':'character-finger','parameters':{'pointerType':'touch'},'actions':[
                    {'type':'pointerMove','duration':0,'origin':'viewport','x':round(point['x']),'y':round(point['y'])},
                    {'type':'pointerDown','button':0},{'type':'pointerUp','button':0}]}]});paint()
                assert browser.js('return s.interaction.focusedTile')==actual['tile']
                assert browser.js('return s.state.resources')==resources
                inspection.append({'viewport':[width,height],'kind':body['kind'],'nativeClick':True,'emulatedNativeTouch':True,**actual})
            browser.js('s.configureCamera()');paint();inspected=capture('crowded-inspected',width,height)
            assert inspected['heroes']==state['heroes'] and inspected['creatures']==state['creatures']
            # Advance the real combat/event path once, then freeze the rules while
            # presentation effects expire on the ordinary browser clock.
            browser.js("characterCombatEvents=[];s.state.phase='wave-active';s.state.wave=4;s.state.heroesScheduled=4;s.state.heroesSpawnedThisWave=4;s.runtimeClock.wave=4;s.runtimeClock.accumulator=0;s.runtimeClock.heroKinds=[];s.runtimeClock.pendingEvents=[];window.characterTime=performance.now();s.runtimeClock.lastUpdatedAtMs=characterTime;characterTime+=17;s.game.step(characterTime,17)")
            combat=capture('crowded-combat',width,height)
            assert combat['effects']>0 and any(event['type']=='hero-damaged' for event in combat['events']),combat
            assert sum(hero['hp'] for hero in combat['heroes'])<16,combat
            browser.js("s.state.phase='run-won';s.game.loop.wake()");time.sleep(.8);browser.js('s.game.loop.sleep()');paint()
            assert browser.js('return s.entities.effects.size')==0
            # Repeated creation + clearing includes all six image types and bars.
            for _ in range(4):
                browser.js('s.startSelectedMission("known-nuisance")');paint()
                sample=browser.js("return {objects:s.entities.objectCount,tweens:s.tweens.getTweens().length,heroLabels:s.entities.heroLabels.size,textures:Object.keys(s.textures.list).filter(k=>k.startsWith('storybook-')).sort()}")
                assert sample['objects']==sample['tweens']==sample['heroLabels']==0,sample
                assert len(sample['textures'])==7 and all('-game-v1' in key for key in sample['textures']),sample
                if texture_baseline is None:texture_baseline=sample['textures']
                assert sample['textures']==texture_baseline
                resets.append(sample);browser.js(visuals.FIXTURE);browser.js(CROWD);paint()
        errors=browser.js('return characterErrors');assert not errors,errors
        browser.frame();browser.js("const f=document.querySelector('#app');f.style.width='1440px';f.style.height='1080px';f.src=arguments[0]",args.app_url.rstrip('/')+'/art/characters.html');browser.frame(frame)
        smoke.wait_for(lambda:browser.js('return document.querySelectorAll(".card").length===6&&[...document.images].every(i=>i.complete&&i.naturalWidth>0)'))
        reference=browser.js('return {cards:document.querySelectorAll(".card").length,images:document.images.length,horizontalOverflow:document.documentElement.scrollWidth>innerWidth}')
        assert reference=={'cards':6,'images':24,'horizontalOverflow':False},reference
        for grayscale in [False,True]:
            if grayscale:browser.dom_click('#gray')
            browser.frame();name='characters-reference'+('-grayscale' if grayscale else '')+'.png'
            (output/name).write_bytes(base64.b64decode(browser.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));browser.frame(frame)
        # The CSS comparison and all supplied files remain usable in a narrow page.
        browser.frame();browser.js("const f=document.querySelector('#app');f.style.width='390px';f.style.height='844px'");browser.frame(frame)
        assert browser.js('return document.documentElement.scrollWidth<=innerWidth')
        report={'capturedAt':datetime.now(timezone.utc).isoformat(),'appUrl':args.app_url,
          'revision':build['build']['revision'],'artifactId':build['artifactId'],'dirty':False,
          'browser':browser.capabilities['browserName'],'browserVersion':browser.capabilities['browserVersion'],
          'evidenceType':'Injected six-role presentation fixtures; native inspection; real combat/event path; repeated renderer resets',
          'deviceEvidence':False,'humanEvidence':False,'balanceEvidence':False,
          'captures':captures,'nativeInspection':inspection,'resetSamples':resets,'reference':reference,'runtimeErrors':errors}
        (output/'character-proof.json').write_text(json.dumps(report,indent=2)+'\n')
        print(f'Captured {len(captures)} crowd states; {len(inspection)} native inspections and {len(resets)} six-role reset checks passed')
    finally:
        browser.close()

if __name__=='__main__':main()
