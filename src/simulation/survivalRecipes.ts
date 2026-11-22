import {replaceTrapModule,type TrapModule} from './trapModules';
import {gossipOffer,commitGossip,projectOffer,purchaseProject,finishRestoration,type GossipDirection} from './cellarProjects';
import { applyDefenderManagement, type DefenderManagementCommand } from './defenderManagement';
import { createSurvivalRaidPlan } from './survivalPlanner';
import { expandCellar, type SectorId } from './cellarExpansion';
import { continueSurvival, retireSurvival, canContinueSurvival } from './extendedSurvival';
import type { SurvivalContractId } from '../content/survivalContracts';
import type { SurvivalUpgradeId } from '../content/survivalUpgrades';
import { payOrdinanceExemption } from './villagePressure';
import { respondToWorldEvent } from './worldEvents';
import { createCheckpoint, restoreCheckpoint } from './survivalCheckpoint';
/** Legal player recipes: no resource, health, wave or terrain injection. */
import { createSurvivalRun, survivalMission } from './survivalRun';
import { createRuntimeClock, startRuntimeWave, advanceRuntime, runtimeOptionsForMission } from './runtime';
import { applyUnlockedGameCommand } from './commands';
import { validatePlacement, type PlacementCommand } from './placement';
import { chooseSurvivalUpgrade } from './survivalUpgrades';
import { effectiveCapacity } from './effectiveRules';
import type { SimEvent } from './events';

