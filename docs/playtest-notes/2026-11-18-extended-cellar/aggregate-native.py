#!/usr/bin/env python3
"""Recalculate retained native counts, curves and budget checks; no browser or game mutation."""
import argparse,csv,gzip,json,statistics
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--final',action='store_true');a=p.parse_args()
out=Path(__file__).resolve().parent;root=out/'native'
def read_json(path):
 return json.loads(gzip.decompress(path.read_bytes()) if path.suffix=='.gz' else path.read_text())
expected=['short-normal','short-reduced','controls-complete-normal','controls-complete-reduced','normal-clock','recovery-boundary','long-normal','long-reduced','session-ceiling']
packs=[]
for name in expected:
 report=root/name/'report.json.gz'
 if not report.exists():
  assert not a.final,name
  continue
 d=read_json(report);runs=read_json(root/name/'replays.json.gz')
 assert d['build']['revision']=='117c0b74672b0ed06f3ebd64bee60aba10b42ffe' and not d['build']['dirty']
 assert all(m['children']<=10000 and m['motion']==m['actors'] and m['owned']<=4*m['actors']+24 and m['effects']<=12 and m['textures']<=1024 for m in d['metrics'])
 total_ticks=sum(w['elapsedTicks'] for r in runs for w in r['raids']);wall=sum(sum(r['waveWallSeconds']) for r in runs)
 costs=sorted(1000*t/w['elapsedTicks'] for r in runs for t,w in zip(r['waveWallSeconds'],r['raids']))
 mean=1000*wall/total_ticks
 if not d['realTime']:assert mean<=1000/60,(name,mean)
 packs.append({'pack':name,'cases':d['nativeRuns'],'raids':d['nativeRaids'],'actions':d['nativeActions'],'realTime':d['realTime'],'reducedMotion':d['reducedMotion'],'safeReloads':sum(len(r.get('recoveries',[])) for r in runs),'combatInterruptions':sum(len(r.get('interruptedRaids',[])) for r in runs),'terminalReloads':sum(bool(r.get('terminalRestored')) for r in runs),'ticks':total_ticks,'combatWallSeconds':round(wall,3),'wallMsPerRuleTick':round(mean,4),'p95RaidWallMsPerRuleTick':round(costs[int(.95*(len(costs)-1))],4),'maxRaidWallMsPerRuleTick':round(max(costs),4),'peakAftermath':{k:max(m[k] for m in d['metrics']) for k in ['children','owned','motion','effects','actors','textures']},'keyboardEvents':len(d['metrics'][0]['keyboard'])})
legacy=[]
for name in ['legacy-native','legacy-native-reduced']:
 d=read_json(root/name/'report.json.gz');runs=read_json(root/name/'replays.json.gz')
 assert len(runs)==23 and sum(len(r['summaries']) for r in runs)==112
 legacy.append({'pack':name,'checks':len(d['results']),'cases':len(runs),'raids':sum(len(r['summaries']) for r in runs),'actions':sum(r['commands'] for r in runs),'touchInputEmulated':d['touchInputEmulated'],'reducedMotion':d['reducedMotion']})
summary={'revision':'117c0b74672b0ed06f3ebd64bee60aba10b42ffe','dirty':False,'artifactId':'47308615e648e8cf01dcbe348ce611c8f9cc7d93a77dce13b89220335a660765','content':'rumor-economy-v2','complete':len(packs)==len(expected),'nativePacks':packs,'legacyPacks':legacy,'budgets':{'sample':'Aftermath samples after every raid; reset asserts fresh-seed baseline children/textures/listeners and zero entity/motion objects','children':10000,'entityOwnedObjects':'4 * live actors + 24','effects':12,'textures':1024,'motionObjects':'exactly live actors','keyboardListeners':'20 event names, one listener each; unchanged through raids/restores/resets','acceleratedMeanWallMsPerRuleTick':1000/60,'costMethod':'sum timed native combat wall seconds / sum actual fixed 60 Hz rule ticks. Includes game update/Canvas render and WebDriver overhead; excludes preparation/reload time. Per-raid quantiles are weighted equally. Normal-clock wall time is duration, not a CPU cost. Headless desktop estimate, not phone FPS.'},'humanEvidence':False,'deviceEvidence':False}
summary['nativeRaids']=sum(d['raids'] for d in packs+legacy);summary['nativeActions']=sum(d['actions'] for d in packs+legacy)
(out/'metrics.json').write_text(json.dumps(summary,indent=2)+'\n')
pure=read_json(out/'pure'/'extended-native.json.gz')
with (out/'resource-curves.csv').open('w',newline='') as f:
 fields=['case','seed','approach','wave','heartHp','loot','materials','rumor','creatures','elapsedTicks','entry','event','healed','slowed'];writer=csv.DictWriter(f,fieldnames=fields,lineterminator='\n');writer.writeheader()
 for i,r in enumerate(pure['runs']):
  for wave in r['raids']:writer.writerow({k:({'case':i,'seed':r['seed'],'approach':r['approach'],**wave})[k] for k in fields})
print(json.dumps({'complete':summary['complete'],'nativeRaids':summary['nativeRaids'],'nativeActions':summary['nativeActions'],'packs':[{k:d[k] for k in ['pack','raids','wallMsPerRuleTick','safeReloads','combatInterruptions','terminalReloads']} for d in packs]},indent=2))
