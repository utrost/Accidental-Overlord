#!/usr/bin/env python3
"""Check current documentation structure; gameplay is validated by behavior tests."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SCHEMAS = {
    'docs/browser-smoke-checklist.md': ['Scope', 'Before you start', 'Local preview', 'Mission contracts', 'Desktop keyboard', 'Pointer hover and focus', 'Click and drag digging', 'Mode changes', 'Compact controls and touch', 'Visual and combat readability', 'Balance and challenge replay', 'Console inspection', 'Record the result', 'Remote previews'],
    'docs/chapter-1-device-study.md': ['Before the session', 'Session steps', 'Evidence form', 'Completion criteria'],
    'docs/current-prototype.md': ['Playable now', 'Presentation and controls', 'Runtime and implementation', 'Validation and limits'],
}


def main():
    errors = []
    for name, required in SCHEMAS.items():
        path = ROOT / name
        if not path.is_file():
            errors.append(f'missing current document: {name}')
            continue
        text = path.read_text(encoding='utf-8')
        headings = set(re.findall(r'^## (.+)$', text, re.M))
        errors.extend(f'{name}: missing section {heading}' for heading in required if heading not in headings)
        if 'checklist' in name and not re.search(r'^- \[ \] ', text, re.M):
            errors.append(f'{name}: no unchecked result fields')
    for name in ['docs/development-guidelines.md', 'docs/current-prototype.md']:
        if 'browser-smoke-checklist.md' not in (ROOT / name).read_text(encoding='utf-8'):
            errors.append(f'{name}: missing smoke procedure link')
    if errors:
        print('\n'.join(errors))
        return 1
    print('Current documentation/checklist structure OK; historical prose is not a gate')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
