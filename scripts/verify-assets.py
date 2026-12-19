#!/usr/bin/env python3
"""Verify that the bundled assets referenced by the app actually exist.

Usage:
    python3 scripts/verify-assets.py

Checks:
    1. Counts bundled MP3 files in assets/audio/ (expected: 628).
    2. Extracts `assets/audio/<name>.mp3` references from JS/HTML sources
       and reports any that are missing on disk.
    3. Flags stray non-MP3 files left in assets/audio/ (e.g. debug .aiff).

Exits with a non-zero status when problems are found, so it can be wired
into CI later.
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "assets" / "audio"
EXPECTED_MP3 = 628
SOURCE_GLOBS = ["assets/js/*.js", "assets/js/*.compat.js", "index.html", "classroom.html"]

audio_ref_re = re.compile(r"assets/audio/[A-Za-z0-9_.-]+\.mp3")


def main() -> int:
    problems: list[str] = []

    if not AUDIO_DIR.is_dir():
        print("ERROR: audio directory not found:", AUDIO_DIR)
        return 1

    mp3s = sorted(p.name for p in AUDIO_DIR.glob("*.mp3"))
    others = sorted(p.name for p in AUDIO_DIR.iterdir() if p.is_file() and not p.name.endswith(".mp3"))

    print(f"Bundled MP3 files: {len(mp3s)} (expected {EXPECTED_MP3})")
    if len(mp3s) != EXPECTED_MP3:
        problems.append(f"MP3 count mismatch: {len(mp3s)} != {EXPECTED_MP3}")
    if others:
        problems.append(f"Stray non-MP3 files in assets/audio/: {others}")

    referenced: set[str] = set()
    for pattern in SOURCE_GLOBS:
        for path in ROOT.glob(pattern):
            text = path.read_text(encoding="utf-8", errors="ignore")
            referenced.update(audio_ref_re.findall(text))

    missing = sorted(ref for ref in referenced if not (ROOT / ref).exists())
    print(f"Referenced audio files: {len(referenced)}; missing on disk: {len(missing)}")
    for ref in missing[:20]:
        print("  MISSING:", ref)
    if len(missing) > 20:
        print(f"  ... and {len(missing) - 20} more")
    if missing:
        problems.append(f"{len(missing)} referenced audio file(s) missing")

    if problems:
        print("\nFAILED:")
        for p in problems:
            print("  -", p)
        return 1

    print("\nOK: all bundled assets are consistent.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
