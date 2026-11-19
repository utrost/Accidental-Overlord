import { creatureDefinitions } from '../content/creatures';
import { effectiveCreature } from '../simulation/effectiveRules';
import { quoteTrapMaintenance } from '../simulation/maintenance';
import type { MissionUnlockedAction } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import type { ModalView } from '../phaser/modalPresenter';

export function createMaintenanceView(state: GameState, unlocked: readonly MissionUnlockedAction[], feedback?: string, confirm = false): ModalView {
  const quote = quoteTrapMaintenance(state);
  const preparing = state.phase === 'preparing' || state.phase === 'wave-complete';
  const wounded = state.creatures.filter(c => c.hp < effectiveCreature(state, c.kind).hp)
    .sort((a, b) => a.hp / effectiveCreature(state, a.kind).hp - b.hp / effectiveCreature(state, b.kind).hp || a.id.localeCompare(b.id));
  const canRearm = preparing && unlocked.includes('rearm-trap') && quote.tiles.length > 0 && state.resources.materials >= quote.materials;
  const sections = [
    ...(feedback ? [{ title: 'Work update', lines: [feedback] }] : []),
    { title: 'Trap work', lines: [
      `${quote.tiles.length} fired traps · ${quote.materials} Materials to rearm · ${state.resources.materials} Materials in store.`,
      quote.tiles.length ? `Work tiles: ${quote.tiles.map(p => `${p.row},${p.col}`).join(' · ')}.` : 'Every existing trap is armed.',
      state.resources.materials < quote.materials ? `Shortfall: ${quote.materials - state.resources.materials} Materials. Rearm individual traps from TRAP mode to prioritize a route.` : 'The whole job is paid at confirmation. There is no automatic rearming and no partial charge.',
      ...(!unlocked.includes('rearm-trap') ? ['Rearming is locked in the selected mission.'] : []),
      ...(!preparing ? ['Batch work is available between waves. Inspecting a tile does not change it.'] : []),
    ] },
    { title: 'Defender condition', lines: [
      `${wounded.length} wounded living defender${wounded.length === 1 ? '' : 's'}; ${state.creatures.length} currently in the cellar.`,
      ...wounded.map(c => `${creatureDefinitions[c.kind].label} at ${c.row},${c.col}: ${c.hp}/${effectiveCreature(state, c.kind).hp} HP.`),
      state.survival ? 'Fungus Tenders heal living allies during raids within open-path range. There is no between-raid healing. Move or dismiss defenders from POSTS; dismissal gives no refund.' : 'There is no between-wave healing. Review the next route before spending Loot on replacements.',
    ] },
  ];
  return {
    kind: 'planning', closeLabel: 'Return to the cellar', title: confirm ? 'Confirm trap maintenance' : 'Cellar maintenance',
    subtitle: confirm ? `Rearm ${quote.tiles.length} traps for ${quote.materials} Materials?` : 'Fix the route before welcoming more visitors.',
    sections, body: sections.flatMap(s => s.lines), buttonLabel: confirm ? 'CANCEL · KEEP MATERIALS' : 'RETURN TO THE CELLAR',
    actions: [
      ...(quote.tiles.length ? [{ id: confirm ? `maintenance:confirm:${quote.key}` : 'maintenance:review', label: confirm ? `PAY ${quote.materials} MATERIALS · REARM ${quote.tiles.length} TRAPS` : `REARM ALL FIRED TRAPS · ${quote.materials} MATERIALS`, disabled: !canRearm }] : []),
      ...quote.tiles.slice(0, 12).map(p => ({ id: `cellar:focus:${p.row}:${p.col}`, label: `INSPECT FIRED TRAP ${p.row},${p.col}` })),
      ...wounded.slice(0, 6).map(c => ({ id: `cellar:focus:${c.row}:${c.col}`, label: `INSPECT ${creatureDefinitions[c.kind].label.toUpperCase()} · ${c.hp} HP` })),
      ...(preparing && state.survival ? [{ id: 'survival:posts', label: 'MOVE / DISMISS DEFENDERS' }] : []),
      { id: 'battle:planning', label: 'BACK TO PLANNING' },
    ],
  };
}
