import { seedHash, seededNumber } from '../simulation/seededRandom';
import { activeOrdinance, ordinanceDefinitions } from '../simulation/villagePressure';
import type { GameState } from '../simulation/state';
import milestoneArt from './milestoneArt.json';

/** Cosmetic selection has its own stateless key; it never consumes gameplay streams. */
export function ruralNote(state: GameState): { jan: string; notice: string } {
  const report = state.battleLedger?.report, run = state.survival;
  if(state.phase==='game-over'&&state.delivery?.hp===0)return {jan:'Jan: “The first delivery complaint has arrived before the vegetables.”',notice:'Village notice: the delivery crate was destroyed. The original Box remains a separate required objective.'};
  if (state.phase === 'game-over') return { jan: 'Jan: “They have seized the vegetables. Naturally, no receipt.”', notice: 'Village notice: the root cellar has been classified as a former root cellar. Review the battle report before rebuilding.' };
  if (state.phase === 'run-won') return run?.retired
    ? { jan: 'Jan: “No dungeon here. Just an enthusiastically defended pantry.”', notice: 'Village notice: retirement accepted. The turnips remain private property.' }
    : { jan: 'Jan: “I should like to get back to farming now.”', notice: `Village notice: ${run ? `${state.stats.wavesSurvived} raids` : `${state.stats.wavesSurvived} waves`} held. The turnips have declined an interview.` };
  const quotes = ['“They keep calling it a dungeon. It is a root cellar with standards.”', '“I planted turnips. Apparently that was the opening move.”', '“A quiet harvest. That was the entire business plan.”'];
  if (report && report.boxBefore > report.boxAfter) quotes.push('“They have dented the box. Now they will call it historic.”', '“That was a perfectly ordinary lid before the heroic intervention.”');
  if (report?.defenses.some(d => d.lost)) quotes.push('“I asked for help with turnips. Now there is a bandage budget.”');
  if (report?.defenses.some(d => d.slows > 0)) quotes.push('“The goose has issued its own planning permission.”', '“Border control is being handled by someone with no respect for borders.”');
  if (report?.defenses.some(d => d.healing > 0)) quotes.push('“The mushrooms are handling occupational health.”');
  if (report?.defenses.some(d => d.kind === 'trap' && d.damage > 0)) quotes.push('“Pointy flooring. Finally, an honest contractor.”');
  if (report?.trapDisarms) quotes.push('“They inspected the floor and took offence at the point.”');
  if (report?.enemyHealing) quotes.push('“They brought someone to bless the burglary.”');
  if (report?.citations) quotes.push('“A root cellar. Now with official root-cellar paperwork.”');
  if (report?.lootStolen) quotes.push('“They called it treasure. It was the roof-repair money.”');
  if (run?.contract === 'scrap-shortage') quotes.push('“The scrap ran out. Remarkably, the complaints did not.”');
  if (run?.contract === 'small-crew') quotes.push('“Six beds. Any further applications go to the goose.”');
  if (run?.contract === 'split-cellar') quotes.push('“Apparently a second entrance is evidence of an organisation.”');
  const key = seedHash(`rural-note:${run?.seed ?? 'chapter'}:${run?.contract ?? 'incident'}:${state.wave}:${state.phase}`);
  const quote = quotes[Math.floor(seededNumber(key, 0) * quotes.length)];
  const ordinance = activeOrdinance(state), event = run?.nextEvent;
  const notice = ordinance ? `Village notice: ${ordinanceDefinitions[ordinance].label}. The committee insists this is for everyone’s convenience; PLAN lists the actual terms.`
    : run?.ordinance?.waived ? `Village notice: exemption stamped through raid ${run.ordinance.throughRaid}. The stamp remains the goose’s property.`
    : event?.id === 'inspection' ? 'Village notice: an inspection has been announced. Clipboards are to be treated as occupied hands, not harmless intentions.'
    : event?.id === 'complaint' && !event.resolved ? 'Village notice: a fence complaint awaits a response. The fence has declined to comment.'
    : event?.id === 'organized-raid' ? `Village notice: visitors have been directed to the ${event.entryId} entrance. No appointment was made with Jan.`
    : 'Village notice: Jan asks that all complaints be addressed to the outside of the cellar.';
  return { jan: `Jan: ${quote}`, notice };
}
export function milestoneIllustration(state: GameState) {
  if (state.phase === 'game-over') return undefined;
  if (state.phase === 'run-won') return milestoneArt.turnips;
  if (state.phase !== 'wave-complete' || state.wave === 0) return undefined;
  return state.survival?.restless || state.wave % 2 === 0 ? milestoneArt.paperwork : milestoneArt.repairs;
}
