# VaultWares Redesign (Sat, 26 Dec 2026)

The design system of the VaultWares brand apps: streaming, explorer, books, the TV app and the website. It replaces
`../vaultwares-revisited`, which stays for the apps that still use it. The brand book (when to use what, words, colours)
is [claude-design/README.ds.md](claude-design/README.ds.md), the same text as in Claude Design.

- **Violet acts, gold signs.** Violet marks what you can press; gold is for the name, the logo and ratings only.
- **Dark apps, paper documents.** There is no switch: `console` is for apps, `paper` for what is read or printed.
- Arvo for titles (Pridi for the letters it lacks), Google Sans Flex for text, JetBrains Mono for data. Corners 4, 8 and 12px. 14px text, 36px controls.
- Quick and quiet motion. "Reduced motion" is a setting of the app, off by default, set as `data-motion="reduced"`.

| File | What |
|---|---|
| `tokens.css`, `tokens.json` | Colours of both grounds. Written by `tools/build_tokens.py`, which stops when a pair fails WCAG AA. Never edit them by hand. |
| `redesign.css` | Type, sizes, corners, shadows, motion, and the phone and TV sizes. Imports the fonts and tokens. |
| `components.css` | Every component, as `vwr-*` classes. |
| `react/index.tsx`, `react/player.tsx` | Typed React pieces over the same classes. |
| `icons/` | 181 plain icons; `python icons/build.py` rebuilds the SVGs, the sprite and the React file. |
| `fonts/` | The three fonts, cut to Latin, with their licences (SIL OFL). |
| `claude-design/` | What builds the copy in Claude Design. |

```html
<link rel="stylesheet" href="vaultwares-redesign/redesign.css" />
<link rel="stylesheet" href="vaultwares-redesign/components.css" />
<body class="vwr">
```

On `<html>`, only when needed: `data-theme="paper"` for a document, `data-screen="tv"` on a television, `data-screen="computer"` in a
computer app whose window can be narrow (without it, anything under 768px gets the phone layout),
`data-motion="reduced"` when the person asked the app for less motion.
