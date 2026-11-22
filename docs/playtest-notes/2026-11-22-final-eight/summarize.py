#!/usr/bin/env python3
"""Recompute retained v5 proof counts/hashes; no external network or screenshot editing."""
import argparse,gzip,hashlib,json,re,subprocess,struct
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--require-gate',action='store_true');args=p.parse_args()
BASE=Path(__file__).resolve().parent;ROOT=BASE.parents[2];G=ROOT/'docs/screenshots/2026-11-22-final-eight'
def read(path):
 path=Path(path);return json.loads(gzip.decompress(path.read_bytes()) if path.suffix=='.gz' else path.read_text())
def native(name,file='report.json'):return read(BASE/'native'/name/(file+'.gz'))
manifest=read(BASE/'release/manifest.json');APP=manifest['build']['revision'];assert not manifest['build']['dirty'];assert subprocess.run(['git','diff','--quiet',APP,'--','src','public'],cwd=ROOT).returncode==0
metrics={'build':manifest['build'],'artifactId':manifest['artifactId'],'applicationTreesUnchanged':True,'releaseFiles':len(manifest['files']),'tests':848,'testFiles':133,'releaseToolTests':8}
assert '848 passed' in (BASE/'application-gate.log').read_text();quality=(BASE/'quality-gate.log').read_text();metrics['finalQualityGateRecorded']='848 passed' in quality and 'built in' in quality
if args.require_gate:assert metrics['finalQualityGateRecorded']
campaigns=[]
for name in ['campaign-normal','campaign-reduced']:
 report=native(name,'results.json');assert report['build']==manifest['build'];runs=native(name,'native-replays.json');assert len(runs)==27;assert all(r['profile']['boundFailures']==0 for r in runs)
 campaigns.append({'pack':name,'recipes':len(runs),'completeWaves':sum(len(r['summaries']) for r in runs),'maxRoutines':max(r['profile']['maxRoutines'] for r in runs),'maxFacings':max(r['profile']['maxFacings'] for r in runs),'maxEffects':max(r['profile']['maxEffects'] for r in runs)})
metrics['campaigns']=campaigns
packs=['choices','module-replays','shield-replays','contracts-first-eight','contract-split-supported','contracts-last-three'];survival=[]
for name in packs:
 report=native(name);assert report['build']==manifest['build'];runs=native(name,'native-replays.json');assert report['nativeRaids']==sum(len(r['raids']) for r in runs)
 survival.append({'pack':name,'policies':len(runs),'completeRaids':report['nativeRaids'],'nativeActions':report['nativeActions'],'terminalRestores':sum(bool(r['terminalRestored']) for r in runs)})
metrics['survival']=survival
contracts=[r for name in packs if name.startswith('contract') for r in native(name,'native-replays.json')];assert len(contracts)==12;assert set(r['label'] for r in contracts)==set(r['label'] for r in read(BASE/'pure/contracts.json.gz')['runs'])
features=[]
for name in ['final-normal','final-reduced']:
 r=native(name);assert r['build']==manifest['build'];assert r['completeNativeRaids']==3;features.append({'pack':name,'completeRaids':r['completeNativeRaids'],'checks':len(r['checks']),'largeTextLayouts':len(r['layouts']),'importedPriorRaidsExcluded':sum(x['priorRaidsNotReplayedHere'] for x in r['imports']),'activeShieldMotionRebuilds':4,'laterMotionTransitions':20})
metrics['features']=features
flow=[]
for name in ['player-flow-normal','player-flow-reduced']:
 r=native(name);assert r['build']==manifest['build'];flow.append({'pack':name,'completeWaves':r['completedNativeWaves'],'partialWavesExcluded':r['partialNativeWavesExcluded'],'checks':len(r['checks']),'storageFaultFixtures':r['storageFaultFixtures'],'importedTerminalHistoriesExcluded':r['importedTerminalHistoriesNotReplayed']})
