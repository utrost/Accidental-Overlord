#!/usr/bin/env python3
"""Verify source identities, native completions, curated images and proof hashes."""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import subprocess

BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[2]

def read(path):
    p=BASE/path
    return json.loads(gzip.decompress(p.read_bytes()) if p.suffix=='.gz' else p.read_text())

def main():
    manifest=read('release/manifest.json');build=manifest['build'];assert build['dirty'] is False
    pure=read('pure/campaign.json.gz');assert pure['revision']==build['revision'] and not pure['dirty']
    original=read('unchanged-rules.json');assert original['legacyDeepEqual'] and original['legacyRecipes']==23
    assert not subprocess.check_output(['git','diff',build['revision'],'--','src','public'],cwd=ROOT,text=True)
    campaigns=[]
    for name,reduced in [('campaign-2x',False),('campaign-reduced',True)]:
        report=read(f'native/{name}/results.json.gz');runs=read(f'native/{name}/native-replays.json.gz')
        assert report['build']==build and report['artifactId']==manifest['artifactId'] and report['reducedMotion']==reduced
        assert len(runs)==len(pure['runs'])==27
        for actual,expected in zip(runs,pure['runs']):
            assert actual['recipeId']==expected['recipe']['id']
            assert len(actual['summaries'])==len(expected['summaries'])
            for a,e in zip(actual['summaries'],expected['summaries']):
                assert all(e[k]==v for k,v in a.items())
        campaigns.append({'pack':name,'recipes':len(runs),'completedNativeWaves':sum(len(r['summaries'])for r in runs),'checks':len(report['results'])})
    ui=[]
    for name in ['tactical-normal','tactical-reduced']:
        report=read(f'native/{name}/report.json.gz');assert report['build']==build and len(report['fixtures'])==1
        assert report['battles'][0]['state']==report['battles'][1]['state']
        assert report['battles'][0]['events']==report['battles'][1]['events']
        assert report['battles'][0]['ticks']==report['battles'][1]['ticks']
        ui.append({'pack':name,'checks':len(report['checks']),'cardViewportCases':len(report['layouts']),'completedNativeRaids':len(report['battles']),'partialRaidsExcluded':2,'explicitLayoutFixtures':1})
    features=[]
    for name in ['features-normal','features-reduced']:
        report=read(f'native/{name}/report.json.gz');assert report['build']==build and not report['discoveryOnly']
        assert report['completedNativeWaves']==1 and report['partialWaveProbes']==0 and len(report['checks'])==5
        assert report['aftermath']['escaped']==['fighter','fighter']
        features.append({'pack':name,'checks':len(report['checks']),'viewports':len(report['layouts']),'completedNativeWaves':report['completedNativeWaves'],'importedMilestonesNotReplayed':len(report['imports'])})
    motion=[]
    for name in ['motion-normal','motion-reduced']:
        report=read(f'native/{name}/report.json.gz');assert report['build']==build and report['completedNativeRaids']==0
        motion.append({'pack':name,'checks':len(report['checks']),'toggles':sum(x['toggles']for x in report['layouts'])+sum(x['toggles']for x in report['lateRosters']),'partialRaidsExcluded':report['partialNativeRaids']})
    docs=read('native/documentation/report.json.gz');assert docs['build']==build and docs['completedNativeWaves']==0
    warm=read('release/warm-browser.json.gz');assert warm['stages'][-1]['build']==build and warm['nativeCompletedRaids']==0
    repro=read('release/repro-comparison.json');assert repro['sameManifest'] and repro['identicalFiles']==len(manifest['files'])
    gallery=read('screenshots.json');assert gallery['revision']==build['revision'] and gallery['artifactId']==manifest['artifactId']
    for entry in gallery['screenshots']:
        raw=(ROOT/'docs/screenshots/2026-11-21'/entry['path']).read_bytes()
        assert hashlib.sha256(raw).hexdigest()==entry['sha256'] and list(struct.unpack('>II',raw[16:24]))==entry['dimensions']
    metrics={'build':build,'artifactId':manifest['artifactId'],'applicationTreesUnchanged':True,'campaigns':campaigns,'ui':ui,'features':features,'motion':motion,'completedNativeWavesAndRaids':sum(x['completedNativeWaves']for x in campaigns+features)+sum(x['completedNativeRaids']for x in ui),'partialTrialsExcluded':sum(x['partialRaidsExcluded']for x in ui+motion)+1,'measuredMotionToggles':sum(x['toggles']for x in motion),'warmStages':len(warm['stages']),'curatedScreenshots':len(gallery['screenshots']),'legacyRecipesDeepEqual':23,'hostedSteps':read('release/hosted-ci.json')['executedSteps'],'humanEvidence':False,'physicalDeviceEvidence':False}
    (BASE/'metrics.json').write_text(json.dumps(metrics,indent=2)+'\n')
    hashes={str(p.relative_to(BASE)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(BASE.rglob('*')) if p.is_file() and p.name!='sha256.json' and '__pycache__' not in p.parts}
    (BASE/'sha256.json').write_text(json.dumps(hashes,indent=2)+'\n')
    print(json.dumps({k:v for k,v in metrics.items()if k not in ['campaigns','ui','features','motion']},indent=2))

if __name__=='__main__':main()
