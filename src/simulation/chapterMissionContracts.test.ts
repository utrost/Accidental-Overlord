import { describe, expect, it } from 'vitest';
import { chapterMissionDefinitions } from './missions';
import contracts from '../../docs/chapter-1-mission-contracts.md?raw';
import doorDecision from '../../docs/door-lesson-decision.md?raw';
import persistenceDecision from '../../docs/persistence-decision.md?raw';
import challengeSurvivalSpike from '../../docs/challenge-survival-spike.md?raw';
import chapterOneReadabilityDogfood from '../../docs/playtest-notes/2026-09-05-chapter-1-readability-dogfood.md?raw';
import playerGuide from '../../docs/player-guide.md?raw';

const requiredContractFields = [
  '- **Target duration:**',
  '- **Starting situation:**',
  '- **Unlocked / foregrounded actions:**',
  '- **Wave/event shape:**',
  '- **Primary lesson:**',
  '- **Win condition:**',
  '- **Loss/failure joke:**',
  '- **Non-goals:**',
];

describe('Chapter 1 mission contract document', () => {
  it('documents every Chapter 1 mission placeholder in registry order', () => {
    const positions = chapterMissionDefinitions(1).map(mission => {
      const heading = `## ${mission.title}`;
      const position = contracts.indexOf(heading);
      expect(position, heading).toBeGreaterThanOrEqual(0);
      return position;
    });

    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('gives every mission the concrete fields needed before gameplay breadth', () => {
    for (const mission of chapterMissionDefinitions(1)) {
      const start = contracts.indexOf(`## ${mission.title}`);
      const next = contracts.indexOf('\n## ', start + 1);
      const section = contracts.slice(start, next === -1 ? undefined : next);

      for (const field of requiredContractFields) {
        expect(section, `${mission.title} missing ${field}`).toContain(field);
      }
    }
  });

  it('keeps the contracts aligned with the mission registry ids', () => {
    for (const mission of chapterMissionDefinitions(1)) {
      expect(contracts).toContain(`- **Mission id:** \`${mission.id}\``);
    }
  });

  it('records the first Door lesson decision before Mission 4 broadens the chapter', () => {
    expect(doorDecision).toContain('# Door Lesson Decision');
    expect(doorDecision).toContain('- **Decision:** Doors are delay valves, not specialist blockers or magic walls.');
    expect(doorDecision).toContain('- **Mission placement:** Door teaching remains Mission 5 (`door-with-aspirations`); Mission 4 should teach Inspectors first.');
    expect(doorDecision).toContain('- **First implementation rule:** closed Doors cost Materials, preserve a valid route, delay most early Fighters, and can be opened by Thieves or veteran Fighters.');
    expect(doorDecision).toContain('- **Explicit deferrals:** no keys, locks, ownership, repair workers, breach squads, or reinforced-door upgrade trees yet.');
  });

  it('records the Chapter 1 persistence decision before progress code exists', () => {
    expect(persistenceDecision).toContain('# Persistence Decision');
    expect(persistenceDecision).toContain('- **Decision:** defer save/progress persistence for Chapter 1 greybox builds.');
    expect(persistenceDecision).toContain('- **Smallest safe form if revisited:** a versioned localStorage record containing only completed mission ids and a schema version.');
    expect(persistenceDecision).toContain('- **Current mission-select behavior:** all implemented Chapter 1 missions remain selectable for playtest builds.');
    expect(persistenceDecision).toContain('- **Explicit non-goals:** no saved dungeons, mid-wave resume, campaign economy, cloud accounts, or cross-device sync in the current prototype.');
  });

  it('records the optional challenge/survival shape without forking mission infrastructure', () => {
    expect(challengeSurvivalSpike).toContain('# Challenge / Survival Spike');
    expect(challengeSurvivalSpike).toContain('- **Proposal:** `hold-20` is the first optional challenge shape.');
    expect(challengeSurvivalSpike).toContain('- **Infrastructure rule:** reuse mission/scenario contracts; do not create a parallel survival run system.');
    expect(challengeSurvivalSpike).toContain('- **Pacing rule:** no 100 manual button presses; use milestone screens every 5 waves if the mode grows longer.');
    expect(challengeSurvivalSpike).toContain('- **Explicit deferrals:** no daily seed, leaderboard, meta-progression, save/resume, procedural event deck, or 100-wave chronicle in this slice.');
  });

  it('records the Chapter 1 readability dogfood pass across selectable missions', () => {
    expect(chapterOneReadabilityDogfood).toContain('# Chapter 1 Readability Dogfood — 2026-09-05');
    expect(chapterOneReadabilityDogfood).toContain('## Target and build');
    expect(chapterOneReadabilityDogfood).toContain('## Mission selector smoke');
    expect(chapterOneReadabilityDogfood).toContain('## First-move readability by mission');
    expect(chapterOneReadabilityDogfood).toContain('## Findings');
    expect(chapterOneReadabilityDogfood).toContain('## Suggested next slice');
    for (const mission of chapterMissionDefinitions(1)) {
      expect(chapterOneReadabilityDogfood).toContain(`- ${mission.title}:`);
    }
  });

  it('keeps the player guide aligned with selectable Chapter 1 missions and the optional challenge', () => {
    expect(playerGuide).toContain('# Player Guide');
    expect(playerGuide).toContain('## Pick a mission');
    expect(playerGuide).toContain('save-free Chapter 1 + Challenge selector');
    for (const mission of chapterMissionDefinitions(1)) {
      expect(playerGuide).toContain(`**${mission.title}**`);
    }
    expect(playerGuide).toContain('**Hold Twenty, Unfortunately** — `hold-20`');
    expect(playerGuide).toContain('playable now through `START HOLD 20`');
    expect(playerGuide).toContain('no save games or persistent mission unlocks');
  });
});