export type SurvivalApproach = 'supported-defenders' | 'trap-investment' | 'guard-investment' | 'neglect';
export const SURVIVAL_SEED_PACK = ['turnips', 'quiet-cellar', 'seed-13'] as const;
export type SurvivalRecipeAction = {wave:number;module:TrapModule;at:{row:number;col:number}}|{wave:number;gossip:GossipDirection}|{wave:number;project:'invest'|'finish'}|{wave:number;wait:number} | { wave: number; command: PlacementCommand; createdId?:string } | { wave: number; upgrade: string } | {wave:number;management:DefenderManagementCommand} | {wave:number;world:'continue'|'restless'|'exemption'|'retire'|'respond'|SectorId};
export type ExtendedRecipeOptions={trapModule?:TrapModule;shieldPosts?:'front'|'flank';gossip?:GossipDirection;farm?:'invest'|'finish';maxRaids:number;captureMilestones?:boolean;specialization?:'reclamation'|'lone-watch'|'spore-network';contract?:SurvivalContractId;restless?:boolean;exemptions?:boolean;preferredUpgrades?:SurvivalUpgradeId[];sectors?:SectorId[];goose?:'near'|'far';restoreEvery?:number;ignoreEvents?:boolean;maintainUntil?:number;rearDefense?:boolean;reposition?:boolean;interceptor?:'near'|'far';ignoreOrganized?:boolean};
export function runSurvivalRecipe(
  seed: string,
  approach: SurvivalApproach,
  frameSeconds = 1 / 60,
  adapt = true,
  supportPlacement: 'normal' | 'near' | 'far' = 'normal',
  extended?:ExtendedRecipeOptions,
) {
  let state = createSurvivalRun(seed, extended?.contract),
    clock = createRuntimeClock(),
    options = runtimeOptionsForMission(survivalMission);
  const recoveries:number[]=[];
  const checkpoints:{wave:number;phase:string;text:string}[]=[];
  const actions: SurvivalRecipeAction[] = [],
    events: SimEvent[] = [],
    raids: {
      wave: number;
      heartHp: number;
      loot: number;
      materials: number;
      rumor: number;
      creatures: number;
      elapsedTicks: number;
      party: string[];
      offers: string[];
      entry:string;
      event:string;
      healed:number;
      slowed:number;
      boxDamage:number;
      defenderLosses:number;
    }[] = [];
  let nextId = 1;
  const settle = () => {
    actions.push({wave:state.wave,wait:3});
    advanceRuntime(state, clock, 3, options);
    while (clock.accumulator >= 1 / 60) advanceRuntime(state, clock, 0, options);
  };
  const execute = (command: PlacementCommand) => {
    if (!validatePlacement(state, command).ok) return false;
    const result = applyUnlockedGameCommand(state, command, survivalMission.initialUnlockedActions, {
      entityId: `rat-${nextId}`,
    });
    if (!result.ok) throw new Error(result.message);
    if(result.placedCreature)nextId++;
    actions.push({ wave: state.wave, command,...(result.placedCreature?{createdId:result.placedCreature.id}:{}) });
    settle();
    return true;
  };
  const supportTile = supportPlacement === 'far' ? { row: 1, col: 10 } : { row: 1, col: 3 };
  const room = (row: number, col: number) => execute({ type: 'place-room', room: 'lair', row, col });
  const rat = (row: number, col: number) => execute({ type: 'place-creature', creature: 'rat', row, col });
  const maintain = () => {
    if (approach === 'neglect' || extended?.shieldPosts&&state.wave>=7 || (extended?.maintainUntil!==undefined&&state.wave>=extended.maintainUntil)) return;
    if (supportPlacement !== 'normal' && state.wave > 0) return;
    if (state.wave === 0) {
      if (supportPlacement !== 'normal') {
        for (const col of [2, 3, 10]) execute({ type: 'dig', row: 1, col });
        room(1, 3);
        room(1, 10);
        execute({ type: 'place-creature', creature: 'fungus', ...supportTile });
        rat(0, 2);
        rat(0, 3);
        rat(1, 2);
        return;
      }
      if (extended?.specialization === 'lone-watch') {
        for (const col of [2,5,8]) { room(0,col); execute({type:'place-guard-zone',row:0,col}); rat(0,col); }
      } else if (extended?.specialization === 'spore-network') {
        for (const col of [3,4,5]) { execute({type:'dig',row:1,col}); room(1,col); }
        room(0,5); execute({type:'place-creature',creature:'fungus',...supportTile});
        for (const col of [4,5,6]) rat(0,col);
      } else if (approach === 'supported-defenders') {
        execute({ type: 'dig', row: 1, col: 3 });
        room(1, 3);
        room(0, 3);
        room(0, 4);
        execute({ type: 'place-creature', creature: 'fungus', ...supportTile });
        rat(0, 2);
        rat(0, 3);
        rat(0, 4);
      } else if (approach === 'trap-investment') {
        room(0, 4);
        room(0, 5);
        for (const col of [1, 2, 3]) execute({ type: 'place-trap', trap: 'spike-trap', row: 0, col });
        rat(0, 4);
        rat(0, 5);
        rat(0, 6);
      } else {
        execute({ type: 'dig', row: 1, col: 5 });
        room(0, 5);
        room(1, 5);
        execute({ type: 'place-guard-zone', row: 0, col: 5 });
        rat(0, 4);
        rat(0, 5);
        rat(1, 5);
      }
    }
    // A second support pocket after the midpoint pays for extra late-raid defenders.
    if (adapt && state.wave >= 6 && extended?.specialization !== 'lone-watch') {
      if (approach === 'trap-investment' && state.resources.materials < 6)
        for (const col of [4, 5, 6, 7, 8]) if (state.resources.materials < 8) execute({ type: 'dig', row: 1, col });
      room(0, 7);
      room(0, 8);
    }
    if (
      adapt &&
      approach === 'trap-investment' &&
      state.wave >= 6 &&
      state.survival!.upgrades.includes('salvaged-springs')
    )
      for (const col of [9, 10, 11]) execute({ type: 'place-trap', trap: 'spike-trap', row: 0, col });
    if (approach === 'trap-investment')
      for (let row = 0; row < state.traps.length; row++)
        for (let col = 0; col < state.traps[row].length; col++)
          if (state.traps[row][col]?.usesRemaining === 0) execute({ type: 'rearm-trap', row, col });
    const slots = extended?.specialization === 'lone-watch' ? [[0,2],[0,5],[0,8],[2,10],[5,10]] :
      approach === 'supported-defenders'
        ? [
            [0, 2],
            [0, 3],
            [0, 4],
            [0, 5],
            [0, 6],
            [0, 7],
            [0, 8],
          ]
        : approach === 'trap-investment'
          ? [
              [0, 4],
              [0, 5],
              [0, 6],
              [0, 7],
              [0, 8],
              [0, 9],
              [0, 10],
            ]
          : [
              [0, 4],
              [0, 5],
              [1, 5],
              [0, 6],
              [0, 7],
              [0, 8],
              [0, 9],
            ];
    if (approach === 'supported-defenders' && !state.creatures.some((c) => c.kind === 'fungus'))
      execute({ type: 'place-creature', creature: 'fungus', ...supportTile });
    if(extended&&state.wave>=6&&extended.specialization!=='lone-watch'){
      for(const col of [0,1,2,3,4,5]){execute({type:'dig',row:1,col});room(1,col);}
      for(const col of [2,3,4]){execute({type:'dig',row:2,col});room(2,col);}
      for(const col of [2,3,4])execute({type:'place-guard-zone',row:1,col});
      for(const col of [2,3])if(!state.creatures.some(c=>c.kind==='fungus'&&c.row===2&&c.col===col))execute({type:'place-creature',creature:'fungus',row:2,col});
      for(const [row,col] of [[1,1],[1,2],[1,3],[1,4]])rat(row,col);
    }
    if(extended?.interceptor&&state.wave>=6){for(const col of [0,9])execute({type:'dig',row:1,col});const col=extended.interceptor==='near'?0:9;rat(1,col);}
    if(extended?.goose&&state.wave>=3){
      for(const col of [2,9])execute({type:'dig',row:1,col});room(0,9);room(1,9);
      const at=extended.goose==='near'?{row:1,col:2}:{row:1,col:9};
      if(!state.creatures.some(c=>c.kind==='goose'))execute({type:'place-creature',creature:'goose',...at});
    }
    if(extended?.rearDefense!==false&&state.survival!.sectors.length){
      if(state.survival!.sectors.includes('east-store')){
        for(const row of [1,2])for(const col of [10,11,12]){execute({type:'dig',row,col});room(row,col);}
        for(const col of [10,11,12]){room(0,col);execute({type:'place-guard-zone',row:1,col});rat(0,col);rat(1,col);}
        if(!state.creatures.some(c=>c.kind==='fungus'&&c.row===2&&c.col===11))execute({type:'place-creature',creature:'fungus',row:2,col:11});
        execute({type:'dig',row:1,col:10});room(1,10);
        if(!state.creatures.some(c=>c.kind==='fungus'&&c.col===10))execute({type:'place-creature',creature:'fungus',row:1,col:10});
      }
      if(state.survival!.sectors.includes('south-burrow')){
        execute({type:'dig',row:11,col:11});room(11,11);room(11,10);room(12,10);room(13,10);room(14,10);
        if(!state.creatures.some(c=>c.kind==='fungus'&&c.row===11))execute({type:'place-creature',creature:'fungus',row:11,col:11});
        for(const row of [12,13,14]){execute({type:'dig',row,col:11});room(row,11);execute({type:'place-guard-zone',row,col:10});}
        if(!state.creatures.some(c=>c.kind==='fungus'&&c.row===13))execute({type:'place-creature',creature:'fungus',row:13,col:11});
        for(const row of [11,12,13,14,15]){rat(row,10);rat(row,11);}
      }
    }
    if (extended?.specialization === 'lone-watch' && adapt && state.wave >= 6) for (const row of [2,5]) { room(row,10); execute({type:'place-guard-zone',row,col:10}); }
    for (const [row, col] of slots) if (state.creatures.length < effectiveCapacity(state)) rat(row, col);
  };
  const consolidateDefense=()=>{
    if(!extended||extended.specialization==='lone-watch'||extended.reposition===false||state.wave<6)return;
    const entry=createSurvivalRaidPlan(state).entryId;
    if(entry!=='front'&&extended.rearDefense===false)return;
    const positions=entry==='south'?{
      rats:[[13,10],[14,11],[12,10],[13,11],[15,10],[15,11],[12,11],[14,10]],fungi:[[12,12],[13,12]],goose:[[14,12]],
    }:entry==='east'?{
      rats:[[0,12],[1,13],[0,11],[1,12],[0,10],[1,11],[0,13],[1,14]],fungi:[[2,12],[2,13]],goose:[[2,14]],
    }:{rats:[[0,2],[1,1],[1,2],[0,3],[1,3],[1,4],[0,4],[0,5]],fungi:[[2,3],[2,4]],goose:[[2,2]]};
    const area=entry==='south'?[[12,11],[12,12],[13,11],[13,12],[14,11],[14,12],[15,11],[15,12]]:entry==='east'?[[1,10],[1,11],[1,12],[1,13],[1,14],[2,11],[2,12],[2,13],[2,14]]:[[1,0],[1,1],[1,2],[1,3],[1,4],[1,5],[2,2],[2,3],[2,4]];
    for(const [row,col]of area){execute({type:'dig',row,col});room(row,col);}
    for(const [row,col]of positions.rats)execute({type:'place-guard-zone',row,col});
    for(const [kind,slots]of [['fungus',positions.fungi],['goose',positions.goose],['rat',positions.rats]] as const){
      if(kind==='goose'&&extended.goose==='far')continue;
      const candidates=state.creatures.filter(c=>kind==='rat'?(c.kind==='rat'||c.kind==='goblin'):c.kind===kind).sort((a,b)=>b.hp-a.hp||a.id.localeCompare(b.id));
      const assigned=new Set<string>();
      for(const [row,col]of slots){
        const occupant=state.creatures.find(c=>c.row===row&&c.col===col);
        if(occupant){if(occupant.home&&(Math.abs(occupant.row-occupant.home.row)+Math.abs(occupant.col-occupant.home.col)>occupant.home.radius)){const command:DefenderManagementCommand={type:'repost',id:occupant.id,to:{row,col}};if(applyDefenderManagement(state,command).ok){actions.push({wave:state.wave,management:command});settle();}}assigned.add(occupant.id);continue;}
        const c=candidates.find(c=>!assigned.has(c.id)&&!slots.some(([r,k])=>c.row===r&&c.col===k));
        if(!c)continue;
        const command:DefenderManagementCommand={type:'repost',id:c.id,to:{row,col}};
        if(applyDefenderManagement(state,command).ok){actions.push({wave:state.wave,management:command});assigned.add(c.id);settle();}
      }
    }
  };
  maintain();
  for (let raid = 1; raid <= (extended?.maxRaids??12); raid++) {
    settle();
    if(extended&&state.wave>=3){
      for(const sector of extended.sectors??[]){if(!state.survival!.sectors.includes(sector)&&expandCellar(state,sector).ok){actions.push({wave:state.wave,world:sector});maintain();}}
    }
    if(extended?.shieldPosts&&state.wave===7){
      // A paid, reproducible formation experiment; no terrain, HP or reserve injection.
      const selectedDamage=state.creatures.filter(c=>c.kind==='rat'||c.kind==='goblin').sort((a,b)=>b.hp-a.hp||a.id.localeCompare(b.id)).slice(0,4),selectedSupport=state.creatures.filter(c=>c.kind==='fungus').sort((a,b)=>b.hp-a.hp||a.id.localeCompare(b.id)).slice(0,2),selected=new Set([...selectedDamage,...selectedSupport].map(c=>c.id));
      for(const c of [...state.creatures])if(!selected.has(c.id)){const management={type:'dismiss' as const,id:c.id};if(!applyDefenderManagement(state,management).ok)throw Error('Experiment dismissal failed');actions.push({wave:state.wave,management});}
      for(const row of [2,3,4,5])for(const col of [9,11]){if(state.tiles[row][col].kind==='rock')execute({type:'dig',row,col});if(!state.rooms[row][col])room(row,col);}
      const positions=[...selectedDamage.map((c,i)=>({id:c.id,row:2+i,col:extended.shieldPosts==='front'?10:11})),...selectedSupport.map((c,i)=>({id:c.id,row:3+i,col:9}))];
      for(const p of positions){const management={type:'repost' as const,id:p.id,to:{row:p.row,col:p.col}};const r=applyDefenderManagement(state,management);if(!r.ok)throw Error(r.message);actions.push({wave:state.wave,management});settle();}
    }else consolidateDefense();
    if(extended?.shieldPosts&&state.wave===7&&extended.captureMilestones){const text=createCheckpoint(state,clock,nextId);if(!text)throw Error('Formation checkpoint rejected');checkpoints.push({wave:7,phase:state.phase,text});}
    if(extended?.trapModule)for(let row=0;row<state.traps.length;row++)for(let col=0;col<state.traps[row].length;col++){const trap=state.traps[row][col];if(trap&&(trap.module??'spike')!==extended.trapModule&&replaceTrapModule(state,{row,col},extended.trapModule).ok){actions.push({wave:state.wave,module:extended.trapModule,at:{row,col}});settle();}}
    if(extended?.ignoreOrganized&&state.survival!.nextEvent?.id==='organized-raid'){
      const entry=createSurvivalRaidPlan(state).entryId;
      for(const c of [...state.creatures])if(entry==='south'?c.row>=9:c.col>=9){const command:DefenderManagementCommand={type:'dismiss',id:c.id};if(applyDefenderManagement(state,command).ok)actions.push({wave:state.wave,management:command});}
    }
    if(extended&&!extended.ignoreEvents&&state.survival!.nextEvent?.id==='complaint'&&respondToWorldEvent(state).ok)actions.push({wave:state.wave,world:'respond'});
    if(extended?.exemptions&&state.survival!.restless&&payOrdinanceExemption(state).ok)actions.push({wave:state.wave,world:'exemption'});
    if(extended?.restoreEvery&&raid%extended.restoreEvery===0){
      const text=createCheckpoint(state,clock,nextId);if(!text)throw Error(`Checkpoint rejected at raid ${state.wave}`);
      const recovered=restoreCheckpoint(text);if(!recovered.ok)throw Error(recovered.message);state=recovered.state;clock=recovered.clock;nextId=recovered.nextCreatureId;recoveries.push(state.wave);
    }
    if(extended?.gossip){const offer=gossipOffer(state,extended.gossip);if(offer.ok){const r=commitGossip(state,extended.gossip,offer.signature);if(!r.ok)throw Error(r.message);actions.push({wave:state.wave,gossip:extended.gossip});}}
    if(extended?.farm){const offer=projectOffer(state);if(offer.ok){const r=purchaseProject(state,offer.signature);if(!r.ok)throw Error(r.message);actions.push({wave:state.wave,project:'invest'});}if(extended.farm==='finish'&&projectOffer(state).progress===3){const r=finishRestoration(state);if(!r.ok)throw Error(r.message);actions.push({wave:state.wave,project:'finish'});break;}}
    const plan = startRuntimeWave(state, clock, survivalMission);
    if (!plan) throw new Error('Unexpected milestone gate');
    let elapsed = 0;
    while (state.phase === 'wave-active' && elapsed < (extended?600:150)) {
      events.push(...advanceRuntime(state, clock, frameSeconds, options));
      elapsed += frameSeconds;
    }
    if (state.phase === 'wave-active') throw new Error(`Stuck raid ${raid}: ${seed}/${approach}`,{cause:{state,clock}});
    raids.push({
      wave: state.wave,
      heartHp: state.heartHp,
      ...state.resources,
      creatures: state.creatures.length,
      elapsedTicks: clock.elapsedTicks,
      party: plan.heroKinds,
      offers: [...state.survival!.pendingOffers],
      entry:state.survival!.committedRaid!.entryId,
      event:state.survival!.committedRaid!.eventId,
      boxDamage:state.battleLedger!.report.boxBefore-state.heartHp,defenderLosses:state.battleLedger!.report.defenses.filter(d=>d.lost).length,
      healed:events.filter(e=>e.type==='hero-healed').length,slowed:events.filter(e=>e.type==='hero-slowed').length,
    });
    if(extended?.captureMilestones&&[3,6,9,12,15,18,30,60,120,200,240].includes(state.wave)){
      const text=createCheckpoint(state,clock,nextId);if(!text)throw Error(`Milestone checkpoint rejected at raid ${state.wave}`);
      checkpoints.push({wave:state.wave,phase:state.phase,text});
    }
    if(canContinueSurvival(state)&&extended&&extended.maxRaids>12){const r=continueSurvival(state,extended.restless);if(!r.ok)throw Error(r.message);actions.push({wave:state.wave,world:extended.restless?'restless':'continue'});}
    if (state.phase === 'game-over' || state.phase === 'run-won') break;
    if(extended&&state.wave>=extended.maxRaids&&state.survival!.extended){const r=retireSurvival(state);if(!r.ok)throw Error(r.message);actions.push({wave:state.wave,world:'retire'});break;}
    if (state.survival!.pendingOffers.length) {
      const defaultPreference = approach === 'trap-investment'
          ? ['sharp-scrap', 'salvaged-springs', 'quiet-ledger']
          : approach === 'supported-defenders'
            ? ['stout-defenders', 'dry-bedding', 'guarded-burrow']
            : ['guarded-burrow', 'dry-bedding', 'stout-defenders'];
      const specializationPreferences = {
        reclamation: ['reclamation-club','sharp-scrap','salvaged-springs','quiet-ledger'],
        'lone-watch': ['lone-watch','stout-defenders','dry-bedding'],
        'spore-network': ['spore-network','guarded-burrow','stout-defenders','dry-bedding'],
      };
      const preference = extended?.preferredUpgrades ?? (extended?.specialization ? specializationPreferences[extended.specialization] : defaultPreference);
      const offers = state.survival!.pendingOffers;
      const upgrade = preference.find((id) => offers.includes(id as never)) ?? (state.resources.loot<state.resources.materials&&offers.includes('village-credit')?'village-credit':offers[0]);
      const result = chooseSurvivalUpgrade(state, upgrade);
      if (!result.ok) throw new Error(result.message);
      actions.push({ wave: state.wave, upgrade });
    }
    settle();
    maintain();
  }
  return {
    seed,
    version: state.survival!.version,
    layout: state.survival!.layout,
    approach,
    adapt,
    supportPlacement,
    actions,
    raids,
    finalPhase: state.phase,
    heartHp: state.heartHp,
    resources: state.resources,
    upgrades: state.survival!.upgrades,
    stats: state.stats,
    sectors:state.survival!.sectors,extended:state.survival!.extended,retired:state.survival!.retired,
    recoveries,
    checkpoints,
    inspections:events.filter(e=>e.type==='evidence-inspected'),
    escapes:events.filter(e=>e.type==='hero-escaped'),
    defeats:events.filter(e=>e.type==='hero-defeated'),
    priestHeals:events.filter(e=>e.type==='hero-healed'),
    gooseSlows:events.filter(e=>e.type==='hero-slowed'),
    eventHistory:state.survival!.eventHistory,
    specialization:extended?.specialization??null,contract:state.survival!.contract,restless:state.survival!.restless,battleLedger:state.battleLedger,
    ...(extended?.farm?{farmRestoration:state.survival!.farmRestoration??0,restorationEnding:state.survival!.restorationEnding??false}:{}),
    finalCheckpoint:createCheckpoint(state,clock,nextId),
    shieldBlocks:events.filter(e=>e.type==='shield-blocked'),
    trapsTriggered: events.filter((e) => e.type === 'trap-triggered'),
    healed: events.filter((e) => e.type === 'creature-healed'),
    spatialHits: events.filter((e) => e.type === 'hero-damaged' && (e.upgradeDamage ?? 0) > 0),
    arrivals: events.filter((e) => e.type === 'creature-attracted'),
    losses: events.filter((e) => e.type === 'creature-lost'),
  };
}
export function runSurvivalSeedPack() {
  return SURVIVAL_SEED_PACK.flatMap((seed) =>
    (['supported-defenders', 'trap-investment', 'guard-investment', 'neglect'] as const).map((approach) =>
      runSurvivalRecipe(seed, approach),
    ),
  );
}

/** Controls distinguish paid adaptations and healer position from a bare failure. */
export function runSurvivalControls() {
  return [
    runSurvivalRecipe('seed-3', 'supported-defenders', 1 / 60, false),
    runSurvivalRecipe('seed-2', 'trap-investment', 1 / 60, false),
    runSurvivalRecipe('seed-2', 'guard-investment', 1 / 60, false),
    runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, false, 'near'),
    runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, false, 'far'),
  ];
}
