#!/usr/bin/env python3
"""Theme migration sweep: maps old indigo/cyan palette -> new violet/electric-blue palette
per the uploaded reference design. Only theme tokens are mapped; crypto brand colors
(BTC orange, ETH blue, etc.) are left untouched."""

import os
import re

SRC = "/home/z/my-project/src"

# Exact-case hex mappings (theme colors only)
HEX_MAP = {
    # primary indigo family -> violet family
    "#4F46FF": "#6C5CE7",
    "#4f46ff": "#6C5CE7",
    "#6366F1": "#8B7CF7",
    "#6366f1": "#8B7CF7",
    "#A5B4FC": "#A99CFF",
    "#C7D2FE": "#C9C1FF",
    "#c7d2fe": "#C9C1FF",
    "#8B5CF6": "#9B8CFF",
    "#8b5cf6": "#9B8CFF",
    # greens -> mint
    "#22C55E": "#00D09C",
    "#22c55e": "#00D09C",
    "#4ADE80": "#00E5B0",
    # reds -> coral
    "#EF4444": "#FF4757",
    "#ef4444": "#FF4757",
    "#F87171": "#FF6B7A",
    "#FCA5A5": "#FF9AA4",
    # cyan -> electric blue
    "#06B6D4": "#4D9FFF",
    "#06b6d4": "#4D9FFF",
    "#22D3EE": "#74B9FF",
    # surfaces
    "#030712": "#0B0E17",
    "#060B18": "#0D1019",
    "#0A0F1E": "#151A28",
    "#0a0f1e": "#151A28",
    "#0d1425": "#1A2032",
    "#131a30": "#1E2536",
    "#1a2140": "#232A3E",
    # text shades
    "#64748B": "#8892A4",
    "#94a3b8": "#8892A4",
    "#94A3B8": "#8892A4",
    "#cbd5e1": "#B8C0CE",
    "#e2e8f0": "#D5DAE4",
}

# rgba mappings (old rgb -> new rgb)
RGBA_MAP = [
    # indigo 99,102,241 -> lavender 139,124,247
    (re.compile(r"rgba\(99,\s*102,\s*241,"), "rgba(139, 124, 247,"),
    (re.compile(r"rgba\(99,\s*102,\s*241,\s"), "rgba(139, 124, 247, "),
    # primary 79,70,255 -> violet 108,92,231
    (re.compile(r"rgba\(79,\s*70,\s*255,"), "rgba(108, 92, 231,"),
    (re.compile(r"rgba\(79,\s*70,\s*255,\s"), "rgba(108, 92, 231, "),
    # cyan 6,182,212 -> electric blue 77,159,255
    (re.compile(r"rgba\(6,\s*182,\s*212,"), "rgba(77, 159, 255,"),
    (re.compile(r"rgba\(6,\s*182,\s*212,\s"), "rgba(77, 159, 255, "),
    # app bg 3,7,18 -> 11,14,23
    (re.compile(r"rgba\(3,\s*7,\s*18,"), "rgba(11, 14, 23,"),
    # glass 15,23,42 -> card 21,26,40
    (re.compile(r"rgba\(15,\s*23,\s*42,"), "rgba(21, 26, 40,"),
    # popover 13,20,37 -> 26,32,50
    (re.compile(r"rgba\(13,\s*20,\s*37,"), "rgba(26, 32, 50,"),
    # muted 19,26,48 -> 30,37,54
    (re.compile(r"rgba\(19,\s*26,\s*48,"), "rgba(30, 37, 54,"),
    # shimmer 38,46,82 -> 44,52,88
    (re.compile(r"rgba\(38,\s*46,\s*82,"), "rgba(44, 52, 88,"),
]

SKIP_DIRS = {"node_modules", ".next"}
changed_files = []

for root, dirs, files in os.walk(SRC):
    dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
    for fname in files:
        if not fname.endswith((".tsx", ".ts", ".css")):
            continue
        path = os.path.join(root, fname)
        with open(path, "r", encoding="utf-8") as f:
            original = f.read()
        content = original
        for old, new in HEX_MAP.items():
            # word-boundary-ish: avoid matching inside longer hex strings
            content = re.sub(
                re.escape(old) + r"(?![0-9A-Fa-f])", new, content
            )
        for pattern, repl in RGBA_MAP:
            content = pattern.sub(repl, content)
        if content != original:
            with open(path, "w", encoding="utf-8") as f:
                f.write(content)
            changed_files.append(os.path.relpath(path, SRC))

print(f"Changed {len(changed_files)} files:")
for f in sorted(changed_files):
    print(f"  {f}")
