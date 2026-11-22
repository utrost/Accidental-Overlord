import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import type { HeroKind } from '../gameLogic';
import type { ModalView } from '../phaser/modalPresenter';
import { storybookAssets } from '../phaser/storybookAssets';
import { effectiveCapacity, effectiveCreature, effectiveFungusBudget, effectiveGooseBudget, runUpgradeEffect } from '../simulation/effectiveRules';
import { FUNGUS_SUPPORT } from '../simulation/fungusTender';
import { resolveRunUnlockedActions, type MissionDefinition } from '../simulation/missions';
import type { CreatureKind, GameState } from '../simulation/state';
import { GOOSE_CONTROL, PRIEST_SUPPORT } from '../simulation/territorialSupport';
import type { RosterGroup } from './unitRosterView';

const intruders: HeroKind[] = ['fighter', 'thief', 'scout', 'inspector', 'priest', 'shieldbearer'];
const defenders: CreatureKind[] = ['rat', 'goblin', 'fungus', 'goose'];

function intruderNotes(kind: HeroKind): string[] {
  switch (kind) {
    case 'shieldbearer': return ['Rumor Economy only, from raid 8; at most one per party. Visible facing follows its last actual step.', 'Protects itself and adjacent allies: frontal melee damage −1, minimum 1. No stacking; same-cell, side/rear attacks and traps bypass the shield. Closed Doors block protection.', 'Counterplay: flank from a side alcove or use traps. The shield does not turn to follow attackers.'];
    case 'fighter': return [
      'Goal: reach and damage the Turnip Box. A badly wounded Fighter can flee toward the entrance. Later Fighters can open Doors.',
      'Counterplay: cover the approach with living defenders and maintained traps. Leave an ordinary route to the Box; a closed Door is delay, not a complete defense.',
    ];
    case 'thief': return [
      `Goal: reach accessible Treasury, steal up to ${heroDefinitions.thief.stealLoot} Loot and escape. Without a reachable specialist target, the Box is the fallback. Thieves can open Doors.`,
      'Counterplay: defend the approach and escape route around valuables. Read the actual next-wave route before spending on bait.',
    ];
    case 'scout': return [
      'Goal: reach an armed trap, disarm it without taking its ordinary trap hit, then escape with notes. Without a reachable trap, the Box is the fallback.',
      'Counterplay: put a living defender beside the trap approach. More unattended traps alone do not stop a Scout.',
    ];
    case 'inspector': return [
      'Goal: reach accessible evidence, file a Rumor citation and escape. Without reachable evidence, the Box is the fallback.',
      'Counterplay: intercept the Inspector before the evidence tile, then cover the return route. Doors do not permanently imprison specialists.',
    ];
    case 'priest': return [
      `Support: heals wounded non-Priest party members within ${PRIEST_SUPPORT.range} open-path steps, ${PRIEST_SUPPORT.heal} HP per mend, up to ${PRIEST_SUPPORT.budget} HP per raid. Cannot heal itself or another Priest.`,
      'Counterplay: an adjacent living defender interrupts healing. Reach the Priest early; otherwise it can restore damage to the party. It advances toward the Box when it has no patient.',
    ];
  }
}

