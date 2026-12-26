# VaultWares Redesign in Claude Design

The published copy: https://claude.ai/artifact/Nwzmz3Yu6bdUjvtz89vmcF (private to the operator until shared). The June 2026 board stays untouched as an archive.

| Claude Design file | Built from |
|---|---|
| `project/tokens.json`, `components/bundle.css`, `fonts/` | `python gen_tokens.py <out>` |
| `project/components/<Comp>/preview.html` + `README.md` | `python gen_components.py <out>`, which prints the component names |
| `project/components/bundle.js` | `build.mjs`, run from `../../vaultnoir/preview` (it holds esbuild): `node ../../vaultwares-redesign/claude-design/build.mjs <out> <vaultwares-redesign> VaultWares <names>` |
| `project/components/index.d.ts` | `../../vaultnoir/claude-design/types.mjs <out> <system folder> <namespace>`, run from `vaultnoir/preview` (it holds TypeScript) |
| `project/components/Cover/preview.html` | `cover.html` |
| `project/README.md` | `README.ds.md` |
| Icons group (181 uploads) | `../icons/svg/*.svg` with `currentColor` replaced by `#8f7fc0`; `icons.README.md` |

To refresh: read the published files first (people edit there too), send only what changed, and the index (`project/design-system.json`) last.
