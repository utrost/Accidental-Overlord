#!/usr/bin/env python3
"""Aggregate retained cellar-decision evidence and export static resource figures.

Run from the repo root. Supports live .tmp output or the retained pure/native layout.
"""
import argparse,csv,gzip,hashlib,json,statistics
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt


def read(path):
    return json.loads(gzip.decompress(path.read_bytes()) if path.suffix=='.gz' else path.read_text())

def locate(root,*choices):
    for name in choices:
        path=root/name
        if path.exists():return path
    return None

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',default='.tmp/cellar-decisions')
    parser.add_argument('--output',default='.tmp/cellar-decisions/analysis')
    parser.add_argument('--final',action='store_true')
    args=parser.parse_args();root=Path(args.root);out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
    groups={name:read(locate(root,'pure/'+name+'.json.gz',name+'.json')) for name in ['contracts','styles','extended','ceiling']}
    revision=groups['styles']['revision'];assert all(p['revision']==revision and not p['dirty'] for p in groups.values())
    main_runs=groups['extended']['runs'];labels=['steady/original','restless/adapt','restless/exempt'];policies=[next(r for r in main_runs if r['label']==label) for label in labels]
    rows=[];summary=[]
    for run in policies:
        losses=0
        for raid in run['raids']:
            losses+=raid['defenderLosses'];rows.append({'policy':run['label'],**{key:raid[key] for key in ['wave','heartHp','loot','materials','rumor','creatures','elapsedTicks','boxDamage','defenderLosses']},'cumulativeDefenderLosses':losses,'combatSeconds':raid['elapsedTicks']/60})
        late=run['raids'][-50:]
        paid=[a for a in run['actions'] if 'command' in a and a['command']['type']=='place-creature']
        summary.append({'policy':run['label'],'raids':len(run['raids']),'boxHp':run['heartHp'],'final':run['resources'],'defendersLost':run['stats']['ratsLost'],'paidHires':len(paid),'exemptions':run['metrics']['exemptions'],'last50Loot':[min(r['loot'] for r in late),max(r['loot'] for r in late)],'last50Materials':[min(r['materials'] for r in late),max(r['materials'] for r in late)],'last50MeanCombatSeconds':statistics.mean(r['elapsedTicks']/60 for r in late)})
    with (out/'resource-curves.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n');writer.writeheader();writer.writerows(rows)
    plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'svg.hashsalt':'cellar-decisions-v3','axes.spines.top':False,'axes.spines.right':False})
    colors=['#3f6546','#a56a27','#725579'];names=['Ordinary','Restless · adapt','Restless · exempt']
    fig,axes=plt.subplots(2,2,figsize=(12,8),layout='constrained')
    for index,run in enumerate(policies):
        data=[r for r in rows if r['policy']==run['label']];x=[r['wave'] for r in data]
        for ax,key in zip(axes.flat,['loot','materials','combatSeconds','cumulativeDefenderLosses']):ax.plot(x,[r[key] for r in data],color=colors[index],label=names[index],linewidth=1.6)
    for ax,title,y in zip(axes.flat,['Stored Loot','Stored Materials','Combat duration','Defenders lost · cumulative'],['Loot','Materials','Simulated seconds','Defenders']):
        ax.set_title(title,loc='left',fontweight='bold');ax.set_xlabel('Raid');ax.set_ylabel(y);ax.grid(alpha=.18);ax.set_xlim(1,200)
    axes[0,0].axhline(40,color='#777',linewidth=.7,linestyle=':');axes[0,1].axhline(24,color='#777',linewidth=.7,linestyle=':')
    axes[0,0].legend(frameon=False,loc='upper left');fig.suptitle('The same legal maintenance policy · ordinary versus Restless village',fontsize=15,fontweight='bold')
    fig.supxlabel('All three policies hold 200 raids with 20 Box HP. This measures economy and maintenance, not human enjoyment.',fontsize=10)
    fig.savefig(out/'resource-curves.png',dpi=160);fig.savefig(out/'resource-curves.svg',metadata={'Date':None})
    svg=out/'resource-curves.svg';svg.write_text('\n'.join(line.rstrip() for line in svg.read_text().splitlines())+'\n');plt.close(fig)
    native=[]
    names=['short-normal','short-reduced','long-normal','long-reduced','ceiling-reduced','role-world-normal','standard-normal','normal-clock']
    required=set(names);seen=set()
    for name in names:
        report=locate(root,'native/'+name+'/report.json.gz','native/'+name+'/report.json','native-'+name+'/report.json')
        replay=locate(root,'native/'+name+'/native-replays.json.gz','native/'+name+'/native-replays.json','native-'+name+'/native-replays.json')
        if not report or not replay:continue
        meta=read(report);runs=read(replay);assert meta['build']['revision']==revision and not meta['build']['dirty'];seen.add(name)
        ticks=sum(r['elapsedTicks'] for run in runs for r in run['raids']);wall=sum(sum(run['waveWallSeconds']) for run in runs)
        assert meta['nativeRaids']==sum(len(run['raids']) for run in runs) and meta['nativeRuns']==len(runs)
        metrics=meta['metrics'];native.append({'pack':name,'raids':meta['nativeRaids'],'runs':meta['nativeRuns'],'safeReloads':sum(len(run['recoveries']) for run in runs),'interruptions':sum(len(run['interruptedRaids']) for run in runs),'terminalReloads':sum(bool(run['terminalRestored']) for run in runs),'meanWallMsPerRuleTick':1000*wall/ticks,'realTime':meta['realTime'],'peaks':{key:max(m[key] for m in metrics) for key in ['children','owned','motion','effects','actors','textures']}})
    legacy=[]
    for name in ['campaign-normal','campaign-reduced']:
        result=locate(root,'native/'+name+'/results.json.gz','native/'+name+'/results.json','native-'+name+'/results.json')
        replay=locate(root,'native/'+name+'/native-replays.json.gz','native/'+name+'/native-replays.json','native-'+name+'/native-replays.json')
        if result and replay:
            meta=read(result);runs=read(replay);assert meta['build']['revision']==revision and not meta['build']['dirty']
            legacy.append({'pack':name,'recipes':len(runs),'waves':sum(len(r['summaries']) for r in runs),'checks':len(meta['results']),'runs':runs,'results':meta})
    if args.final:assert required<=seen,('Missing final native packs',required-seen)
    presentation=[]
    for name in ['ui-normal','ui-reduced','expanded-normal','expanded-reduced','storage']:
        report=locate(root,'native/'+name+'/report.json.gz','native/'+name+'/report.json','native-'+name+'/report.json')
        if not report:continue
        meta=read(report);assert meta['build']['revision']==revision and not meta['build']['dirty']
        presentation.append({'pack':name,'checks':len(meta['checks']),'captures':len(meta.get('captures',[])),'cardViewportCases':len(meta.get('layouts',[])),'lateResultViewportCases':len(meta.get('lateResults',[]))})
    if args.final:assert len(legacy)==2 and len(presentation)==5
    data={'sourceRevision':revision,'content':groups['styles']['content'],'purePairedRaids':sum(c['pairedRaids'] for p in groups.values() for c in p['comparisons']),'pureRestores':sum(len(c['recoveries']) for p in groups.values() for c in p['comparisons']),'strategies':summary,'contracts':[{'label':r['label'],'phase':r['finalPhase'],'raids':len(r['raids']),'resources':r['resources'],'boxHp':r['heartHp'],'maxAftermathDefenders':max(x['creatures'] for x in r['raids'])} for r in groups['contracts']['runs']],'styles':[{'label':r['label'],'upgrades':r['upgrades'],**r['metrics']} for r in groups['styles']['runs']],'native':native,'nativeRecordedRaids':sum(r['raids'] for r in native),'safeReloads':sum(r['safeReloads'] for r in native),'interruptions':sum(r['interruptions'] for r in native),'terminalReloads':sum(r['terminalReloads'] for r in native),'legacyPacks':[{'pack':r['pack'],'recipes':r['recipes'],'waves':r['waves'],'checks':r['checks']} for r in legacy],'totalNativeRecordedRaidsAndWaves':sum(r['raids'] for r in native)+sum(r['waves'] for r in legacy),'plotting':{'library':'matplotlib','version':matplotlib.__version__,'source':'summarize.py','formats':['PNG','SVG','CSV']},'limits':['Headless Firefox Canvas with emulated viewports/touch and muted audio.','Aggregated timing includes rule update, rendering and driver overhead, excludes preparation and reload. It is not phone FPS.','Presentation peaks are aftermath samples, not a JavaScript heap/GPU-memory measurement.','No human enjoyment, natural pacing, real-phone performance or public release is claimed.']}
    data['presentation']=presentation
    timing=read(locate(root,'pure/timing.json.gz','timing.json'))
    assert timing['revision']==revision and not timing['dirty']
    data['frameRateComparison']={'cases':len(timing['checks']),'raidsAcrossAllVariants':sum(c['baselineRaids']+sum(v['raids'] for v in c['variants']) for c in timing['checks'])}
    data['environment']={'browser':legacy[0]['results']['browser'],'browserVersion':legacy[0]['results']['browserVersion'],'renderer':legacy[0]['results']['renderer'],'audio':'muted'} if legacy else {}
    (out/'metrics.json').write_text(json.dumps(data,indent=2)+'\n')
    print(json.dumps({'source':revision,'purePairedRaids':data['purePairedRaids'],'nativeRaids':data['nativeRecordedRaids'],'nativePacks':len(native),'output':str(out)}))

if __name__=='__main__':main()
