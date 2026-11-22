import type { GameState } from './state';
import {timelineKinds,TIMELINE_LIMIT} from './battleReport';
import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
/** Imported evidence is bounded independently of combat rules. */
export function validBattleLedger(value: unknown, state: GameState): boolean {
  const obj = (x: unknown): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && !Array.isArray(x));
  const num = (x: unknown, max = 1e9) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max;
  const point = (x: unknown) => obj(x) && Number.isInteger(x.row) && Number.isInteger(x.col) && num(x.row, state.tiles.length - 1) && num(x.col, state.tiles[0].length - 1);
  const resources = (x: unknown) => obj(x) && ['loot', 'materials', 'rumor'].every(k => num(x[k]));
  if (!obj(value) || !obj(value.report) || !Array.isArray(value.recent) || value.recent.length > 24) return false;
  const r = value.report;
  if (!Number.isInteger(r.wave) || r.wave !== state.wave || r.wave === 0 || !['held', 'lost'].includes(String(r.outcome)) || !point(r.entry) || !resources(r.before) || !resources(r.after)) return false;
  if ((r.outcome === 'lost') !== (state.phase === 'game-over') || r.boxAfter !== state.heartHp) return false;
  if (!['ticks', 'boxBefore', 'boxAfter', 'trapDisarms', 'doorsOpened', 'citations', 'lootStolen', 'enemyHealing'].every(k => num(r[k]))) return false;
  if (!num(r.boxBefore, 20) || !num(r.boxAfter, Number(r.boxBefore))) return false;
  if (!obj(r.levy) || !num(r.levy.loot) || !num(r.levy.materials) || !num(r.complaintLevy, 1)) return false;
  if (!Array.isArray(r.defenses) || r.defenses.length > 64 || !Array.isArray(r.intruders) || r.intruders.length > 10) return false;
  if(!Array.isArray(r.timeline)||r.timeline.length>TIMELINE_LIMIT||!Number.isSafeInteger(r.timelineDropped)||!num(r.timelineDropped))return false;
  let tick=0;for(let i=0;i<r.timeline.length;i++){const e=r.timeline[i];if(!obj(e)||e.sequence!==Number(r.timelineDropped)+i+1||!Number.isSafeInteger(e.tick)||!num(e.tick,Number(r.ticks))||Number(e.tick)<tick||!(timelineKinds as readonly unknown[]).includes(e.kind)||!point(e.at)||(e.actor!==undefined&&(typeof e.actor!=='string'||!/^[-a-zA-Z0-9_]{1,64}$/.test(e.actor)))||(e.amount!==undefined&&!num(e.amount)))return false;if(e.evidence!==undefined&&!(e.kind==='evidence-inspected'&&['trap','guard','treasury','lair'].includes(String(e.evidence))))return false;if(e.module!==undefined&&!(e.kind==='trap-triggered'&&['spike','spring','alarm'].includes(String(e.module))))return false;tick=Number(e.tick);}
  const ids = new Set<string>();
  for (const d of [...r.defenses, ...r.intruders]) {
    if (!obj(d) || typeof d.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(d.id) || ids.has(d.id) || !point(d.at) || !num(d.remainingHp, 100)) return false;
    ids.add(d.id);
  }
  for (const d of r.defenses) if (!obj(d) || !(d.kind === 'trap' || (typeof d.kind === 'string' && Object.hasOwn(creatureDefinitions, d.kind))) || typeof d.lost !== 'boolean' || !['damage', 'kills', 'healing', 'networkHealing', 'slows', 'materialsRecovered', 'upgradeDamage'].every(k => num(d[k])) || Number(d.upgradeDamage) > Number(d.damage) || Number(d.networkHealing) > Number(d.healing)) return false;
  for(const d of r.defenses)if(obj(d)&&((d.module!==undefined&&!(d.kind==='trap'&&['spike','spring','alarm'].includes(String(d.module))))||(d.activations!==undefined&&!(d.kind==='trap'&&num(d.activations)))))return false;
  for (const h of r.intruders) if (!obj(h) || typeof h.kind !== 'string' || !Object.hasOwn(heroDefinitions, h.kind) || !['active', 'defeated', 'escaped'].includes(String(h.status)) || !num(h.boxDamage, 20) || !num(h.damageTaken)) return false;
  if (r.intruders.reduce((sum, h) => sum + Number((h as Record<string, unknown>).boxDamage), 0) !== Number(r.boxBefore) - Number(r.boxAfter)) return false;
  let previous = 0;
  for (const t of value.recent) {
    if (!obj(t) || !Number.isInteger(t.wave) || !num(t.wave, Number(r.wave)) || Number(t.wave) <= previous || !['loot', 'materials', 'boxDamage', 'lost', 'ticks'].every(k => num(t[k]))) return false;
    previous = Number(t.wave);
  }
  return value.recent.length > 0 && previous === r.wave;
}
