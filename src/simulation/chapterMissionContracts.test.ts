import { describe, expect, it } from 'vitest';
import { chapterMissionDefinitions } from './missions';
import contracts from '../../docs/chapter-1-mission-contracts.md?raw';
import doorDecision from '../../docs/door-lesson-decision.md?raw';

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
});
