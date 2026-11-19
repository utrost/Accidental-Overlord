#!/usr/bin/env python3
"""Recompute the tactical-control evidence totals from retained raw reports."""
import gzip
import hashlib
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent


def read(name):
    path = BASE / name
    return json.loads(gzip.decompress(path.read_bytes()) if path.suffix == '.gz' else path.read_text())


def main():
    manifest = read('release/manifest.json')
    revision = manifest['build']['revision']
    assert manifest['build']['dirty'] is False
    pure = []
    for name in ['campaign', 'styles', 'contracts', 'playback']:
        pack = read(f'pure/{name}.json.gz')
        assert pack['revision'] == revision and pack['dirty'] is False
        pure.append({'group': name, 'runs': len(pack['runs']),
                     'pairedRaids': sum(c['pairedRaids'] for c in pack.get('comparisons', [])),
                     'restores': sum(len(c['recoveries']) for c in pack.get('comparisons', []))})

    ui = []
    for name in ['ui-normal', 'ui-reduced']:
        report = read(f'native/{name}/report.json.gz')
        assert report['build'] == manifest['build']
        ui.append({'pack': name, 'checks': len(report['checks']), 'layouts': len(report['layouts']),
                   'completedRaids': len(report['battles']), 'annotationLayouts': len(report['annotations']),
                   'fullStateAndEventsEqualAtBothSpeeds': report['battles'][0]['state'] == report['battles'][1]['state']
                   and report['battles'][0]['events'] == report['battles'][1]['events']})
        assert ui[-1]['fullStateAndEventsEqualAtBothSpeeds']

    campaigns = []
    for name in ['campaign-2x', 'campaign-1x-reduced']:
        report = read(f'native/{name}/results.json.gz')
        runs = read(f'native/{name}/native-replays.json.gz')
        assert report['build'] == manifest['build'] and report['artifactId'] == manifest['artifactId']
        campaigns.append({'pack': name, 'checks': len(report['results']), 'runs': len(runs),
                          'waves': sum(len(r['summaries']) for r in runs),
                          'battleSpeed': runs[0]['battleSpeed'], 'pauseEvery': runs[0]['pauseEvery']})

    optional, counters = [], []
    for name in ['styles-2x', 'contracts-2x-reduced', 'restless-200-2x', 'normal-clock-2x']:
        report = read(f'native/{name}/report.json.gz')
        runs = read(f'native/{name}/native-replays.json.gz')
        assert report['build'] == manifest['build']
        count = sum(len(r['raids']) for r in runs)
        assert count == report['nativeRaids']
        counters.extend(report['metrics'])
        optional.append({'pack': name, 'runs': len(runs), 'raids': count,
                         'preparationRestores': sum(len(r['recoveries']) for r in runs),
                         'interruptedRaids': sum(len(r['interruptedRaids']) for r in runs),
                         'terminalRestores': sum(bool(r['terminalRestored']) for r in runs),
                         'realClock': report['realTime'], 'battleSpeed': runs[0]['battleSpeed'],
                         'pauseEvery': runs[0]['pauseEvery']})

    warm = read('release/warm-browser.json.gz')
    assert warm['nativeCompletedRaids'] == 0 and warm['stages'][-1]['build'] == manifest['build']
    assert all(s['savedDomainAndAllocatorsEqual'] for s in warm['stages'][1:])
    result = {'revision': revision, 'artifactId': manifest['artifactId'], 'qualityGate': read('quality.json'),
              'pure': pure, 'ui': ui, 'campaigns': campaigns, 'optional': optional,
              'pairedPureRaids': sum(p['pairedRaids'] for p in pure),
              'pairedPureRestores': sum(p['restores'] for p in pure),
              'completedNativeWavesAndRaids': sum(p['completedRaids'] for p in ui)
              + sum(p['waves'] for p in campaigns) + sum(p['raids'] for p in optional),
              'nativePreparationRestores': sum(p['preparationRestores'] for p in optional),
              'nativeInterruptedRaids': sum(p['interruptedRaids'] for p in optional),
              'nativeTerminalRestores': sum(p['terminalRestores'] for p in optional),
              'warmReleaseChecks': len(warm['checks']),
              'aftermathMaxima': {key: max(m[key] for m in counters)
                                 for key in ['children', 'owned', 'motion', 'effects', 'actors', 'textures']},
              'limits': 'Headless browser automation; dimensions and TouchEvents are emulated. '
              'Aftermath counters and driver wall times are not physical-phone FPS, heap or human pacing.'}
    (BASE / 'metrics.json').write_text(json.dumps(result, indent=2) + '\n')
    hashes = {str(p.relative_to(BASE)): hashlib.sha256(p.read_bytes()).hexdigest()
              for p in sorted(BASE.rglob('*')) if p.is_file() and p.name != 'sha256.json' and '__pycache__' not in p.parts}
    (BASE / 'sha256.json').write_text(json.dumps(hashes, indent=2) + '\n')
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
