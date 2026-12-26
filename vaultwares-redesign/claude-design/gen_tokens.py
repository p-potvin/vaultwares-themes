"""tokens.json, bundle.css, index.d.ts and the fonts of the VaultWares Redesign for Claude Design.

    python gen_tokens.py <out folder>
"""
import json
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
V = HERE.parent
S = Path(sys.argv[1]) / "project"
(S / "components").mkdir(parents=True, exist_ok=True)
(S / "fonts").mkdir(parents=True, exist_ok=True)

src = json.loads((V / "tokens.json").read_text(encoding="utf-8"))["colors"]
colours = [{"name": f"vwr-{k}", "value": {"console": v["console"], "paper": v["paper"]}, "usage": v["use"]} for k, v in src.items()]
css = (V / "redesign.css").read_text(encoding="utf-8")


def var(name):
    return re.search(rf"--vwr-{name}:\s*([^;]+);", css).group(1).strip()


def many(prefix, rows):
    return {"tokens": [{"name": f"vwr-{prefix}{n}", "value": var(prefix + n), "usage": u} for n, u in rows]}


MONO = [("latin-ext", re.search(r"latin-ext[^}]*unicode-range: ([^;]+)", (V / "fonts/fonts.css").read_text()).group(1)),
        ("latin", re.search(r"latin-wght[^}]*unicode-range: ([^;]+)", (V / "fonts/fonts.css").read_text()).group(1))]
fonts = [{"family": "Pridi", "file": "fonts/pridi-500.woff2", "weight": "500", "style": "normal"},
         {"family": "Pridi", "file": "fonts/pridi-600.woff2", "weight": "600", "style": "normal"},
         {"family": "Google Sans Flex", "file": "fonts/google-sans-flex-400-700.woff2", "weight": "400 700", "style": "normal"}]
fonts += [{"family": "JetBrains Mono", "file": f"fonts/jetbrains-mono-{s}-wght-normal.woff2", "weight": "100 800", "style": "normal", "unicodeRange": r} for s, r in MONO]


def style(name, var_name, lh, weight, usage, sample=None):
    s = {"name": name, "fontSize": var(var_name), "lineHeight": lh, "fontWeight": weight, "usage": usage}
    return {**s, "sample": sample} if sample else s


tokens = {
    "name": "VaultWares Redesign", "version": 1,
    "meta": {"source": "github", "repo": "p-potvin/vaultwares-themes", "package": "vaultwares-redesign",
             "paths": {"tokens": ["vaultwares-redesign/tokens.json"], "fonts": ["vaultwares-redesign/fonts"], "docs": ["vaultwares-redesign/README.md"]},
             "synced": "2026-12-26"},
    "color": {"themes": [{"id": "console", "name": "Console"}, {"id": "paper", "name": "Paper"}], "tokens": colours},
    "type": {"fonts": fonts,
             "families": {"title": '"Pridi", Georgia, serif', "text": '"Google Sans Flex", "Segoe UI", system-ui, sans-serif', "data": '"JetBrains Mono", ui-monospace, Consolas, monospace'},
             "groups": [
                 {"name": "Titles", "family": "title", "styles": [
                     style("title-xl", "title-xl", 1.06, 500, "One film, one book: the title of a title's page.", "The Lantern Coast"),
                     style("title-lg", "title-lg", 1.15, 500, "Page title."), style("title-md", "title-md", 1.15, 500, "Section title."),
                     style("title-sm", "title-sm", 1.15, 500, "Card, window and row titles; the app's name at 600.")]},
                 {"name": "Text", "family": "text", "styles": [
                     style("text-lg", "text-lg", 1.5, 400, "Descriptions and long reading."), style("text-md", "text-md", 1.5, 400, "Everything by default; 600 on buttons and tabs.", "Saved on this device, ready to watch offline."),
                     style("text-sm", "text-sm", 1.5, 400, "Second lines, chips, labels."), style("text-xs", "text-xs", 1.5, 500, "Badges, table heads, menu headings. Nothing smaller.")]},
                 {"name": "Data", "family": "data", "styles": [
                     style("data", "text-sm", 1.5, 400, "Numbers, dates, sizes, codes and logs. Digits line up.", "2h 04m   1,204   3.1 TB   26/12/2026")]}]},
    "spacing": many("space-", [("1", "Icon to word in small things."), ("2", "Between controls in a row."), ("3", "Inside rows and alerts."), ("4", "Inside menus, between cards."),
                               ("5", "Inside cards."), ("6", "Page margin on a computer."), ("7", "Between the sections of a page.")]),
    "radius": many("radius-", [("control", "Buttons, fields, chips, badges."), ("card", "Cards, menus, posters."), ("window", "Windows, sheets, the player."),
                               ("feature", "One large card on a public page, nowhere else."), ("pill", "Counts, the switch, progress bars.")]),
    "shadow": {"tokens": [{"name": "vwr-shadow", "value": {"console": var("shadow"), "paper": "0 12px 32px rgba(70, 55, 25, 0.18)"}, "usage": "Only what floats: menus, windows, toasts, tooltips."}]},
    "size": {"tokens": [{"name": f"vwr-{n}", "value": var(n), "usage": u} for n, u in [
        ("control", "Buttons and fields. 44px on a phone, 60px on a TV."), ("control-sm", "Small buttons on a computer."), ("row", "Table rows. 52px on a phone, 72px on a TV."),
        ("bar", "The top bar."), ("gutter", "Page margin. 16px on a phone, 64px on a TV."), ("poster", "Poster width. 124px on a phone, 230px on a TV."),
        ("icon", "Icons in controls."), ("ring", "The focus ring. 4px on a TV.")]]},
}
(S / "tokens.json").write_text(json.dumps(tokens, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")

tok = (V / "tokens.css").read_text(encoding="utf-8")
console, paper = re.findall(r"\{\n(.*?)\n\}", tok, re.S)
ground = re.search(r"  --vwr-ground:\n.*?;", console, re.S).group(0)
paper_ground = re.search(r"  --vwr-ground: .*?;", paper).group(0)
bundle = f"""/* VaultWares Redesign: base and components. The page's colours come from tokens.json; the two blocks below let one
   part of a page use the other ground (Paper inside an app, the player on a paper page). */
:root {{
{ground}
}}
:root[data-theme="paper"] {{
{paper_ground}
}}
body [data-theme="console"] {{
{console}
}}
body [data-theme="paper"] {{
{paper}
}}
""" + re.sub(r'@import url\("[^"]+"\);\n', "", css) + "\n" + (V / "components.css").read_text(encoding="utf-8")
assert "</style" not in bundle
(S / "components" / "bundle.css").write_text(bundle, encoding="utf-8", newline="\n")
for f in fonts:
    shutil.copy(V / f["file"], S / f["file"])
print(len(colours), "colours,", len(bundle), "bytes of css")
