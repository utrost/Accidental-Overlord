#!/usr/bin/env python3
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
CHECKLIST = ROOT / "docs" / "browser-smoke-checklist.md"
GUIDELINES = ROOT / "docs" / "development-guidelines.md"
PROTOTYPE = ROOT / "docs" / "current-prototype.md"

REQUIRED_SECTIONS = [
    "## Scope",
    "## Before you start",
    "## Local preview",
    "## Alice preview",
    "## Desktop keyboard",
    "## Pointer hover and focus",
    "## Click and drag digging",
    "## Mode changes",
    "## Compact controls and touch",
    "## Console inspection",
    "## Record the result",
]

REQUIRED_TERMS = [
    "http://localhost:5173/",
    "http://100.123.149.120:5174/",
    "SPACE",
    "D",
    "R",
    "S",
    "G",
    "T",
    "L",
    "P",
    "DIG",
    "RAT",
    "TRAP",
    "GUARD",
    "TRES",
    "LAIR",
    "PAN",
    "WAVE",
    "RESET",
    "console",
    "hover",
    "click",
    "drag",
    "compact",
]


def require(condition: bool, message: str, errors: list[str]) -> None:
    if not condition:
        errors.append(message)


def main() -> int:
    errors: list[str] = []
    require(CHECKLIST.exists(), "docs/browser-smoke-checklist.md is missing", errors)
    if CHECKLIST.exists():
        text = CHECKLIST.read_text(encoding="utf-8")
        for section in REQUIRED_SECTIONS:
            require(section in text, f"checklist missing section: {section}", errors)
        for term in REQUIRED_TERMS:
            require(term in text, f"checklist missing required term: {term}", errors)
        require("[ ]" in text, "checklist should use checkboxes", errors)

    for path in [GUIDELINES, PROTOTYPE]:
        text = path.read_text(encoding="utf-8") if path.exists() else ""
        require(
            "browser-smoke-checklist.md" in text,
            f"{path.relative_to(ROOT)} must link to docs/browser-smoke-checklist.md",
            errors,
        )

    if errors:
        print("Browser smoke checklist check failed:")
        print("\n".join(f"- {error}" for error in errors))
        return 1
    print("Browser smoke checklist OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
