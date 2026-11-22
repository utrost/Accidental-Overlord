#!/usr/bin/env python3
"""Verify a compatible-content local upgrade, rollback and reactivation in one browser.

Uses native game inputs and actual managed release activation. Camera and render
clock controls are diagnostic. No gameplay state is injected; no public writes.
"""
import argparse
import base64
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('smoke', ROOT / 'scripts/browser-smoke.py')
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--old-artifact', required=True)
    parser.add_argument('--new-artifact', required=True)
    parser.add_argument('--site-root', required=True)
    parser.add_argument('--app-url', default='http://127.0.0.1:5194/overlord/')
    parser.add_argument('--webdriver-url', default='http://127.0.0.1:4451')
    parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    out = Path(args.output); out.mkdir(parents=True, exist_ok=True)
    old, new = Path(args.old_artifact).resolve(), Path(args.new_artifact).resolve()
    manifests = {str(p): json.loads((p / 'release-manifest.json').read_text()) for p in [old, new]}
    stages, checks = [], []
    started = datetime.now(timezone.utc).isoformat()

    def release(command, artifact):
        options = ['--root', args.site_root] if command == 'activate' else ['--url', args.app_url, '--require-cache-policy']
        return json.loads(subprocess.check_output(['python3', str(ROOT / 'scripts/release.py'), command,
                                                  '--artifact', str(artifact), *options], text=True))

    def activate(artifact, name):
        activation = release('activate', artifact)
        verification = release('verify', artifact)
        (out / f'{name}-activation.json').write_text(json.dumps(activation, indent=2) + '\n')
        (out / f'{name}-verify.json').write_text(json.dumps(verification, indent=2) + '\n')

    activate(old, 'before')
    browser = smoke.Browser(args.webdriver_url, args.browser_binary)
    try:
        browser.call('/window/rect', {'width': 1000, 'height': 1100})
        browser.call('/url', {'url': 'about:blank'})
        browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
        frame = browser.element('#app'); browser.frame(frame)

        def attach(artifact):
            expected = manifests[str(artifact)]['build']
            smoke.wait_for(lambda: browser.js('return document.querySelector("meta[name=overlord-revision]")?.content===arguments[0]&&document.querySelector(".game-build-marker")?.dataset.buildRevision===arguments[0]', expected['revision']))
            smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
            browser.js("s.game.loop.sleep();s.audioSettings.enabled=false;window.auditTime=s.runtimeClock.lastUpdatedAtMs??performance.now();window.errors=[];addEventListener('error',e=>errors.push(e.message));addEventListener('unhandledrejection',e=>errors.push(String(e.reason)))")
            build = browser.js("return fetch('version.json',{cache:'no-store'}).then(r=>r.json())")
            assert build == expected
            return build

        def step():
            browser.js('window.auditTime=Math.max(window.auditTime,s.runtimeClock.lastUpdatedAtMs??0);s.game.step(window.auditTime,0)')

        def dom(selector): browser.dom_click(selector); step()

        def button(identity):
            point = browser.js('const b=s.touchButtons.find(b=>b.getData("controlId")===arguments[0]);return {x:b.x+b.width/2,y:b.y+b.height/2}', identity)
            browser.click(point['x'], point['y']); step()

        def tile(row, col):
            browser.js('const p=s.tileToScreen(arguments[0],arguments[1]);s.cameras.main.setZoom(1.1).centerOn(p.x,p.y)', row, col); step()
            point = browser.js('const c=s.cameras.main;return {x:c.x+c.width/2,y:c.y+c.height/2}')
            browser.click(point['x'], point['y']); step()

        def saved(): return browser.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")')

        def assert_checkpoint(text):
            assert browser.js('const p=JSON.parse(arguments[0]);return Object.keys(p.state).every(k=>JSON.stringify(p.state[k])===JSON.stringify(s.state[k]))&&s.state.nextCreatureId===p.nextCreatureId&&s.runtimeClock.nextHeroId===p.nextHeroId', text)

        def capture(name):
            step(); browser.frame()
            (out / name).write_bytes(base64.b64decode(browser.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET')))
            browser.frame(frame)

        build = attach(old)
        dom('[data-action-id="survival:setup"]'); dom('[data-action-id="survival:start"]')
        if browser.js('return !!document.querySelector(arguments[0])', '[data-action-id="survival:new-confirmed"]'): dom('[data-action-id="survival:new-confirmed"]')
        button('monsters'); button('rat'); tile(0, 4)
        assert browser.js('return s.state.creatures.length') == 1
        before = saved(); assert before; assert_checkpoint(before)
        stages.append({'stage': 'old', 'build': build, 'checkpoint': json.loads(before)})
        capture('before.png'); checks.append('Prior compatible release saves a natively stationed Rat')

        for artifact, name, checkpoint in [(new, 'upgrade', before), (old, 'rollback', None), (new, 'reactivation', None)]:
            expected_checkpoint = checkpoint or saved(); assert expected_checkpoint
            activate(artifact, name)
            browser.js('location.reload()')
            build = attach(artifact)
            dom('[data-action-id="survival:saved"]'); dom('[data-action-id="survival:resume"]')
            assert_checkpoint(expected_checkpoint)
            if artifact == new:
                assert browser.js('return s.interaction.playback.battleSpeed===1&&!s.interaction.playback.paused')
            if name == 'upgrade':
                browser.key('e'); step(); dom('[data-action-id="time:2"]')
                button('build'); button('trap'); tile(0, 3)
                assert browser.js('return s.state.traps[0][3]?.usesRemaining') == 1
                assert browser.js('return s.interaction.playback.battleSpeed') == 2
                assert_checkpoint(saved())
            assert browser.js('return window.errors') == []
            stages.append({'stage': name, 'build': build, 'checkpoint': json.loads(saved()),
                           'savedDomainAndAllocatorsEqual': True})
            capture(name + '.png')
            checks.append(f'{name}: HTML, executing client and version endpoint agree; compatible checkpoint and allocators resume exactly')
            print('PASS:', checks[-1], flush=True)

        (out / 'report.json').write_text(json.dumps({'startedAt': started, 'completedAt': datetime.now(timezone.utc).isoformat(),
                                                   'appUrl': args.app_url, 'checks': checks, 'stages': stages,
                                                   'nativeCompletedRaids': 0, 'deviceEvidence': False, 'humanEvidence': False,
                                                   'method': __doc__}, indent=2) + '\n')
    finally:
        browser.close()


if __name__ == '__main__': main()
