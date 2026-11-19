#!/usr/bin/env python3
"""Recompute source identities, completed native waves and retained proof hashes."""
import gzip
import hashlib
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent


def read(name):
    p = BASE / name
    return json.loads(gzip.decompress(p.read_bytes()) if p.suffix == '.gz' else p.read_text())


def main():
    manifest = read('release/manifest.json')
    build = manifest['build']
    assert build['dirty'] is False
    campaign = read('pure/campaign.json.gz')
    assert campaign['revision'] == build['revision'] and campaign['dirty'] is False
    comparison = read('unchanged-rules.json')
    assert comparison['unchangedTranscripts'] is True
    ui = []
    for name in ['ui-normal', 'ui-reduced']:
        r = read(f'native/{name}/report.json.gz')
        assert r['build'] == build and len(r['fixtures']) == 1
        assert r['battles'][0]['state'] == r['battles'][1]['state']
        assert r['battles'][0]['events'] == r['battles'][1]['events']
        assert r['battles'][0]['ticks'] == r['battles'][1]['ticks']
        ui.append({'pack': name, 'checks': len(r['checks']), 'cardViewportCases': len(r['layouts']),
                   'completedNativeRaids': len(r['battles']), 'explicitPresentationFixtures': len(r['fixtures'])})
    native = read('native/campaign-2x/results.json.gz')
    assert native['build'] == build and native['artifactId'] == manifest['artifactId']
    replays = read('native/campaign-2x/native-replays.json.gz')
    assert len(replays) == len(campaign['runs'])
    waves = sum(len(r['summaries']) for r in replays)
    warm = read('release/warm-browser.json.gz')
    assert warm['stages'][-1]['build'] == build
    assert read('release/repro-comparison.json')['independentBuildByteIdentical'] is True
    motion = []
    for name in ['motion-normal','motion-reduced']:
        r = read(f'native/{name}/report.json.gz')
        assert r['build'] == build and r['completedNativeRaids'] == 0
        motion.append({'pack':name,'checks':len(r['checks']),'viewports':len(r['layouts']),'partialRaids':r['partialNativeRaids'],'measuredToggles':sum(x['toggles'] for x in r['layouts']) + sum(x['toggles'] for x in r['lateRosters']), 'lateRosters':r['lateRosters']})
    metrics = {'motion':motion, 'measuredMotionToggles':sum(x['measuredToggles'] for x in motion), 'motionPartialRaidsExcluded':sum(x['partialRaids'] for x in motion), 'build': build, 'artifactId': manifest['artifactId'], 'campaignRecipes': len(replays),
               'campaignNativeWaves': waves, 'campaignChecks': len(native['results']), 'ui': ui,
               'completedNativeWavesAndRaids': waves + sum(r['completedNativeRaids'] for r in ui),
               'warmReleaseChecks': len(warm['checks']), 'warmReleaseAdditionalRaids': warm['nativeCompletedRaids'],
               'partialUIRaidsExcluded': 4, 'deviceEvidence': False, 'humanEvidence': False}
    (BASE / 'metrics.json').write_text(json.dumps(metrics, indent=2) + '\n')
    hashes = {str(p.relative_to(BASE)): hashlib.sha256(p.read_bytes()).hexdigest()
              for p in sorted(BASE.rglob('*')) if p.is_file() and p.name != 'sha256.json'}
    (BASE / 'sha256.json').write_text(json.dumps(hashes, indent=2) + '\n')
    print(json.dumps(metrics, indent=2))


if __name__ == '__main__':
    main()
