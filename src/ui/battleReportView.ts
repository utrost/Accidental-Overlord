import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import type { ModalView } from '../phaser/modalPresenter';
import type { GameState } from '../simulation/state';
import type { DefenseContribution } from '../simulation/battleReport';

const signed = (value: number) => `${value >= 0 ? '+' : ''}${value}`;
const name = (d: DefenseContribution) => `${d.kind === 'trap' ? 'Spike Trap' : creatureDefinitions[d.kind].label} at ${d.at.row},${d.at.col}`;
function contributionLine(d: DefenseContribution): string {
  const details = [`${d.damage} damage${d.upgradeDamage ? ` (${d.upgradeDamage} from spatial upgrades)` : ''}`, `${d.kills} finishing blows`];
  if (d.healing) details.push(`${d.healing} HP healed${d.networkHealing ? ` (${d.networkHealing} through the Lair network)` : ''}`);
  if (d.slows) details.push(`${d.slows} slowing honks`);
  if (d.materialsRecovered) details.push(`${d.materialsRecovered} Materials reclaimed`);
  return `${name(d)}: ${details.join(', ')}${d.lost ? ' · LOST' : ''}.`;
}
export function battleReportSummary(state: GameState): string[] {
  const r = state.battleLedger?.report;
  if (!r) return [];
  return [
    `${r.outcome === 'active' ? 'Battle so far' : 'Last battle'}: ${r.boxBefore - r.boxAfter ? `Box lost ${r.boxBefore - r.boxAfter} HP` : 'Box untouched'}; ${r.intruders.filter(h => h.status === 'defeated').length} defeated, ${r.intruders.filter(h => h.status === 'escaped').length} escaped; ${r.defenses.filter(d => d.lost).length} defenders lost${r.defenses.length===64?' among recorded participants':''}.`,
    `Battle economy: ${signed(r.after.loot - r.before.loot)} Loot, ${signed(r.after.materials - r.before.materials)} Materials, ${signed(r.after.rumor - r.before.rumor)} Rumor.`,
  ];
}
export function createBattleReportView(state: GameState): ModalView {
  const r = state.battleLedger?.report;
  if (!r) return { kind: 'planning', title: 'Battle report', subtitle: 'No raid recorded yet', body: ['Complete a wave to see damage sources, defender contributions and losses.'], buttonLabel: 'RETURN TO THE CELLAR' };
  const terminal = state.phase === 'game-over' || state.phase === 'run-won';
  const breakthroughs = r.intruders.filter(h => h.boxDamage > 0);
  const contributors = [...r.defenses].sort((a, b) => b.damage - a.damage || b.healing - a.healing || b.slows - a.slows || a.id.localeCompare(b.id));
  const observations = [
    ...(breakthroughs.length ? ['Intruders reached the Box. Review the announced entrance and the final approach; damage sources are listed below.'] : ['No Box damage was recorded in this battle.']),
    ...(r.trapDisarms ? [`Scouts disarmed ${r.trapDisarms} trap${r.trapDisarms === 1 ? '' : 's'}. Intercept Scouts before the trap or defend their escape route.`] : []),
    ...(r.enemyHealing ? [`Priests restored ${r.enemyHealing} enemy HP. An adjacent defender interrupts their healing.`] : []),
    ...(r.lootStolen ? [`Thieves took ${r.lootStolen} Loot. Guard Treasury and the way back to the entrance.`] : []),
    ...(r.citations ? [`Inspectors filed ${r.citations} citation${r.citations === 1 ? '' : 's'}. Guard evidence and intercept the return route.`] : []),
    'Economy totals include rewards, theft, announced charges and any combat-time purchases. Preparation spending and exemptions are outside the total.',
    'Recorded contributions explain what happened; they do not predict the next battle. Low output can mean a quiet post, a short fight, or unreachable targets.',
    ...(r.defenses.length===64?['This bounded report records the first 64 defense participants. Additional participants are not listed.']:[]),
  ];
  const charges = r.levy.loot || r.levy.materials || r.complaintLevy || state.survival?.restless
    ? [`Announced charges at WAVE: ${r.levy.loot} Loot / ${r.levy.materials} Materials surplus levy; ${r.complaintLevy} Loot complaint levy. Paid preparation exemptions are outside this battle total.`] : [];
  const sections = [
    { title: 'What happened', lines: [...battleReportSummary(state), `Entrance ${r.entry.row},${r.entry.col}; ${(r.ticks / 60).toFixed(1)} simulated combat seconds. ${r.doorsOpened} Doors opened by intruders.`, ...charges] },
    ...(breakthroughs.length ? [{ title: 'Box damage sources', lines: breakthroughs.map(h => `${heroDefinitions[h.kind].label} ${h.id}: ${h.boxDamage} Box damage; ${h.status === 'active' ? 'still present when the Box fell' : h.status}.`) }] : []),
    { title: 'Defense contributions · posts at first participation', lines: contributors.length ? contributors.map(contributionLine) : ['No defender attacks, healing, honks or trap damage recorded.'] },
    { title: 'What to review', lines: observations },
  ];
  return {
    kind: 'planning', closeLabel: 'Return to the cellar', title: `Battle report · ${state.survival ? 'raid' : 'wave'} ${r.wave}`,
    subtitle: r.outcome === 'active' ? `Snapshot at ${(r.ticks/60).toFixed(1)} combat seconds; the battle continues.` : r.outcome === 'held' ? 'The turnips held. Here is why.' : 'The Box fell. Here is what reached it.',
    body: sections.flatMap(s => s.lines), sections, buttonLabel: 'RETURN TO THE CELLAR',
    actions: [
      { id: terminal ? 'battle:results' : 'battle:planning', label: terminal ? 'BACK TO RESULTS' : 'PLAN THE NEXT DEFENSE' },
      ...contributors.slice(0, 6).map(d => ({ id: `battle:focus:${d.at.row}:${d.at.col}`, label: `INSPECT ${name(d).toUpperCase()}` })),
    ],
  };
}
