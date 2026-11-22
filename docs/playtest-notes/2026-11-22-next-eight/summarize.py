#!/usr/bin/env python3
"""Verify the final-source proof bundle, native completions, gallery and hashes."""
import gzip,hashlib,json,struct,subprocess
from pathlib import Path
BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[2]
def read(path):
 p=BASE/path;return json.loads(gzip.decompress(p.read_bytes()) if p.suffix=='.gz' else p.read_text())
def main():
 manifest=read('release/manifest.json');build=manifest['build'];assert build['dirty'] is False
 assert not subprocess.check_output(['git','diff',build['revision'],'--','src','public'],cwd=ROOT,text=True)
 pure={name:read(f'pure/{name}.json.gz') for name in ['campaign','choices','styles','contracts','playback','timeline']}
 for p in pure.values():assert p['revision']==build['revision'] and p['dirty'] is False
 assert read('campaign-parity.json')['deeplyEqual'] and read('campaign-parity.json')['recipes']==27
 optional=read('optional-parity.json');assert sum(x['runs']for x in optional)==16 and sum(x['raids']for x in optional)==374
 campaigns=[]
 for name,reduced in [('campaign-2x',False),('campaign-reduced',True)]:
  report=read(f'native/{name}/results.json.gz');runs=read(f'native/{name}/native-replays.json.gz');assert report['build']==build and report['artifactId']==manifest['artifactId'] and report['reducedMotion']==reduced
  assert len(runs)==len(pure['campaign']['runs'])==27
  for actual,expected in zip(runs,pure['campaign']['runs']):
   assert actual['recipeId']==expected['recipe']['id'] and len(actual['summaries'])==len(expected['summaries'])
   for a,e in zip(actual['summaries'],expected['summaries']):assert all(e[k]==v for k,v in a.items())
  campaigns.append({'pack':name,'recipes':len(runs),'completedNativeWaves':sum(len(x['summaries'])for x in runs),'checks':len(report['results'])})
 choices=read('native/choices-2x/report.json.gz');runs=read('native/choices-2x/native-replays.json.gz');assert choices['build']==build and len(runs)==8 and choices['nativeRaids']==183
 for actual,expected in zip(runs,pure['choices']['runs']):
  assert actual['label']==expected['label'] and actual['raids']==expected['raids'] and actual['finalPhase']==expected['finalPhase'] and actual['terminalRestored']
 ui=[]
 for name in ['tactical-normal','tactical-reduced']:
  r=read(f'native/{name}/report.json.gz');assert r['build']==build and len(r['fixtures'])==1
  for k in ['state','events','ticks']:assert r['battles'][0][k]==r['battles'][1][k]
  ui.append({'pack':name,'checks':len(r['checks']),'cardViewportCases':len(r['layouts']),'completedNativeRaids':len(r['battles']),'partialRaidsExcluded':2,'explicitLayoutFixtures':1})
 features=[]
 for name in ['features-normal','features-reduced']:
  r=read(f'native/{name}/report.json.gz');assert r['build']==build and not r['discoveryOnly'] and r['completedNativeWaves']==1 and r['partialWaveProbes']==0
  assert len(r['layerToggleBounds'])==40 and len(r['imports'])==4
  features.append({'pack':name,'checks':len(r['checks']),'viewports':len(r['layouts']),'nativeMapInput':r['nativeMapInput'],'completedNativeRaids':1,'importedMilestonesNotReplayed':len(r['imports']),'layerCycleToggles':40})
 motion=[]
 for name in ['motion-normal','motion-reduced']:
  r=read(f'native/{name}/report.json.gz');assert r['build']==build and r['completedNativeRaids']==0
  motion.append({'pack':name,'checks':len(r['checks']),'toggles':sum(x['toggles']for x in r['layouts'])+sum(x['toggles']for x in r['lateRosters']),'partialRaidsExcluded':r['partialNativeRaids']})
 docs=read('native/documentation/report.json.gz');assert docs['build']==build and docs['completedNativeWaves']==0
 warm=read('release/warm-browser.json.gz');assert warm['stages'][-1]['build']==build and warm['nativeCompletedRaids']==0 and len(warm['stages'])==7
 repro=read('release/repro-comparison.json');assert repro['wholeManifestEqual'] and repro['files']==len(manifest['files'])
 gallery=read('screenshots.json');assert gallery['revision']==build['revision'] and gallery['artifactId']==manifest['artifactId']
 for e in gallery['screenshots']:
  raw=(ROOT/'docs/screenshots/2026-11-22'/e['path']).read_bytes();assert hashlib.sha256(raw).hexdigest()==e['sha256'] and list(struct.unpack('>II',raw[16:24]))==e['dimensions']
 trace=pure['timeline'];o=trace['ordering'];assert o['disarm']<o['loss']<o['breach'] and trace['baseline']['phase']=='game-over' and trace['baseline']['finalCheckpoint']
 pure_comparisons={k:{'runs':len(p['runs']),'baselineRaids':sum(len(x['raids'])for x in p['runs']),'pairedRecoveryRaids':sum(x['pairedRaids']for x in p['comparisons'])}for k,p in pure.items()if k in ['choices','styles','contracts','playback']}
 metrics={'build':build,'artifactId':manifest['artifactId'],'applicationTreesUnchanged':True,'campaigns':campaigns,'choices':{'nativeRuns':len(runs),'completedNativeRaids':choices['nativeRaids'],'nativeActions':choices['nativeActions'],'battleSpeed':2,'restoredResults':8},'ui':ui,'features':features,'motion':motion,'pure':pure_comparisons,'completedNativeWavesAndRaids':sum(x['completedNativeWaves']for x in campaigns)+choices['nativeRaids']+sum(x['completedNativeRaids']for x in ui+features),'partialTrialsExcluded':sum(x['partialRaidsExcluded']for x in ui+motion)+docs['partialWaveProbes'],'measuredMotionToggles':sum(x['toggles']for x in motion),'layerCycleToggles':sum(x['layerCycleToggles']for x in features),'warmStages':len(warm['stages']),'curatedScreenshots':len(gallery['screenshots']),'campaignRecipesDeepEqual':27,'noChoiceOptionalRaidsDeepEqual':374,'hostedSteps':read('release/application-ci.json')['executedSteps'],'humanEvidence':False,'physicalDeviceEvidence':False}
 (BASE/'metrics.json').write_text(json.dumps(metrics,indent=2)+'\n')
 hashes={str(p.relative_to(BASE)):hashlib.sha256(p.read_bytes()).hexdigest()for p in sorted(BASE.rglob('*'))if p.is_file()and p.name!='sha256.json'and'__pycache__'not in p.parts};(BASE/'sha256.json').write_text(json.dumps(hashes,indent=2)+'\n')
 print(json.dumps({k:v for k,v in metrics.items()if k not in ['campaigns','choices','ui','features','motion','pure']},indent=2))
if __name__=='__main__':main()
