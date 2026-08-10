#!/usr/bin/env python3
from pathlib import Path

path = Path('docs/inspector-bureaucrat-spike.md')
if not path.exists():
    raise SystemExit('Missing docs/inspector-bureaucrat-spike.md')

text = path.read_text(encoding='utf-8')
required = [
    '# Inspector/Bureaucrat Design Spike',
    '## Objective',
    '## Spawn condition',
    '## Consequence',
    '## Counterplay',
    '## Recommendation',
    'Recommendation: defer until after the five-wave vertical slice.',
    'Status: planned, not current.',
]
missing = [item for item in required if item not in text]
if missing:
    raise SystemExit('Inspector spike missing required text: ' + ', '.join(missing))
print('Inspector design spike OK')
