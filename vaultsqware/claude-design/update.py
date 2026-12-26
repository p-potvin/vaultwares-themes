"""Adds what this folder owns to a copy of the live vaultsqware system: python update.py <live project folder> <out>.
The live system also holds hand edits, so it is read first and only these parts change: the chart tokens, the two text fonts'
names, a Charts section in the brand book, the icon count, bundle.css. The previews come from gen_charts.py, the bundle from build.mjs."""
import json
import re
import sys
from pathlib import Path

LIVE, OUT = Path(sys.argv[1]), Path(sys.argv[2]) / "project"
V = Path(__file__).resolve().parents[1]
src = (V / "vaultsqware.css").read_text(encoding="utf-8")
USE = {**{str(i): f"Name {i} in a chart: {n}. Always given in this order; 3:1 or more on console-raised." for i, n in enumerate(["iris", "coral", "teal", "ochre", "rose", "blue"], 1)},
       "other": '"Other" (a seventh name and on), and what is out of focus.', **{f"ramp-{i}": f"Amounts, step {i} of 5" + {1: ", the least.", 5: ", the most."}.get(i, ".") for i in range(1, 6)},
       "line": "Grid lines and axes. Decoration, never data."}
chart = [(k, re.search(rf"--vwsq-chart-{k}:\s*(#[0-9a-f]{{6}});", src)[1], u) for k, u in USE.items()]


def write(path, text):
    (OUT / path).parent.mkdir(parents=True, exist_ok=True)
    (OUT / path).write_text(text, encoding="utf-8", newline="\n")


def swap(text, old, new, n=1):
    assert text.count(old) >= 1, old
    return text.replace(old, new) if n == 0 else text.replace(old, new, n)


# tokens.json
t = json.loads((LIVE / "tokens.json").read_text(encoding="utf-8"))
have = {x["name"] for x in t["color"]["tokens"]}
new = [c for c in chart if f"chart-{c[0]}" not in have]
t["color"]["tokens"] += [{"name": f"chart-{k}", "value": {"regions": v}, "usage": u} for k, v, u in new]
OLD = {f: t["type"]["families"][f] for f in ("sans", "mono", "display")}
NEW = {"sans": '"Manrope", "Segoe UI", ui-sans-serif, system-ui, sans-serif', "mono": '"SUSE Mono", ui-monospace, SFMono-Regular, monospace', "display": '"Monofett", "SUSE Mono", monospace'}
t["type"]["families"].update(NEW)
FACES = {"Manrope Variable Font wght": ("Manrope", "200 800"), "SUSEMono Variable Font wght": ("SUSE Mono", "400 800")}
for f in t["type"]["fonts"]:
    if f["family"] in FACES:
        f["family"], f["weight"] = FACES[f["family"]]
write("tokens.json", json.dumps(t, ensure_ascii=False, indent=1) + "\n")

# tokens.css and api/tokens.md: the same changes in the served copies
css = (LIVE / "tokens.css").read_text(encoding="utf-8")
last = [x for x in t["color"]["tokens"] if not x["name"].startswith("chart-")][-1]["name"]
css = re.sub(rf"(  --{last}: [^\n]*\n)", lambda m: m[1] + "".join(f"  --chart-{k}: {v}; /* {u} */\n" for k, v, u in new), css, count=1)
for k in NEW:
    css = css.replace(OLD[k], NEW[k])
for a, (b, w) in FACES.items():
    css = re.sub(rf'font-family: "{a}";\n(  src: [^\n]*\n)  font-weight: [^\n]*;', lambda m: f'font-family: "{b}";\n{m[1]}  font-weight: {w};', css)
write("tokens.css", css)
md = (LIVE / "api/tokens.md").read_text(encoding="utf-8")
if new:
    md = re.sub(r"Palette ramps and brand — (\d+) tokens", lambda m: f"Palette ramps and brand — {int(m[1]) + len(new)} tokens", md)
    md = re.sub(r"(## Color.*?### Tokens \()(\d+)\)", lambda m: f"{m[1]}{int(m[2]) + len(new)})", md, count=1, flags=re.S)
    i = md.index("\n\n", md.index("| --- |", md.index("### Tokens (")))
    md = md[:i] + "".join(f"\n| `chart-{k}` | {v} | {u} |" for k, v, u in new) + md[i:]
for k in NEW:
    md = md.replace(OLD[k], NEW[k])
for a, (b, w) in FACES.items():
    md = md.replace(f"| {a} |", f"| {b} |").replace(f"({a}, 100 900)", f"({b}, {w})")
write("api/tokens.md", md)

# brand book
r = (LIVE / "README.md").read_text(encoding="utf-8")
icons = len(list((V / "icons/svg").glob("*.svg")))
head, mark, tail = r.partition("\n---\n")
head = re.sub(r"\(\d+ icons,", f"({icons} icons,", head)
charts = (V / "claude-design/charts.md").read_text(encoding="utf-8").strip()
if "## Charts" in head:
    head = re.sub(r"## Charts\n.*?(?=\n## )", lambda _: charts + "\n", head, flags=re.S)
else:
    head = swap(head, "\n## States & accessibility floor", "\n" + charts + "\n\n## States & accessibility floor")
write("README.md", head + mark + tail)

css = "\n".join((V / f).read_text(encoding="utf-8") for f in ("vaultsqware.css", "components.css"))
write("components/bundle.css", re.sub(r"@import[^\n]*\n", "", css))
print(f"{len(new)} chart tokens added; {icons} icons")
