import {tacticalKey,tacticalLayerIds,type TacticalLayer} from './tacticalLayers';
import { heroDefinitions } from '../content/heroes';
import type { HeroKind } from '../gameLogic';
import type { ModalView } from '../phaser/modalPresenter';
import type { MissionDefinition } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import { createPreparationPlan } from './preparationPlan';

export type TacticalLens = 'all' | 'off' | HeroKind;
export const tacticalLenses: readonly TacticalLens[] = ['all', 'off', 'fighter', 'thief', 'scout', 'inspector', 'priest', 'shieldbearer'];
export function isTacticalLens(value: string): value is TacticalLens { return tacticalLenses.includes(value as TacticalLens); }

export function createTacticalView(state: GameState, mission: MissionDefinition, lens: TacticalLens,layer:TacticalLayer='all'): ModalView {
  const preparing = state.phase === 'preparing' || state.phase === 'wave-complete';
  const plan = preparing ? createPreparationPlan(state, mission) : null;
  const routes = plan?.routes.filter(r => lens === 'all' || r.kind === lens) ?? [];
  const absentRole=plan&&lens!=='all'&&lens!=='off'&&!plan.routes.some(r=>r.kind===lens)?lens:null;
  const sections = [
    { title: 'Map key', lines: [
      ...(absentRole?[`No ${heroDefinitions[absentRole].label} is announced for this party. This retained filter shows no route; choose ALL ROUTES or another announced role.`]:[]),
      lens === 'off' ? 'Clean map: route lines and preparation labels are hidden. Tile inspection and placement previews remain available.' : 'Choose one intruder role to separate overlapping routes. Dots show the planned path; a hollow ring marks its first tile without current defender or armed-trap coverage.',
      ...tacticalKey,
      'Coverage is a snapshot of current posts and traps, not a damage or victory forecast. Guards need time to walk, support creatures do not attack, and Scouts disarm traps. Targets can change during a battle.',
      ...(!preparing ? ['Next-wave routes are available between waves. Current intruder inspection and gold escape routes remain available during combat.'] : []),
    ] },
    ...routes.map(r => ({ title: `${r.count} ${heroDefinitions[r.kind].label}${r.count > 1 ? 's' : ''} → ${r.objective}`, lines: [
      `Target ${r.target.row},${r.target.col} · ${Math.max(0, r.path.length - 1)} steps · ${r.covered}/${r.path.length} route tiles covered.`,
      r.firstGap ? `First uncovered tile: ${r.firstGap.row},${r.firstGap.col}. Inspect it before choosing a post.` : 'Every tile on this planned route has current coverage.',
    ] })),
  ];
  return {
    kind: 'view', closeLabel: 'Return to the cellar', title: 'Tactical map', subtitle: preparing ? `Next ${state.survival ? 'raid' : 'wave'} ${state.wave + 1}` : 'Survey the current cellar',
    navigation: [
      { id: 'tactical:all', label: 'ALL ROUTES', selected: lens === 'all' },
      { id: 'tactical:off', label: 'CLEAN MAP', selected: lens === 'off' },
      ...(plan?.routes.map(r => ({ id: `tactical:${r.kind}`, label: heroDefinitions[r.kind].label.toUpperCase(), selected: lens === r.kind })) ?? []),
      ...(absentRole?[{id:`tactical:${absentRole}`,label:`${heroDefinitions[absentRole].label.toUpperCase()} · 0`,selected:true}]:[]),
    ],
    sections, body: sections.flatMap(s => s.lines), buttonLabel: 'SHOW THIS MAP',
    actions: [
      ...tacticalLayerIds.map(id=>({id:`layer:${id}`,label:`${id===layer?'✓ ':''}SHOW ${id.toUpperCase()}${id==='all'?' LAYERS':''}`})),
      ...routes.flatMap(r => [
        ...(r.firstGap ? [{ id: `cellar:focus:${r.firstGap.row}:${r.firstGap.col}`, label: `INSPECT ${heroDefinitions[r.kind].label.toUpperCase()} GAP ${r.firstGap.row},${r.firstGap.col}` }] : []),
        { id: `cellar:focus:${r.target.row}:${r.target.col}`, label: `INSPECT ${heroDefinitions[r.kind].label.toUpperCase()} TARGET ${r.target.row},${r.target.col}` },
      ]),
      { id: 'maintenance:open', label: 'CHECK MAINTENANCE' },
    ],
  };
}