/** Reference only: no recruit, placement, reroll or domain mutation. */
export function createRoleGuideView(state: GameState, mission: MissionDefinition | null, group: RosterGroup): ModalView {
  const unlocked = new Set(mission ? resolveRunUnlockedActions(mission, state) : []);
  const terminal = state.phase === 'game-over' || state.phase === 'run-won';
  const introduction = [
    'Role reference, not a party forecast. NEXT WAVE shows who will arrive; UNITS shows actual living occupants and health. Intruder health grows with wave level and active village terms.',
    state.phase === 'wave-active' ? 'Combat is paused. Back and the live roster keep it paused; K / SPACE or RESUME continues.'
      : terminal ? 'The run has ended. Review roles, inspect survivors or return to RESULTS.' : 'Preparation continues at normal time. Reading this guide spends nothing and does not recruit or place units.',
  ];
  const sections: NonNullable<ModalView['sections']> = [{ title: 'Read the encounter', lines: introduction }];
  if (group === 'intruders') {
    for (const kind of intruders) sections.push({ title: heroDefinitions[kind].label,
      portrait: { path: storybookAssets[kind].path, alt: '' },
      lines: [...(kind === 'shieldbearer' ? [state.survival ? 'Mode: optional seeded role, from raid 8.' : 'Mode: not present in this incident.'] : kind === 'priest' ? [state.survival ? 'Mode: Rumor Economy role; check the actual announced party.' : 'Mode: Rumor Economy only; Priests do not appear in this mission.'] : []), ...intruderNotes(kind)] });
  } else {
    for (const kind of defenders) {
      const definition = effectiveCreature(state, kind);
      const support = kind === 'fungus' || kind === 'goose';
      const available = support ? Boolean(state.survival) && unlocked.has('place-support') : unlocked.has('place-creature');
      const stats = `Current maximum: ${definition.hp} HP · ${support ? 'no melee attack' : `base attack ${definition.damage} damage; situational bonuses are separate`}.`;
      let lines: string[];
      if (kind === 'goblin') lines = [
        'Arrival: passive attraction only; Goblins join through habitat appeal. There is no manual Goblin recruitment action.',
        unlocked.has('place-lair') && unlocked.has('place-guard-zone')
          ? 'Habitat: guarded Lair appeal can attract a Goblin after eligible nonfinal waves, with an open bed and shared capacity. Check the actual attraction preview; arrival is not guaranteed.'
          : 'Habitat: the required Lair/Guard tools are locked in this mission at present. The guide does not unlock them.',
        stats,
        `Use: keep intruders inside the Goblin’s assigned guard territory for +${creatureDefinitions.goblin.abilityTuning.guardAmbush.damageBonus} ambush damage. It has less health than a Rat; protect its post.`,
      ];
      else {
        const availability = available ? `Recruitment unlocked: ${definition.cost.loot ?? 0} Loot; requires a legal open tile and shared capacity.`
          : support && !state.survival ? 'Recruitment locked: this support role is available only in Rumor Economy.' : 'Recruitment locked in this mission at present.';
        const notes = kind === 'rat' ? [
          `Use: a nearby Rat ally can add +${creatureDefinitions.rat.abilityTuning.swarmBite.damageBonus} swarm damage. Wider junctions let more defenders engage than a narrow tile.`,
          'Tradeoff: an isolated guard upgrade rewards separation instead; inspect the current post and battle report for bonuses actually earned.',
        ] : kind === 'fungus' ? [
          `Support: stationary Lair healer. Next-raid budget ${effectiveFungusBudget(state)} healing HP; ${FUNGUS_SUPPORT.heal} HP per mend within ${FUNGUS_SUPPORT.range} open-path steps${runUpgradeEffect(state,'fungusLairRange') ? `, or ${runUpgradeEffect(state,'fungusLairRange')} through connected Lairs` : ''}. Cannot heal another Fungus or revive a lost defender.`,
          'Use: plant behind living damage defenders. Rock and closed Doors block healing. Budgets refill at raid start; waiting or reposting adds no healing.',
        ] : [
          `Support: fixed territory, ${GOOSE_CONTROL.range} open-path range and ${effectiveGooseBudget(state)} honks next raid. Each honk halves movement for ${GOOSE_CONTROL.duration}s; afterward the target has ${GOOSE_CONTROL.immunity}s honk immunity.`,
          'Use: pair with damage defenders at a crossing. Honks slow movement, not attacks; the Goose does no melee damage. Budgets refill at raid start.',
        ];
        lines = [availability, stats, ...notes];
      }
      sections.push({ title: definition.label, portrait: { path: storybookAssets[kind].path, alt: '' }, lines });
    }
    introduction.push(`Shared defender space: ${state.creatures.length}/${effectiveCapacity(state)} currently occupied. Support and passive arrivals use the same capacity.`);
  }
  return { kind: 'view', title: 'Cellar field guide', subtitle: mission?.title ?? 'Current cellar',
    closeLabel: state.phase === 'wave-active' ? 'Return to paused combat' : 'Return to the cellar',
    body: introduction, sections, sectionJump: true,
    navigation: [{ id: 'guide:intruders', label: 'INTRUDERS', selected: group === 'intruders' },
      { id: 'guide:defenders', label: 'DEFENDERS', selected: group === 'defenders' }, { id: 'roster:open', label: 'LIVE UNITS' }],
    buttonLabel: state.phase === 'wave-active' ? 'RETURN · KEEP PAUSED' : 'RETURN TO THE CELLAR',
    actions: [{ id: terminal ? 'battle:results' : 'battle:planning', label: terminal ? 'BACK TO RESULTS' : 'BACK TO PLANNING' }],
  };
}
