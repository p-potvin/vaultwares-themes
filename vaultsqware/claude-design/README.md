# vaultsqware in Claude Design

The published copy: https://claude.ai/artifact/Kc9zVRhZSw2HkJ7tnAiuQk (public). It also holds edits made there by hand, so it
is never rebuilt whole: `update.py` starts from the live files and changes only what this folder owns.

1. Save the live `project/tokens.json`, `tokens.css`, `api/tokens.md` and `README.md` in a folder.
2. `python update.py <that folder> <out>`: chart tokens, the two text fonts, the Charts section (`charts.md`), the icon count, `bundle.css`.
3. `python gen_charts.py <out>`: previews and notes of the ten charts and their frame; prints their names.
4. From `../../vaultnoir/preview`: `node ../../vaultsqware/claude-design/build.mjs <out> <vaultsqware> Vaultsqware <all component names>`.
5. Publish the changed files, then new icons, then the index (`project/design-system.json`), read again right before.
