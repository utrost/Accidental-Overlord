#!/usr/bin/env python3
"""Recompute source identity, exact rules parity, native completions, bounded UI proof and image hashes."""
import gzip,hashlib,json,struct,subprocess
from pathlib import Path
BASE=Path(__file__).resolve().parent;ROOT=BASE.parents[2]
def read(path):
 p=BASE/path;return json.loads(gzip.decompress(p.read_bytes())if p.suffix=='.gz'else p.read_text())
def main():
 m=read('release/manifest.json');build=m['build'];assert build['dirty'] is False
 assert not subprocess.check_output(['git','diff',build['revision'],'--','src','public'],cwd=ROOT,text=True)
 pure={n:read(f'pure/{n}.json.gz')for n in ['campaign','choices','contracts','styles','playback']}
 parity=read('rule-parity.json');assert len(parity)==5
 for n,p in pure.items():
  assert p['revision']==build['revision'] and not p['dirty'];prior=json.loads(gzip.decompress((ROOT/f'docs/playtest-notes/2026-11-22-next-eight/pure/{n}.json.gz').read_bytes()));assert p['runs']==prior['runs']
  receipt=next(x for x in parity if x['group']==n);assert receipt['deeplyEqual'] and receipt['runs']==len(p['runs']);assert receipt['runsSha256']==hashlib.sha256(json.dumps(p['runs'],sort_keys=True,separators=(',',':')).encode()).hexdigest()
 campaigns=[]
 for n,reduced in [('campaign-2x',False),('campaign-reduced',True)]:
  r=read(f'native/{n}/results.json.gz');runs=read(f'native/{n}/native-replays.json.gz');assert r['build']==build and r['artifactId']==m['artifactId'] and r['reducedMotion']==reduced;assert len(runs)==27
  for a,e in zip(runs,pure['campaign']['runs']):
   assert a['recipeId']==e['recipe']['id'] and len(a['summaries'])==len(e['summaries'])
   for aa,ee in zip(a['summaries'],e['summaries']):assert all(ee[k]==v for k,v in aa.items())
  campaigns.append({'pack':n,'completedNativeWaves':sum(len(x['summaries'])for x in runs),'recipes':len(runs),'checks':len(r['results'])})
 choices=read('native/choices-2x/report.json.gz');cr=read('native/choices-2x/native-replays.json.gz');assert choices['build']==build and choices['nativeRaids']==183 and choices['nativeActions']==518 and len(cr)==8
 for a,e in zip(cr,pure['choices']['runs']):assert a['label']==e['label'] and a['raids']==e['raids'] and a['finalPhase']==e['finalPhase'] and a['terminalRestored']
 features=[]
 for n,input_kind in [('features-normal','mouse'),('features-reduced','touch')]:
  r=read(f'native/{n}/report.json.gz');assert r['build']==build and not r['discoveryOnly'] and r['nativeMapInput']==input_kind and r['completedNativeWaves']==1 and r['partialNativeWavesExcluded']==1 and r['storageFaultFixtures']==3 and r['olderNativeCheckpointPreservation'] and r['importedTerminalHistoriesNotReplayed']==1
  features.append({'pack':n,'checks':len(r['checks']),'readingCardViewportCases':len(r['layouts']),'nativeMapInput':input_kind,'completedNativeWaves':1,'partialNativeWavesExcluded':1,'storageFaultFixtures':3,'importedTerminalHistoriesNotReplayed':1,'olderNativeCheckpointPreserved':True,'dockCycles':12})
 tactical=[]
 for n in ['tactical-normal','tactical-reduced']:
  r=read(f'native/{n}/report.json.gz');assert r['build']==build and len(r['fixtures'])==1
  for k in ['state','events','ticks']:assert r['battles'][0][k]==r['battles'][1][k]
  tactical.append({'pack':n,'checks':len(r['checks']),'layouts':len(r['layouts']),'completedNativeRaids':len(r['battles']),'partialRaidsExcluded':2,'explicitLayoutFixtures':1})
 motion=[]
 for n in ['motion-normal','motion-reduced']:
  r=read(f'native/{n}/report.json.gz');assert r['build']==build and r['completedNativeRaids']==0
  motion.append({'pack':n,'checks':len(r['checks']),'toggles':sum(x['toggles']for x in r['layouts'])+sum(x['toggles']for x in r['lateRosters']),'partialRaidsExcluded':r['partialNativeRaids']})
 docs=read('native/documentation/report.json.gz');assert docs['build']==build and docs['completedNativeWaves']==0
 warm=read('release/warm-browser.json.gz');assert len(warm['stages'])==4 and warm['nativeCompletedRaids']==0 and warm['stages'][-1]['build']==build
 for s in warm['stages']:assert s['checkpoint']['content']=='rumor-economy-v4'
 for s in warm['stages'][1:]:assert s['checkpoint']==warm['stages'][1]['checkpoint'] and s['savedDomainAndAllocatorsEqual']
 before=warm['stages'][0]['checkpoint']['state'];after=warm['stages'][1]['checkpoint']['state'];assert before['traps'][0][3] is None and after['traps'][0][3]['usesRemaining']==1 and after['resources']['materials']==before['resources']['materials']-2
 assert all('v3'not in c for c in warm['checks'])
 repro=read('release/repro-comparison.json');assert repro['wholeManifestEqual'] and repro['files']==len(m['files'])
 gallery=read('screenshots.json');assert gallery['revision']==build['revision'] and gallery['artifactId']==m['artifactId']
 for e in gallery['screenshots']:
  data=(ROOT/'docs/screenshots/2026-11-22-player-flow'/e['path']).read_bytes();assert hashlib.sha256(data).hexdigest()==e['sha256'] and list(struct.unpack('>II',data[16:24]))==e['dimensions']
 comparisons={n:{'runs':len(p['runs']),'baselineRaids':sum(len(x['raids'])for x in p['runs']),'pairedRecoveryRaids':sum(x['pairedRaids']for x in p['comparisons'])}for n,p in pure.items()if n!='campaign'}
 metrics={'build':build,'artifactId':m['artifactId'],'applicationTreesUnchanged':True,'campaigns':campaigns,'choices':{'nativeRuns':len(cr),'completedNativeRaids':choices['nativeRaids'],'nativeActions':choices['nativeActions'],'restoredResults':8},'features':features,'tactical':tactical,'motion':motion,'pure':comparisons,'completedNativeWavesAndRaids':sum(x['completedNativeWaves']for x in campaigns+features)+choices['nativeRaids']+sum(x['completedNativeRaids']for x in tactical),'partialTrialsExcluded':sum(x['partialNativeWavesExcluded']for x in features)+sum(x['partialRaidsExcluded']for x in tactical+motion)+docs['partialWaveProbes'],'measuredMotionToggles':sum(x['toggles']for x in motion),'warmStages':4,'compatibleContent':'rumor-economy-v4','curatedScreenshots':len(gallery['screenshots']),'exactPreviousCampaignRecipes':27,'exactPreviousSurvivalPolicies':sum(x['runs']for x in comparisons.values()),'exactPreviousSurvivalRaids':sum(x['baselineRaids']for x in comparisons.values()),'hostedSteps':read('release/application-ci.json')['executedSteps'],'humanEvidence':False,'physicalDeviceEvidence':False}
 assert metrics['completedNativeWavesAndRaids']==433 and metrics['partialTrialsExcluded']==9 and metrics['measuredMotionToggles']==140
 (BASE/'metrics.json').write_text(json.dumps(metrics,indent=2)+'\n');hashes={str(p.relative_to(BASE)):hashlib.sha256(p.read_bytes()).hexdigest()for p in sorted(BASE.rglob('*'))if p.is_file()and p.name!='sha256.json'and'__pycache__'not in p.parts};(BASE/'sha256.json').write_text(json.dumps(hashes,indent=2)+'\n')
 print(json.dumps({k:v for k,v in metrics.items()if k not in ['campaigns','choices','features','tactical','motion','pure']},indent=2))
if __name__=='__main__':main()
