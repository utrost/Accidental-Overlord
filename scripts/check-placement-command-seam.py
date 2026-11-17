#!/usr/bin/env python3
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
MAIN = ROOT / "src" / "main.ts"
PLAYER_COMMAND = ROOT / "src" / "ui" / "playerPlacementCommand.ts"
PACKAGE = ROOT / "package.json"


def main() -> int:
    errors: list[str] = []
    main_text = MAIN.read_text(encoding="utf-8")

    apply_calls = len(re.findall(r"\bapplyPlayerPlacementCommand\(", main_text))
    if apply_calls != 1:
        errors.append(f"src/main.ts should call applyPlayerPlacementCommand exactly once through the player placement wrapper; found {apply_calls}")

    for method in ["digAt", "placeRat", "placeGuardZoneAt", "placeTrapAt", "placeRoomAt"]:
        if re.search(rf"private\s+{method}\b", main_text):
            errors.append(f"src/main.ts still has scene-local placement method {method}; route modes through executePlayerPlacementCommand")

    if not PLAYER_COMMAND.exists():
        errors.append("src/ui/playerPlacementCommand.ts is missing")

    package_text = PACKAGE.read_text(encoding="utf-8") if PACKAGE.exists() else ""
    if "check-placement-command-seam.py" not in package_text:
        errors.append("package.json check:docs must include scripts/check-placement-command-seam.py")

    if errors:
        print("Placement command seam check failed:")
        print("\n".join(f"- {error}" for error in errors))
        return 1
    print("Placement command seam OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
