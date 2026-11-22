#!/usr/bin/env python3
"""Native Firefox proof for eight cellar improvements.

Uses native menus, paid commands and compatible checkpoints from retained legal
recipes. Only renderer time/camera are controlled. Optional role-layout fixtures
are identified separately. Exact viewports/TouchEvents are browser emulation;
this is not physical-phone, fresh-player or enjoyment evidence.
"""
import argparse
import base64
from datetime import datetime, timezone
import gzip
import importlib.util
import json
from pathlib import Path

spec=importlib.util.spec_from_file_location('smoke',Path(__file__).with_name('browser-smoke.py'))
smoke=importlib.util.module_from_spec(spec);spec.loader.exec_module(smoke)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app-url',required=True)
    parser.add_argument('--webdriver-url',default='http://127.0.0.1:4451')
    parser.add_argument('--browser-binary',default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--reduced-motion',action='store_true')
    parser.add_argument('--allow-development',action='store_true',help='Dirty discovery only, never retained clean-build proof')
    parser.add_argument('--output',required=True)
    parser.add_argument('--checkpoint-pack',default='docs/playtest-notes/2026-11-22-next-eight/pure/contracts.json.gz')
    args=parser.parse_args();out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
    b=smoke.Browser(args.webdriver_url,args.browser_binary,args.reduced_motion,True)
    started=datetime.now(timezone.utc).isoformat();checks=[];captures=[];layouts=[];imports=[]
    def record(message): checks.append(message);print('PASS:',message,flush=True)
    try:
        b.call('/window/rect',{'width':1600,'height':1200});b.call('/url',{'url':'about:blank'})
        b.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)",args.app_url)
        frame=b.element('#app');b.frame(frame)
        smoke.wait_for(lambda:b.js('return !!window.Phaser'))
        smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!s?.worldTools'))
        build=b.js("return {revision:document.querySelector('.game-build-marker').dataset.buildRevision,dirty:true}") if args.allow_development else b.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())")
        if not args.allow_development:
            assert build['dirty'] is False
            assert b.js('return document.querySelector(".game-build-marker").dataset.buildRevision')==build['revision']
        b.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")
        def step(ms=0):b.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0)+arguments[0];s.game.step(window.auditTime,arguments[0])',ms)
        def exists(selector):return b.js('return !!document.querySelector(arguments[0])',selector)
        def dom(selector):b.dom_click(selector);step()
        def key(value):b.key(value);step()
        def close():dom('.game-modal button')
        def resize(w,h):
            b.js('s.game.loop.wake()');b.frame();b.js('const f=document.querySelector("#app");f.style.width=arguments[0]+"px";f.style.height=arguments[1]+"px"',w,h);b.frame(frame)
            smoke.wait_for(lambda:b.js('return s.scale.width===arguments[0]&&s.scale.height===arguments[1]',w,h))
            b.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()');step()
        def capture(name,description):
            smoke.wait_for(lambda:b.js('return [...document.querySelectorAll("img")].filter(i=>i.getBoundingClientRect().width>0).every(i=>i.complete&&i.naturalWidth>0)'))
            step();state=b.js('return {viewport:[innerWidth,innerHeight],missionId:s.state.missionId,phase:s.state.phase,wave:s.state.wave,paused:s.interaction.playback.paused,speed:s.interaction.playback.battleSpeed,delivery:s.state.delivery??null,preview:s.interaction.upgradePreviewId??null}')
            b.frame();(out/name).write_bytes(base64.b64decode(b.call('/element/'+frame[smoke.ELEMENT]+'/screenshot',method='GET')));b.frame(frame)
            captures.append({'path':name,'description':description,**state})
        def domain():return b.js('return JSON.stringify({...s.state,message:undefined})')
        def frozen():return b.js('return {domain:JSON.stringify(s.state),ticks:s.runtimeClock.elapsedTicks,actors:[...s.entities.heroSprites.sprites.values(),...s.entities.ratSprites.sprites.values()].map(x=>[x.x,x.y,x.angle,x.scaleX,x.scaleY])}')
        def geometry():
            result=b.js("const c=document.querySelector('.game-modal'),bar=c.querySelector('.game-modal-toolbar');return {card:c.getBoundingClientRect().toJSON(),toolbar:bar?.getBoundingClientRect().toJSON(),buttons:[...c.querySelectorAll('button')].map(x=>({text:x.textContent,rect:x.getBoundingClientRect().toJSON()})),overflow:c.scrollWidth>c.clientWidth+1}")
            assert not result['overflow'],result
            assert all(x['rect']['height']>=44 for x in result['buttons']),result
            r=result['card'];assert r['x']>=0 and r['right']<=b.js('return innerWidth') and r['bottom']<=b.js('return innerHeight'),result
            return result
        def select(mission):
            if exists('.game-modal'):close()
            key('o');dom('[data-action-id="survival:setup"]');close();dom('[data-mission-id="'+mission+'"]')
        dom('[data-mission-id="special-delivery"]')
        for w,h in [(320,568),(390,844),(844,390),(1440,900),(700,720)]:
            resize(w,h)
            strip=b.js("const x=document.querySelector('.game-party-strip'),r=x.getBoundingClientRect();return {rect:r.toJSON(),label:x.ariaLabel,children:[...x.children].map(c=>c.getBoundingClientRect().toJSON()),buttons:s.touchButtons.filter(t=>t.visible).map(t=>({x:t.x,y:t.y,right:t.x+t.width,bottom:t.y+t.height}))}")
            r=strip['rect'];assert r['height']==44 and r['x']>=0 and r['right']<=w and r['bottom']<=h,strip
            assert '2 Fighter' in strip['label'] and 'Delivery crate' in strip['label'],strip
            assert all(c['x']>=r['x'] and c['right']<=r['right'] for c in strip['children']),strip
            assert all(r['right']<=c['x'] or r['x']>=c['right'] or r['bottom']<=c['y'] or r['y']>=c['bottom'] for c in strip['buttons']),strip
            # DOM-only width stress: five role slots and a pending count. No
            # actors/party are injected and the synthetic bar is not retained.
            stress=b.js("const bar=document.querySelector('.game-party-strip'),original=[...bar.childNodes],phase=bar.firstElementChild.cloneNode(true),chip=bar.querySelector('.game-party-chip');const items=[phase];for(let i=0;i<5;i++){const x=chip.cloneNode(true);x.querySelector('strong').textContent='×5';items.push(x)}const pending=document.createElement('span');pending.className='game-party-pending';pending.textContent='+5 due';items.push(pending);bar.replaceChildren(...items);const r=bar.getBoundingClientRect(),result={fits:items.every(x=>{const c=x.getBoundingClientRect();return c.left>=r.left&&c.right<=r.right}),width:r.width};bar.replaceChildren(...original);return result")
            assert stress['fits'],stress
            capture(f'delivery-{w}x{h}.png','Fresh authored incident, required delivery and wet floor, no setup or injected state')
            before=domain();dom('.game-party-strip');g=geometry()
            text=b.js('return document.querySelector(".game-modal-body").textContent');assert 'Both must survive' in text and 'halves' in text and '2 × Fighter' in text,text
            assert not exists('[data-action-id="inspection:resume"]')
            assert domain()==before;close();key('o');geometry()
            priorities=b.js('return [...document.querySelectorAll(".game-preparation-priorities button")].map(x=>x.dataset.actionId)')
            assert 1<=len(priorities)<=4 and priorities[-1]=='preparation:wave',priorities
            capture(f'priorities-{w}x{h}.png','Actual party and next-wave actions at the top of PLAN; cosmetic classification is derived')
            dom('.game-preparation-priorities [data-action-id="party:open"]');close();key('o')
            dom('.game-preparation-priorities [data-action-id="preparation:wave"]')
            assert b.js('return s.state.phase==="preparing"&&s.interaction.waveStartConfirmationPending')
            key('i');layouts.append({'viewport':[w,h],'party':strip,'priorities':priorities,'card':g})
        record('Five viewport sizes: native party details and concise prep actions consume input, fit, preserve stores, and retain explicit wave confirmation')
        resize(390,844)
        # The front-post recipe uses only paid native keyboard/canvas actions.
        for mode,row,col in [('l',0,3),('l',0,4),('s',0,1),('s',0,6),('r',0,4),('r',1,4),('r',0,5)]:
            key(mode)
            b.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.centerOn(p.x,p.y)',row,col);step()
            point=b.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
            b.click(point['x'],point['y']);step(3000)
        assert b.js('return s.state.creatures.length===3&&s.state.resources.materials===0&&s.state.resources.loot===12&&s.state.traps.flat().filter(Boolean).length===2&&s.state.guardZones.flat().every(x=>!x)')
        step(3000);key('i');key('f');dom('[data-action-id="camera:fit"]')
        key('e');dom('[data-action-id="time:2"]')
        for _ in range(6):
            if b.js('return s.state.phase')=='wave-active':break
            if exists('.game-modal'):close()
            else:key(' ')
        assert b.js('return s.state.phase')=='wave-active';step(800)
        dom('.game-party-strip');assert b.js('return s.interaction.playback.paused&&s.interaction.playback.battleSpeed===2')
        baseline=frozen();step(1800);assert frozen()==baseline
        record('Native party inspection pauses the actual delivery battle at 2× and freezes complete domain, ticks and actor poses')
        dom('[data-action-id="roster:open"]');dom('[data-action-id="guide:intruders"]')
        for w,h in [(320,568),(390,844),(844,390),(1440,900),(700,720)]:
            resize(w,h);dom('[data-action-id="guide:intruders"]');geometry()
            jump=b.element('.game-role-jump')[smoke.ELEMENT]
            b.call('/element/'+jump+'/value',{'text':'\ue010'});step()
            pos=b.js("const c=document.querySelector('.game-modal'),bar=c.querySelector('.game-modal-toolbar'),last=[...c.querySelectorAll('.game-modal-section')].filter(x=>x.querySelector('img')).at(-1);return {bar:bar.getBoundingClientRect().toJSON(),section:last.getBoundingClientRect().toJSON()}")
            assert pos['section']['top']>=pos['bar']['bottom']-1,pos
            capture(f'paused-guide-{w}x{h}.png','Native guide role jump leaves heading below explicit paused-map/resume toolbar')
            assert b.js('return s.interaction.playback.paused&&s.interaction.playback.battleSpeed===2')
        key('\ue00c');assert not exists('.game-modal');assert b.js('return s.interaction.playback.paused')
        for hotkey,title in [('f','View the cellar'),('o','Cellar plan'),('e','Combat paused')]:
            key(hotkey);assert exists('[data-action-id="inspection:resume"]');geometry();capture('paused-'+hotkey+'.png','Actual active-battle inspection, explicit resume preserves selected 2× speed')
            if hotkey=='o':
                dom('[data-action-id="battle:report"]');assert exists('[data-action-id="inspection:resume"]');geometry()
            key('\ue00c');assert b.js('return s.interaction.playback.paused')
        key('n');before=domain();dom('[data-action-id="inspection:resume"]')
        assert not exists('.game-modal') and b.js('return !s.interaction.playback.paused&&s.interaction.playback.battleSpeed===2')
        step(300);assert domain()!=before
        record('Guide, roster, PLAN/report, VIEW and TIME expose paused Back/Escape and explicit resume; selected 2× speed survives navigation')
        for _ in range(160):
            if b.js('return s.state.phase')!='wave-active':break
            step(350)
        assert b.js('return s.state.phase==="wave-complete"&&s.state.wave===1&&s.state.delivery.hp===8&&s.state.heartHp===20')
        resize(390,844);key('o');geometry()
        reviews=b.js("const group=[...document.querySelectorAll('.game-modal-section')].find(x=>x.querySelector('h2')?.textContent.startsWith('Survivor reviews'));return {text:group?.innerText,escaped:s.state.battleLedger.report.intruders.filter(h=>h.status==='escaped').map(h=>h.kind),priorities:[...document.querySelectorAll('.game-preparation-priorities button')].map(x=>({id:x.dataset.actionId,text:x.textContent}))}")
        assert reviews['escaped']==['fighter','fighter'] and reviews['text'].count('Escaped Fighter')==2,reviews
        assert any(x['id']=='maintenance:open' for x in reviews['priorities']),reviews
        assert any(x['id']=='roster:open' for x in reviews['priorities'])==b.js('return s.state.creatures.some(c=>c.hp<8)'),reviews
        capture('aftermath-priorities.png','Actual completed delivery wave one: effective paid rearm quote, actual defender condition and two real escaped reviewers')
        b.js("const card=document.querySelector('.game-modal');[...card.querySelectorAll('.game-modal-section')].find(x=>x.querySelector('h2')?.textContent.startsWith('Survivor reviews')).scrollIntoView({block:'start'});card.scrollTop-=card.querySelector('.game-modal-toolbar').getBoundingClientRect().height+12")
        capture('survivor-reviews.png','Optional deterministic reviews authored only by the two actual escaped Fighters; classification derives from current furnishings')
        before=domain();dom('.game-preparation-priorities [data-action-id="maintenance:open"]');assert domain()==before
        assert 'maintenance' in b.js('return document.querySelector("#game-modal-title").textContent.toLowerCase()');key('\ue00c')
        record('One legally completed delivery wave refreshes paid rearm/defender priorities and publishes exactly its two escaped Fighters as optional reviewers, without spending on inspection')
        # A retained legal checkpoint exposes actual fixed offers without playing
        # its preceding raids again. Imported completion is never counted here.
        source=Path(args.checkpoint_pack)
        pack=json.loads(gzip.decompress(source.read_bytes()))
        run=next(r for r in pack['runs'] if r['label']=='scrap-shortage/supported-defenders')
        cp=next(c['text'] for c in run['checkpoints'] if c['wave']==3)
        key('k');b.js('s.game.loop.wake()');key('c');key('c')
        smoke.wait_for(lambda:b.js('window.s='+smoke.SCENE+';return !!document.querySelector(arguments[0])','[data-action-id="survival:setup"]'))
        b.js('s.game.loop.sleep();window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()');step()
        assert b.js('return document.querySelectorAll(".game-party-strip").length')==1
        dom('[data-action-id="survival:setup"]');dom('[data-action-id="survival:start"]')
        if exists('[data-action-id="survival:new-confirmed"]'):dom('[data-action-id="survival:new-confirmed"]')
        key('o');dom('[data-action-id="survival:saved"]')
        b.js('document.querySelector("#checkpoint-import").value=arguments[0]',cp)
        dom('[data-action-id="survival:import"]');dom('[data-action-id="survival:import-confirmed"]')
        b.js('window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now()');step()
        if exists('.game-modal'):close()
        key('o');dom('[data-action-id="survival:choices"]')
        # Freeze only the monotonic scene clock during read-only comparisons;
        # preparation normally lets returning defenders finish their cooldowns.
        b.js('s.runtimeClock.lastUpdatedAtMs=performance.now()+3600000;window.auditTime=s.runtimeClock.lastUpdatedAtMs')
        offers=b.js('return [...s.state.survival.pendingOffers]');before=domain()
        assert offers==json.loads(cp)['state']['survival']['pendingOffers']
        for offer in offers:
            dom('[data-action-id="preview-upgrade:'+offer+'"]');geometry()
            assert 'Candidate rules and tradeoffs' in b.js('return document.querySelector(".game-modal-body").textContent')
            if domain()!=before:
                (out/'candidate-domain-diff.json').write_text(json.dumps({'before':json.loads(before),'after':json.loads(domain())},indent=2))
            assert domain()==before;key('\ue00c');assert b.js('return [...s.state.survival.pendingOffers]')==offers
        offer=offers[0];dom('[data-action-id="preview-upgrade:'+offer+'"]')
        capture('upgrade-review.png','Candidate review of a real fixed offer on an imported legal milestone; preceding raids not replayed')
        dom('[data-action-id="upgrade-map:'+offer+'"]');assert domain()==before
        assert b.js('return s.interaction.upgradePreviewId')==offer
        assert b.js('return s.dungeon.upgradeGraphics.commandBuffer.length')>0
        key('f');dom('[data-action-id="camera:fit"]');capture('upgrade-map.png','Read-only map eligibility for a real milestone offer; rings remain distinct from tile focus')
        key('f');dom('[data-action-id="preview-upgrade:'+offer+'"]');dom('[data-action-id="upgrade:'+offer+'"]')
        assert b.js('return s.state.survival.pendingOffers.length===0&&!s.interaction.upgradePreviewId&&s.state.survival.claimedMilestones.includes(3)')
        assert b.js('return s.dungeon.upgradeGraphics.commandBuffer.length')==0
        imports.append({'source':str(source),'revision':pack['revision'],'label':run['label'],'wave':3,'precedingRaidsReplayed':False,'offers':offers,'chosen':offer})
        record('A legal imported milestone keeps all fixed offers and exact domain during review/map preview; existing validated choice applies once and clears marks')
        assert b.js('return window.errors')==[]
        (out/'report.json').write_text(json.dumps({'startedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),'build':build,'discoveryOnly':args.allow_development,'reducedMotion':args.reduced_motion,'browser':b.capabilities,'checks':checks,'layouts':layouts,'captures':captures,'imports':imports,'completedNativeWaves':1,'partialWaveProbes':0,'aftermath':reviews,'domainFixtures':False,'humanEvidence':False,'physicalDeviceEvidence':False,'snapshotRules':'Paused freeze includes complete state/ticks/poses. Read-only comparisons exclude the scene-facing message and hold monotonic scene time fixed, so ordinary preparation cooldown time is not attributed to preview. Five-slot bar stress alters DOM only and restores it before captures.','method':__doc__},indent=2)+'\n')
    finally:b.close()


if __name__=='__main__':main()
