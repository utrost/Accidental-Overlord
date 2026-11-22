import type {GameState} from '../simulation/state';
import type {MissionDefinition} from '../simulation/missions';
import type {GridPoint} from '../gameLogic';
import {getGuardZoneCoveredTiles} from './guardZoneView';
import {fungusSupportTiles} from '../simulation/fungusTender';
import {gooseTerritory} from '../simulation/territorialSupport';
import {createPreparationPlan} from './preparationPlan';
import type {TacticalLens} from './tacticalView';
export const tacticalLayerIds=['routes','territory','support','all'] as const;
export type TacticalLayer=typeof tacticalLayerIds[number];
export const tacticalKey=[
 'ROUTE: solid line with role letters F / T / S / I / P / B; a crossed hollow ring marks the first uncovered tile. Gold chevrons show current escape routes.',
 'TERRITORY: corner brackets with a short cross mark Guard Zone response area. This is geometric territory, not a promise that a defender can walk through a closed Door.',
 'SUPPORT: + inside a hollow circle shows Fungus healing reach; double hollow circles show Goose slowing reach. Open paths and closed Doors use the actual support rules. Preparation budgets refill at raid start; an active depleted unit has no available support.',
 'Ground symbols draw above furnishings and below units/HP. Depth: terrain and props, territory/support, routes, map labels, upgrade preview, selected tile. Symbols stack; isolate a layer for crowded cells. Coverage is not a damage or victory forecast.',
];
export function createTacticalLayers(state:GameState,mission:MissionDefinition|null,lens:TacticalLens,layer:TacticalLayer) {
 const territory=new Map<string,GridPoint>(),support=new Map<string,GridPoint&{kind:'heal'|'slow'}>();
 const enabled=lens!=='off';
 if(enabled&&(layer==='territory'||layer==='all'))for(const zone of state.guardZones.flat())if(zone)for(const p of getGuardZoneCoveredTiles(zone,zone.radius,state.tiles.length,state.tiles[0].length))if(state.tiles[p.row][p.col].kind!=='rock')territory.set(`${p.row},${p.col}`,p);
 if(enabled&&(layer==='support'||layer==='all')&&state.survival)for(const c of state.creatures) {
  if(state.phase==='wave-active'&&!c.supportRemaining)continue;
  const points=c.kind==='fungus'?fungusSupportTiles(state,c):c.kind==='goose'?gooseTerritory(state,c):[];
  for(const p of points){const kind=c.kind==='fungus'?'heal':'slow';support.set(`${kind}:${p.row},${p.col}`,{...p,kind});}
 }
 const routes=enabled&&(layer==='routes'||layer==='all')&&mission&&['preparing','wave-complete'].includes(state.phase)?createPreparationPlan(state,mission).routes.filter(r=>lens==='all'||r.kind===lens):[];
 return {routes,territory:[...territory.values()],support:[...support.values()]};
}
