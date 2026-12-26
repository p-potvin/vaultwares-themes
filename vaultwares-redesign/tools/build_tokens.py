"""VaultWares Redesign colours: console (dark) and paper, each checked against WCAG AA.

    python tools/build_tokens.py

Writes ../tokens.css and ../tokens.json and prints the contrast table. A pair under its target stops the build.
The violet is michael's pick of Sat, 26 Dec 2026: orchid to blue, on a ground lighter than the old aubergine.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# name: (console, paper, what it is for)
COLOURS = {
    "bg": ("#181227", "#f5f1e8", "Flat page ground. Console pages paint the ground gradient over it."),
    "ground-from": ("#1f1831", "#f5f1e8", "Ground gradient, top."),
    "ground-to": ("#141024", "#f5f1e8", "Ground gradient, bottom."),
    "sunken": ("#110c1e", "#ece5d8", "Fields, tracks, the inside of wells."),
    "surface": ("#251d3a", "#fcfaf5", "Cards, dialogs, menus."),
    "raised": ("#352b52", "#ece5d8", "Quiet buttons, selected rows, chips that are on. The worst flat ground text is checked on."),
    "hover": ("#42366a", "#e2d9c8", "Hover on raised things."),
    "line": ("#392f56", "#ddd4c3", "Dividers and card edges."),
    "line-strong": ("#786aa6", "#877a63", "Edges of fields and quiet buttons: 3:1 on the surfaces they sit on."),
    "text": ("#ede6fb", "#161320", "Reading text."),
    "title": ("#ffffff", "#161320", "Titles."),
    "muted": ("#c6bae8", "#5c5347", "Secondary text: dates, durations, captions."),
    "faint": ("#978ac0", "#857a69", "Placeholders, disabled things, decoration: 3:1, never text someone must read."),
    "violet": ("#e2c2ff", "#6a3aa8", "Violet as text or a mark: links, the chosen tab, checked controls, the progress bar."),
    "violet-from": ("#e7bdf7", "#7b3fae", "Main button gradient, start (orchid)."),
    "violet-to": ("#b5a0ff", "#5546b8", "Main button gradient, end (blue)."),
    "on-violet": ("#160e26", "#ffffff", "Label on the main button."),
    "violet-soft": ("rgba(214, 178, 255, 0.16)", "rgba(106, 58, 168, 0.10)", "Tint behind something chosen."),
    "focus": ("#f3e3ff", "#6a3aa8", "The 2px focus ring; 4px on a TV."),
    "gold": ("#e6b85c", "#7a5400", "Identity only: the app's name, the logo, ratings. Never a button."),
    "success": ("#7be884", "#1c6b2a", "Done, connected. Always with a word or an icon."),
    "info": ("#74dcff", "#0b5f80", "Working, neutral news. Always with a word or an icon."),
    "warning": ("#f5c566", "#7d4e00", "Needs a look. Always with a word or an icon."),
    "danger": ("#ff9aa5", "#a81f31", "Failed, or destroys something. Always with a word or an icon."),
    "success-soft": ("rgba(123, 232, 132, 0.14)", "rgba(28, 107, 42, 0.10)", "Tint behind success."),
    "info-soft": ("rgba(116, 220, 255, 0.14)", "rgba(11, 95, 128, 0.10)", "Tint behind info."),
    "warning-soft": ("rgba(245, 197, 102, 0.14)", "rgba(125, 78, 0, 0.10)", "Tint behind a warning."),
    "danger-soft": ("rgba(255, 154, 165, 0.14)", "rgba(168, 31, 49, 0.10)", "Tint behind an error."),
    "media": ("#0a0713", "#0a0713", "Behind pictures and video, the same on both grounds."),
    "on-media": ("#f7f2ff", "#f7f2ff", "Text and icons over pictures, the same on both grounds."),
    "media-scrim": ("rgba(10, 7, 19, 0.78)", "rgba(10, 7, 19, 0.78)", "Behind text over a picture."),
    "scrim": ("rgba(12, 8, 22, 0.74)", "rgba(22, 19, 32, 0.52)", "Behind a dialog."),
}
GLOW_ORCHID = ("#d696eb", 0.30)     # the ground's two glows, at their brightest
GLOW_BLUE = ("#788cff", 0.22)


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(h):
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (f(v / 255) for v in rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)


def over(top, a, ground):
    return "#" + "".join(f"{round(x * a + y * (1 - a)):02x}" for x, y in zip(rgb(top), rgb(ground)))


def tint(soft, ground):
    r, g, b, a = (float(v) for v in soft[5:-1].split(","))
    return over(f"#{int(r):02x}{int(g):02x}{int(b):02x}", a, ground)


def check():
    bad, rows = [], []
    for i, theme in enumerate(("console", "paper")):
        c = {k: v[i] for k, v in COLOURS.items()}
        glow = over(*GLOW_ORCHID, c["ground-from"]) if theme == "console" else c["bg"]
        blue = over(*GLOW_BLUE, c["ground-to"]) if theme == "console" else c["bg"]
        flat = {"bg": c["bg"], "surface": c["surface"], "raised": c["raised"], "sunken": c["sunken"], "orchid glow": glow, "blue glow": blue}
        tests = [(n, flat, 4.5) for n in ("text", "title", "muted", "violet")]
        tests += [("gold", {k: v for k, v in flat.items() if k != "raised"}, 4.5), ("faint", {k: flat[k] for k in ("bg", "surface", "sunken")}, 3),
                  ("focus", flat, 3), ("line-strong", {k: flat[k] for k in ("surface", "sunken", "bg")}, 3),
                  ("on-violet", {"violet-from": c["violet-from"], "violet-to": c["violet-to"]}, 4.5),
                  ("on-media", {"scrim over white": tint(c["media-scrim"], "#ffffff")}, 4.5),
                  ("text", {"hover": c["hover"], "violet tint": tint(c["violet-soft"], c["surface"])}, 4.5),
                  ("violet", {"violet tint": tint(c["violet-soft"], c["surface"])}, 4.5)]
        for s in ("success", "info", "warning", "danger"):
            tests.append((s, {"bg": c["bg"], "surface": c["surface"], "raised": c["raised"], "its tint": tint(c[s + "-soft"], c["surface"])}, 4.5))
        for name, grounds, need in tests:
            worst = min(grounds, key=lambda g: ratio(c[name], grounds[g]))
            r = ratio(c[name], grounds[worst])
            rows.append((theme, name, worst, round(r, 2), need))
            if r < need:
                bad.append(f"{theme}: {name} on {worst} is {r:.2f}, needs {need}")
    return rows, bad


rows, bad = check()
print("\n".join(f"{t:8}{n:13}{w:18}{r:6}  (needs {k})" for t, n, w, r, k in rows))
if bad:
    sys.exit("\n".join(["", *bad]))


def block(i):
    return "\n".join(f"  --vwr-{k}: {v[i]};" for k, v in COLOURS.items())


def glow(c, a):
    return "rgba({}, {}, {}, {})".format(*rgb(c), a)


(ROOT / "tokens.css").write_text(f"""/* VaultWares Redesign colours: GENERATED by tools/build_tokens.py, do not edit by hand.
   Console is the default. Put data-theme="paper" on a document (or on one block) for the paper ground. */

:root, [data-theme="console"] {{
{block(0)}
  --vwr-ground:
    radial-gradient(circle at 8% 0, {glow(*GLOW_ORCHID)}, transparent 38rem),
    radial-gradient(circle at 95% 100%, {glow(*GLOW_BLUE)}, transparent 40rem),
    linear-gradient(var(--vwr-ground-from), var(--vwr-ground-to));
}}

[data-theme="paper"] {{
{block(1)}
  --vwr-ground: radial-gradient(circle at 16% 0, rgba(214, 164, 65, 0.14), transparent 28rem), var(--vwr-bg);
}}
""", encoding="utf-8", newline="\n")
(ROOT / "tokens.json").write_text(json.dumps({"name": "VaultWares Redesign", "version": "1.0.0", "colors": {
    k: {"console": v[0], "paper": v[1], "use": v[2]} for k, v in COLOURS.items()}}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
print(len(COLOURS), "colours, every pair passes")
