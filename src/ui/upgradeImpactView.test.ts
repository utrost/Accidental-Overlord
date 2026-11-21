import { describe,it,expect } from 'vitest';
import { createSurvivalRun } from '../simulation/survivalRun';
import { prepareSurvivalChoice } from '../simulation/survivalUpgrades';
import { createUpgradeImpact } from './upgradeImpactView';

describe('spatial upgrade candidate review',()=>{
 it('compares actual effective rules without mutating pending offers, units or streams',()=>{
  const s=createSurvivalRun('impact');s.wave=3;s.phase='wave-complete';prepareSurvivalChoice(s);
  s.survival!.pendingOffers=['lone-watch','spore-network','guarded-burrow'];
  s.guardZones[0][4]={row:0,col:4,radius:3,capacity:1};
  s.creatures.push({id:'r',kind:'rat',row:0,col:4,hp:8,cooldown:0,home:s.guardZones[0][4]!});
  const before=structuredClone(s),p=createUpgradeImpact(s,'lone-watch');
  expect(p).not.toBeNull();expect(p!.points.some(x=>x.label.includes('+2 damage'))).toBe(true);
  expect(p!.lines.join(' ')).toContain('Capacity');expect(s).toEqual(before);
  s.creatures.push({id:'nearby',kind:'rat',row:0,col:5,hp:8,cooldown:0});
  expect(createUpgradeImpact(s,'lone-watch')!.points.some(x=>x.label.includes('No isolated bonus'))).toBe(true);
 });
 it('rejects unavailable, already claimed, active or unknown previews',()=>{
  const s=createSurvivalRun('impact');expect(createUpgradeImpact(s,'sharp-scrap')).toBeNull();
  s.wave=3;s.phase='wave-complete';prepareSurvivalChoice(s);s.survival!.pendingOffers=['sharp-scrap'];
  expect(createUpgradeImpact(s,'sharp-scrap')).not.toBeNull();expect(createUpgradeImpact(s,'invented')).toBeNull();
  s.phase='wave-active';expect(createUpgradeImpact(s,'sharp-scrap')).toBeNull();
 });
});

describe('upgrade review boundaries',()=>{
 it('shows repeatable supplies again, with the real immediate grant, and rejects stale claimed offers',()=>{
  const s=createSurvivalRun('supplies');s.wave=6;s.phase='wave-complete';
  s.survival!.upgrades=['village-credit'];s.survival!.pendingOffers=['village-credit','loose-change','scrap-delivery'];
  const before=structuredClone(s),p=createUpgradeImpact(s,'village-credit');
  expect(p).not.toBeNull();expect(p!.lines.join(' ')).toContain(`Loot ${s.resources.loot} → ${s.resources.loot+3}`);
  expect(s).toEqual(before);s.survival!.claimedMilestones.push(6);
  expect(createUpgradeImpact(s,'village-credit')).toBeNull();
 });
 it('uses the combat Fungus path check for new, existing and blocked Lair reach',()=>{
  const s=createSurvivalRun('network');s.wave=3;s.phase='wave-complete';s.survival!.pendingOffers=['spore-network'];
  for(let col=1;col<=4;col++){s.tiles[0][col]={row:0,col,kind:'dug'};s.rooms[0][col]='lair';}
  s.creatures=[{id:'f',kind:'fungus',row:0,col:1,hp:8,cooldown:0},{id:'r',kind:'rat',row:0,col:4,hp:4,cooldown:0}];
  expect(createUpgradeImpact(s,'spore-network')!.points.find(p=>p.row===0&&p.col===4)?.label).toContain('New Fungus network reach');
  s.doors[0][3]={state:'closed'};
  expect(createUpgradeImpact(s,'spore-network')!.points.find(p=>p.row===0&&p.col===4)?.label).toContain('Outside Fungus range');
 });
});
