# vaultwares-themes — state

Read this first every session; update it before you stop. Keep it under about 200 lines: history goes to
`docs/state/SESSIONS.md` (newest first) or a dated file under `docs/state/`.

Owner: michael
Last updated: Sat, 26 Dec 2026 11:10 (Claude, on the PC, three design systems)

## Mandate

Not recorded in michael's words yet. The README describes it as: the shared source of truth for VaultWares brand
direction, design tokens, reusable UI references, theme exports and agent/IDE guidance (VaultWares Redesign: warm
mode and console mode).

## Live now

Nothing runs from here: apps copy or submodule this repo. Version in the repo: `pyproject.toml` 1.1.0.
Published copies in Claude Design: each system's `claude-design/README.md` has its link.

## In flight

- Branch `claude/design-systems-refresh`: the full Redesign (`vaultwares-redesign/`), vaultnoir's media pieces, player and
  Geist Mono, and vaultsqware's ten charts. Decided in an interview with michael on Fri, 25 and Sat, 26 Dec 2026.

## Next actions

This is one of michael's projects (vaultwares-docs `instructions/HOW_WE_WORK.md` section 1): any PR here waits
for his merge.

1. After the merge, move the apps one at a time, each in its own PR: vault-photos to vaultnoir's light theme, vault-monitor to
   vaultsqware (its 3D view stays its own), streaming, explorer, books, TV and the website to the Redesign, the catalog app to
   the new vaultnoir pieces.
2. Write the Mandate in michael's words.

## Operator asks

(none)

## Decisions on record

- Sat, 12 Dec 2026, michael: this project is his (`Owner: michael`).
- Sat, 26 Dec 2026, michael: Redesign: violet acts and gold signs, "orchid to blue", dark apps and paper documents, Pridi titles.
  vaultnoir: Geist Mono; a player names the title and the studio only. vault-photos uses vaultnoir's light theme.
