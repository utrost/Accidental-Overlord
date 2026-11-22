import {citationPaperwork} from './citationPaperwork';
import {defenderName} from './cellarCharacters';
import { personalitySections } from './cellarPersonality';
import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import type { ModalView } from '../phaser/modalPresenter';
import type { GameState } from '../simulation/state';
import type { DefenseContribution } from '../simulation/battleReport';

const signed = (value: number) => `${value >= 0 ? '+' : ''}${value}`;
const name = (state:GameState,d: DefenseContribution) => `${d.kind === 'trap' ? d.module==='spring'?'Spring Trap':d.module==='alarm'?'Alarm Trap':'Spike Trap' : creatureDefinitions[d.kind].label} at ${d.at.row},${d.at.col}${d.kind==='trap'?'':` · ${defenderName(state,{id:d.id,kind:d.kind})}`}`;
export type BattleReportFilter = 'overview' | 'losses' | 'support' | 'all' | 'recent' | 'timeline' | 'paperwork';
export const battleReportFilters: readonly BattleReportFilter[] = ['overview', 'losses', 'support', 'all', 'recent', 'timeline', 'paperwork'];
const hasOutput = (d: DefenseContribution) => Boolean(d.damage || d.healing || d.slows || d.materialsRecovered || d.activations);
function contributionLine(state:GameState,d: DefenseContribution): string {
  const details: string[] = [];
  if(d.activations)details.push(`${d.activations} ${d.module==='alarm'?'alarm':'spring'} activations (no damage)`);
  if(d.kind!=='fungus'&&d.kind!=='goose')details.push(`${d.damage} damage${d.upgradeDamage ? ` (${d.upgradeDamage} from spatial upgrades)` : ''}`, `${d.kills} finishing blows`);
  if (d.healing || d.kind==='fungus') details.push(`${d.healing} HP healed${d.networkHealing ? ` (${d.networkHealing} through the Lair network)` : ''}`);
  if (d.slows || d.kind==='goose') details.push(`${d.slows} slowing honks`);
  if (d.materialsRecovered) details.push(`${d.materialsRecovered} Materials reclaimed`);
  if(d.kind!=='trap'&&!d.lost)details.push(`${d.remainingHp} HP at report time`);
  return `${name(state,d)}: ${details.join(', ')}${d.lost ? ' · LOST' : ''}.`;
}
export function battleReportSummary(state: GameState): string[] {
  const r = state.battleLedger?.report;
  if (!r) return [];
  const after = r.outcome === 'active' ? state.resources : r.after;
  return [
    `${r.outcome === 'active' ? 'Battle so far' : 'Last battle'}: ${r.boxBefore - r.boxAfter ? `Box lost ${r.boxBefore - r.boxAfter} HP` : 'Box untouched'}; ${r.intruders.filter(h => h.status === 'defeated').length} defeated, ${r.intruders.filter(h => h.status === 'escaped').length} escaped; ${r.defenses.filter(d => d.lost).length} defenders lost${r.defenses.length===64?' among recorded participants':''}.`,
    ...(r.deliveryBefore!==undefined?[`Delivery crate: ${r.deliveryBefore} → ${r.deliveryAfter} HP during this battle. ${r.deliveryAfter===0?'Required delivery lost.':'Both crates must survive.'}`]:[]),
    `Battle economy: ${signed(after.loot - r.before.loot)} Loot, ${signed(after.materials - r.before.materials)} Materials, ${signed(after.rumor - r.before.rumor)} Rumor.`,
  ];
}
export function createBattleReportView(state: GameState, filter: BattleReportFilter = 'overview', options: {paused?: boolean} = {}): ModalView {
  const r = state.battleLedger?.report;
  if (!r) return { kind: 'planning', title: 'Battle report', subtitle: 'No raid recorded yet', body: ['Complete a wave to see damage sources, defender contributions and losses.'], buttonLabel: 'RETURN TO THE CELLAR' };
  const terminal = state.phase === 'game-over' || state.phase === 'run-won';
  const breakthroughs = r.intruders.filter(h => h.boxDamage > 0);
  const contributors = [...r.defenses].sort((a, b) => b.damage - a.damage || b.healing - a.healing || b.slows - a.slows || a.id.localeCompare(b.id));
  const quiet = contributors.filter(d => !hasOutput(d)).length;
  const selected = filter === 'losses' ? contributors.filter(d => d.lost)
    : filter === 'support' ? contributors.filter(d => d.kind === 'fungus' || d.kind === 'goose')
    : filter === 'overview' ? contributors.filter(hasOutput).slice(0, 6) : contributors;
  const totals = contributors.reduce((sum, d) => ({ damage: sum.damage + d.damage, healing: sum.healing + d.healing, slows: sum.slows + d.slows, materials: sum.materials + d.materialsRecovered }), { damage: 0, healing: 0, slows: 0, materials: 0 });
  const observations = [
    ...personalitySections(state).flatMap(s=>[s.title,...s.lines]),
    ...(state.delivery ? [`Delivery crate now ${state.delivery.hp}/${state.delivery.maximum} HP. The crate is a separate required objective; Box damage totals below refer only to the original Box.`] : []),
    ...(breakthroughs.length ? ['Intruders reached the Box. Review the announced entrance and the final approach; damage sources are listed below.'] : ['No Box damage was recorded in this battle.']),
    ...(r.trapDisarms ? [`Scouts disarmed ${r.trapDisarms} trap${r.trapDisarms === 1 ? '' : 's'}. Intercept Scouts before the trap or defend their escape route.`] : []),
    ...(r.timeline.some(e=>e.kind==='shield-blocked')?[`Shield protection prevented ${r.timeline.filter(e=>e.kind==='shield-blocked').reduce((n,e)=>n+(e.amount??0),0)} melee HP among retained timeline events. Flank or use traps; this is not damage credited to defenders.`]:[]),
    ...(r.enemyHealing ? [`Priests restored ${r.enemyHealing} enemy HP. An adjacent defender interrupts their healing.`] : []),
    ...(r.lootStolen ? [`Thieves took ${r.lootStolen} Loot. Guard Treasury and the way back to the entrance.`] : []),
    ...(r.citations ? [`Inspectors filed ${r.citations} citation${r.citations === 1 ? '' : 's'}. Guard evidence and intercept the return route.`] : []),
    ...(!totals.damage&&breakthroughs.length?['No defender or trap damage was recorded. Fungus Tenders and Geese provide support without attacking; pair them with Rats, Goblins or armed traps on the intruder route.']:[]),
    'Economy totals include rewards, theft, announced charges and any combat-time purchases. Preparation spending and exemptions are outside the total.',
    'Recorded contributions explain what happened; they do not predict the next battle. Low output can mean a quiet post, a short fight, or unreachable targets.',
    ...(r.defenses.length===64?['This bounded report records the first 64 defense participants. Additional participants are not listed.']:[]),
  ];
  const charges = r.levy.loot || r.levy.materials || r.complaintLevy || state.survival?.restless
    ? [`Announced charges at WAVE: ${r.levy.loot} Loot / ${r.levy.materials} Materials surplus levy; ${r.complaintLevy} Loot complaint levy. Paid preparation exemptions are outside this battle total.`] : [];
  const overview = [
    { title: 'What happened', lines: [...battleReportSummary(state), `Entrance ${r.entry.row},${r.entry.col}; ${(r.ticks / 60).toFixed(1)} simulated combat seconds. ${r.doorsOpened} Doors opened by intruders.`, ...charges] },
    ...(breakthroughs.length ? [{ title: 'Box damage sources', lines: breakthroughs.map(h => `${heroDefinitions[h.kind].label} ${h.id}: ${h.boxDamage} Box damage; ${h.status === 'active' ? 'still present when the Box fell' : h.status}.`) }] : []),
  ];
  const sections = filter==='paperwork'?[{title:'Optional citation paperwork · latest three retained filings',lines:citationPaperwork(state).length?citationPaperwork(state):['No retained evidence citations with recorded categories. No form is invented.']}]:filter === 'timeline' ? [{title:'Decisive event sequence · historical locations',lines:[
    'This is an ordered sequence, not proof that one event caused the next. Locations and times were recorded during combat; current occupants may differ. Times use the fixed simulation clock.',
    `${r.timelineDropped} earlier events omitted. Latest ${r.timeline.length}/${96} events retained for this battle only.`,
    ...(r.timeline.length?r.timeline.map(t=>`${(t.tick/60).toFixed(1)}s · #${t.sequence} · ${t.kind.replaceAll('-', ' ')}${t.module?` · ${t.module} module`:''}${t.actor?` · ${t.actor}`:''}${t.amount!==undefined?` · ${t.amount}${t.kind==='shield-blocked'?' HP prevented':t.kind==='trap-triggered'?' damage':t.kind==='evidence-inspected'?' Rumor':t.kind==='heart-damaged'||t.kind==='delivery-damaged'?' HP':''}`:''} · tile ${t.at.row},${t.at.col}.`):['No decisive events recorded yet.']),
  ]}] : filter === 'recent' ? [
    { title: 'Recent completed battles · up to 24', lines: [
      'Stores are measured at the end of each battle. Preparation purchases and income between battles can affect the next row; these are not per-battle profits.',
      ...(state.battleLedger?.recent.length ? [...state.battleLedger.recent].reverse().map(t => `${state.survival ? 'Raid' : 'Wave'} ${t.wave}: Box −${t.boxDamage} HP · ${t.lost} defenders lost · stores ${t.loot} Loot / ${t.materials} Materials · ${(t.ticks / 60).toFixed(1)} combat seconds.`) : ['No completed battles recorded yet. The active battle appears after it ends.']),
    ] },
  ] : [
    ...overview,
    ...(filter === 'overview' ? [{ title: 'Defense at a glance', lines: [
      `${totals.damage} damage · ${totals.healing} HP healed · ${totals.slows} slowing honks · ${totals.materials} Materials reclaimed.`,
      `${quiet} recorded participants had no attack, healing, honk or reclamation output. A quiet post is not proof that it was useless.`,
      ...(selected.length ? ['Showing up to six contributors by damage, then healing and honks. Use SUPPORT, LOSSES or ALL POSTS for the full picture.'] : []),
    ] }] : []),
    { title: `${filter === 'losses' ? 'Lost defenders' : filter === 'support' ? 'Support defenders' : filter === 'overview' ? 'Leading contributions' : 'All defense contributions'} · posts at first participation`, lines: selected.length ? selected.map(d=>contributionLine(state,d)) : [filter === 'losses' ? 'No recorded defenders were lost.' : filter === 'support' ? 'No support defenders participated.' : 'No defender attacks, healing, honks or trap damage recorded.'] },
    ...(filter === 'overview' ? [{ title: 'What to review', lines: observations }] : [{ title: 'Reading the posts', lines: ['Coordinates show the post at first participation. Inspect opens that tile in the current cellar; defenders may have moved or died since then.'] }]),
  ];
  return {
    kind: 'planning', closeLabel: 'Return to the cellar', title: `Battle report · ${state.survival ? 'raid' : 'wave'} ${r.wave}`,
    subtitle: r.outcome === 'active' ? `Snapshot at ${(r.ticks/60).toFixed(1)} combat seconds; ${options.paused?'combat is paused.':'the battle continues.'}` : r.outcome === 'held' ? 'The turnips held. Here is why.' : state.delivery?.hp===0 ? 'The delivery crate fell. The Box survived.' : 'The Box fell. Here is what reached it.',
    body: sections.flatMap(s => s.lines), sections, buttonLabel: 'RETURN TO THE CELLAR',
    navigation: battleReportFilters.map(id => ({ id: `battle:filter:${id}`, label: ({ overview: 'OVERVIEW', losses: 'LOSSES', support: 'SUPPORT', all: 'ALL POSTS', timeline:'TIMELINE', paperwork:'PAPERWORK', recent: state.survival ? 'RECENT RAIDS' : 'RECENT WAVES' })[id], selected: filter === id })),
    actions: [
      { id: terminal ? 'battle:results' : 'battle:planning', label: terminal ? 'BACK TO RESULTS' : 'PLAN THE NEXT DEFENSE' },
      ...(filter==='timeline'?r.timeline.map(t=>({id:`battle:event:${t.sequence}`,label:`SHOW #${t.sequence} · ${t.kind.replaceAll('-',' ').toUpperCase()} · ${(t.tick/60).toFixed(1)}s` })):[]),
      ...(filter === 'recent'||filter==='timeline'||filter==='paperwork' ? [] : (filter === 'overview' && !selected.length ? contributors : selected).slice(0, 6)).map(d => ({ id: `battle:focus:${d.at.row}:${d.at.col}`, label: `INSPECT ${name(state,d).toUpperCase()}` })),
      ...(state.phase === 'preparing' || state.phase === 'wave-complete' ? [{ id: 'maintenance:open', label: 'REVIEW MAINTENANCE' }] : []),
    ],
  };
}
