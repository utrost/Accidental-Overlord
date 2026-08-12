#!/usr/bin/env python3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOTE = ROOT / 'docs' / 'playtest-notes' / '2026-08-12-complete-loop-dogfood.md'
REQUIRED = [
    '# Complete Loop Dogfood Notes — 2026-08-12',
    '## Build',
    '## Run result',
    '## First confusion point',
    '## Readability notes',
    '## Balance notes',
    '## Audio notes',
    '## Bugs or suspected bugs',
    '## One thing to fix before the next run',
    'Result: won',
    'Audio off after mute smoke',
    'No browser console errors observed',
]


def main() -> int:
    if not NOTE.exists():
        print(f'Missing complete-loop dogfood note: {NOTE.relative_to(ROOT)}')
        return 1
    text = NOTE.read_text(encoding='utf-8')
    missing = [marker for marker in REQUIRED if marker not in text]
    if missing:
        print('Complete-loop dogfood note missing required markers:')
        for marker in missing:
            print(f'- {marker}')
        return 1
    print('Complete-loop dogfood note OK')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
