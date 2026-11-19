#!/usr/bin/env python3
"""Verify a real v2 checkpoint across an isolated local release switch.

Run from the repository root with a release.py server and Firefox WebDriver.
This is a release/storage fixture, not a v3 balance recipe or human study.
"""
import argparse
import base64
import gzip
import hashlib
import importlib.util
import json
import subprocess
import time
from pathlib import Path
from urllib.request import urlopen

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--app-url', default='http://127.0.0.1:5202/overlord/')
parser.add_argument('--webdriver-url', default='http://127.0.0.1:4451')
parser.add_argument('--browser-binary', default='/snap/firefox/current/usr/lib/firefox/firefox')
parser.add_argument('--site-root', default='.tmp/cellar-decisions-transition-site')
parser.add_argument('--old-artifact', default='.tmp/releases/extended-cellar-ready')
parser.add_argument('--new-artifact', default='.tmp/releases/cellar-decisions-reviewed')
parser.add_argument('--checkpoint-pack', default='docs/playtest-notes/2026-11-18-extended-cellar/pure/short.json.gz')
parser.add_argument('--output', default='docs/playtest-notes/2026-11-19-cellar-decisions/release/version-transition')
args = parser.parse_args()
output = Path(args.output)
output.mkdir(parents=True, exist_ok=True)
old_manifest = json.loads((Path(args.old_artifact) / 'release-manifest.json').read_text())
new_manifest = json.loads((Path(args.new_artifact) / 'release-manifest.json').read_text())
pack = json.loads(gzip.decompress(Path(args.checkpoint_pack).read_bytes()))
assert pack['revision'] == old_manifest['build']['revision'] and not pack['dirty']
checkpoint = pack['runs'][0]['finalCheckpoint']
assert json.loads(checkpoint)['content'] == 'rumor-economy-v2'


def release(command, artifact):
    flags = ['--root', args.site_root] if command == 'activate' else ['--url', args.app_url, '--require-cache-policy']
    result = subprocess.run(['python3', 'scripts/release.py', command, '--artifact', artifact, *flags], check=True, capture_output=True, text=True)
    return json.loads(result.stdout)


spec = importlib.util.spec_from_file_location('smoke', Path('scripts/browser-smoke.py'))
smoke = importlib.util.module_from_spec(spec)
spec.loader.exec_module(smoke)
browser = smoke.Browser(args.webdriver_url, args.browser_binary, False, True)
checks, captures = [], []
report = {'oldBuild': old_manifest['build'], 'newBuild': new_manifest['build'], 'humanEvidence': False, 'deviceEvidence': False, 'fixture': 'Real retained v2 legal checkpoint imported through native controls; isolated same-origin release switches'}
try:
    report['oldActivation'] = release('activate', args.old_artifact)
    browser.call('/window/rect', {'width': 1600, 'height': 1200})
    browser.call('/url', {'url': 'about:blank'})
    browser.js("document.body.style.margin='0';const f=document.createElement('iframe');f.id='app';f.src=arguments[0];f.style.cssText='width:390px;height:844px;border:0';document.body.append(f)", args.app_url)
    frame = browser.element('#app')
    browser.frame(frame)

    def attach(revision):
        smoke.wait_for(lambda: browser.js('return document.querySelector("meta[name=overlord-revision]")?.content===arguments[0]', revision))
        smoke.wait_for(lambda: browser.js('return !!window.Phaser'))
        smoke.wait_for(lambda: browser.js('window.s=' + smoke.SCENE + ';return !!s?.worldTools'))
        browser.js('s.game.loop.sleep();s.audioSettings.enabled=false')
        build = browser.js("return fetch('version.json').then(r=>r.json())")
        assert build['revision'] == revision and not build['dirty']

    def dom(selector):
        browser.dom_click(selector)

    def capture(name):
        browser.frame()
        (output / name).write_bytes(base64.b64decode(browser.call('/element/' + frame[smoke.ELEMENT] + '/screenshot', method='GET')))
        browser.frame(frame)
        captures.append(name)

    attach(old_manifest['build']['revision'])
    dom('[data-action-id="survival:setup"]')
    dom('[data-action-id="survival:start"]')
    browser.key('o')
    dom('[data-action-id="survival:saved"]')
    browser.js('document.querySelector("#checkpoint-import").value=arguments[0]', checkpoint)
    dom('[data-action-id="survival:import"]')
    dom('[data-action-id="survival:import-confirmed"]')
    assert browser.js('return s.state.survival.version') == 'rumor-economy-v2'
    assert browser.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")') == checkpoint
    capture('old-v2-result.png')
    checks.append('The previous clean build imports and resumes its actual retained v2 checkpoint')

    report['newActivation'] = release('activate', args.new_artifact)
    browser.js('location.reload()')
    time.sleep(0.1)
    attach(new_manifest['build']['revision'])
    dom('[data-action-id="survival:saved"]')
    assert browser.js('return document.querySelector("#checkpoint-older-export").value') == checkpoint
    assert not browser.js('return !!document.querySelector(arguments[0])', '[data-action-id="survival:resume"]')
    capture('v3-older-export.png')
    checks.append('After a same-origin release switch, v3 exposes the unchanged real older export and disables incompatible resume')
    dom('[data-action-id="survival:setup"]')
    browser.js('document.querySelector("#survival-seed").value="transition-proof"')
    dom('[data-action-id="survival:start"]')
    assert browser.js('return localStorage.getItem("accidental-overlord:survival:checkpoint")') == checkpoint
    capture('v3-new-run-confirmation.png')
    dom('[data-action-id="survival:new-confirmed"]')
    assert browser.js('return localStorage.getItem("accidental-overlord:survival:older-export")') == checkpoint
    assert browser.js('return [s.state.wave,s.state.phase,s.state.survival.version,s.state.survival.seed]') == [0, 'preparing', 'rumor-economy-v3', 'transition-proof']
    browser.key('o')
    dom('[data-action-id="survival:saved"]')
    assert browser.js('return document.querySelector("#checkpoint-older-export").value') == checkpoint
    capture('v3-preserved-export.png')
    checks.append('Only confirmed new-run replacement archives the exact older text and starts a valid v3 run')
    report['olderCheckpointSha256'] = hashlib.sha256(checkpoint.encode()).hexdigest()

    report['rollbackActivation'] = release('activate', args.old_artifact)
    report['rollbackVerification'] = release('verify', args.old_artifact)
    new_bundle = next(k for k in new_manifest['files'] if k.startswith('assets/index-') and k.endswith('.js'))
    with urlopen(args.app_url + new_bundle) as response:
        assert hashlib.sha256(response.read()).hexdigest() == new_manifest['files'][new_bundle]
    checks.append('Rollback serves the previous complete artifact and retains the new hashed JavaScript bundle')
    report['reactivation'] = release('activate', args.new_artifact)
    report['reactivationVerification'] = release('verify', args.new_artifact)
    old_bundle = next(k for k in old_manifest['files'] if k.startswith('assets/index-') and k.endswith('.js'))
    with urlopen(args.app_url + old_bundle) as response:
        assert hashlib.sha256(response.read()).hexdigest() == old_manifest['files'][old_bundle]
    checks.append('Reactivation serves the tested v3 artifact and retains the old hashed JavaScript bundle')
    report.update({'checks': checks, 'captures': captures})
    (output / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
    print('PASS', len(checks), 'real-version switch/storage/cache checks;', len(captures), 'captures', flush=True)
finally:
    browser.close()