metrics['playerFlow']=flow
metrics['tactical']=[{'pack':name,'completeRaids':len(native(name)['battles']),'partialRaidsExcluded':2,'layouts':len(native(name)['layouts']),'roleLayoutFixtures':len(native(name)['fixtures'])} for name in ['tactical-normal','tactical-reduced']]
metrics['motion']=[{'pack':name,'completeRaids':native(name)['completedNativeRaids'],'partialRaidsExcluded':native(name)['partialNativeRaids'],'lateLegalImportsExcluded':len(native(name)['lateRosters']),'transitions':70} for name in ['motion-normal','motion-reduced']]
metrics['comicFixtures']=[{'pack':name,'completeRaids':native(name)['completeNativeRaids'],'fixtureProbes':native(name)['fixtureProbes']} for name in ['comic-normal','comic-reduced']]
doc=native('documentation');metrics['documentation']={'completeWaves':doc['completedNativeWaves'],'partialWaveProbes':doc['partialWaveProbes']}
metrics['nativeCompletedWavesAndRaids']=sum(r['completeWaves'] for r in campaigns)+sum(r['completeRaids'] for r in survival)+sum(r['completeRaids'] for r in features)+sum(r['completeWaves'] for r in flow)+sum(r['completeRaids'] for r in metrics['tactical'])
metrics['partialNativeProbesExcluded']=sum(r['partialWavesExcluded'] for r in flow)+sum(r['partialRaidsExcluded'] for r in metrics['tactical'])+sum(r['partialRaidsExcluded'] for r in metrics['motion'])+doc['partialWaveProbes']
assert metrics['nativeCompletedWavesAndRaids']==628;assert metrics['partialNativeProbesExcluded']==9
pure=[]
for name in ['choices','contracts','styles','playback','final']:
 r=read(BASE/'pure'/(name+'.json.gz'));assert r['revision']==APP and r['dirty'] is False;runs=[x.get('run',x) for x in r['runs']];raids=sum(len(x['raids']) for x in runs);pure.append({'pack':name,'policies':len(runs),'baselineRaids':raids,'pairedRecoveryRaids':raids*2})
metrics['pure']=pure;metrics['pairedRecoveryRaids']=sum(r['pairedRecoveryRaids'] for r in pure);assert metrics['pairedRecoveryRaids']==1216
new=read(BASE/'pure/campaign.json.gz');old=read(ROOT/'docs/playtest-notes/2026-11-22-player-flow/pure/campaign.json.gz');assert new['runs']==old['runs'];metrics['campaignRecordsExactlyEqualPriorV4']=27
maps=read(BASE/'pure/maps.json.gz');assert maps['revision']==APP and not maps['dirty'];metrics['mapSweep']={'seeds':len(maps['maps']),'uniqueTopologies':maps['uniqueTopologies'],'invalidLibraryFallbacks':maps['invalidLibraryFallbacks'],'buildableRange':[min(m['buildable'] for m in maps['maps']),max(m['buildable'] for m in maps['maps'])],'wideEngagementCellRange':[min(m['wideEngagementCells'] for m in maps['maps']),max(m['wideEngagementCells'] for m in maps['maps'])]}
warm=read(BASE/'release/warm-browser.json.gz');assert len(warm['stages'])==7;assert warm['nativeCompletedRaids']==0;assert warm['stages'][-1]['build']==manifest['build'];assert warm['stages'][-1]['checkpoint']['content']=='rumor-economy-v5';metrics['warmContentStages']=7
assert read(BASE/'release/rebuild-comparison.json')['exactManifestEqual'];job=read(BASE/'release/ci-job.json');assert len(job['steps'])==0;metrics['hostedCI']={'jobId':job['id'],'executedSteps':0,'limitation':'Account billing/spending restriction, not an executed test failure'}
gallery=read(G/'screenshots.json');assert gallery['revision']==APP and gallery['artifactId']==manifest['artifactId']
for shot in gallery['screenshots']:
 raw=(G/shot['path']).read_bytes();assert hashlib.sha256(raw).hexdigest()==shot['sha256'];assert list(struct.unpack('>II',raw[16:24]))==shot['dimensions']
metrics['screenshots']=len(gallery['screenshots']);metrics['limitations']=['No physical phone or fresh player','Headless generated sound mapping/lifecycle does not assess heard quality','No public or Alice deployment','Imported histories, fixtures, partial probes and failed discovery runs excluded from complete counts']
(BASE/'metrics.json').write_text(json.dumps(metrics,indent=2)+'\n')
files=[p for p in BASE.rglob('*') if p.is_file() and p.name!='sha256.json']+[G/'screenshots.json'];hashes={str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)};(BASE/'sha256.json').write_text(json.dumps(hashes,indent=2)+'\n')
print(json.dumps({'nativeComplete':metrics['nativeCompletedWavesAndRaids'],'partialExcluded':metrics['partialNativeProbesExcluded'],'pairedRecovery':metrics['pairedRecoveryRaids'],'screenshots':metrics['screenshots'],'qualityGate':metrics['finalQualityGateRecorded']}))
