# VaultWares Redesign

The look of VaultWares apps people sit down with: streaming, files, books, TV and the public site. The source is `vaultwares-themes/vaultwares-redesign` on GitHub; this system mirrors it. It replaces the board of June 2026, which stays as an archive.

Two other systems cover the rest. **vaultnoir** is for media tools used all day (the Hub, photos in its light theme). **vaultsqware** is for monitoring and data.

## The two rules to remember

1. **Violet acts, gold signs.** Everything someone can press, choose or focus is violet. Gold is the app's name, the logo and ratings, nothing else.
2. **Dark apps, paper documents.** An app is always on the console ground. Paper is for what is read: reports, guides, public articles, print. There is no switch between them for the person using an app.

## Content fundamentals

- **Plain words, normal case.** "Add to my list", "Resume at 42 min". No capitals for effect, no exclamation marks.
- **Buttons say what will happen:** "Delete 3 downloads", not "OK".
- **Errors say what happened, then what to do.** "This episode did not load. The server did not answer within 10 seconds." with "Try again". Never an apology, never a code alone.
- **Empty states give the reason and one action.**
- **English and Quebec French.** French runs about a third longer: labels may grow, so nothing has a fixed width.
- Dates read `Sat, 26 Dec 2026`; times use 24 hours; sizes and lengths are short: `2h 04m`, `3.1 GB`.

## Visual foundations

**Colour.** The console ground is a soft aubergine gradient with an orchid glow at the top left and a blue one at the bottom right (`--vwr-ground` in `bundle.css`). The main button runs from `vwr-violet-from` (orchid) to `vwr-violet-to` (blue) with a dark label. As text or a mark, violet is `vwr-violet`. On paper the same names hold darker values. Every pair is computed: text 4.5:1 or more on the worst ground it can sit on, marks and the focus ring 3:1 or more.

- `vwr-surface` for cards and menus, `vwr-raised` for quiet buttons and selected rows, `vwr-sunken` for fields.
- `vwr-faint` is for placeholders and decoration, never for text someone must read.
- Success, info, warning and danger always come with a word or an icon.

**Type.** Three faces, each with one job:
- **Pridi** for titles and the app's name, weight 500.
- **Google Sans Flex** for text, tabs and buttons.
- **JetBrains Mono** for data: numbers, dates, sizes, codes and logs. Not for labels.
- Body is 14px. Nothing is smaller than 12px.

**Shape.** 4px corners on controls, 8px on cards, menus and posters, 12px on windows and the player. 28px is for one large feature card on a public page. Shadows only under what floats.

**Icons.** Its own plain set: 24px grid, 1.5px line, round ends, 20px in controls. Filled only for a state that is on (star, heart, bookmark). Never beside a word that already says everything.

**Motion.** 0.15 s for hover and press, 0.25 s for menus, panels and windows. The one loop is the slow pulse of a live status light. No zoom on posters, no page transitions. Reduced motion is a setting of the app (`data-motion="reduced"`), off by default; an app without the setting follows the system.

**Layout.** One size, Comfortable: 36px buttons and fields, 40px rows, 32px page margins, 56px top bar. One filled button per view.

## Three screens

| | Computer | Phone | TV |
|---|---|---|---|
| Text | 14px | 16px | 22px |
| Buttons and fields | 36px | 44px | 60px |
| Rows | 40px | 52px | 72px |
| Poster | 168px | 124px | 230px |
| Menus | under the button | sheet from the bottom | under the button, 8 items at most |
| Focus | 2px ring | 2px ring | 4px ring, violet frame and glow on posters |

Phones are detected by width (768px); a computer app whose window can be narrow sets `data-screen="computer"` on `<html>`. A TV app sets `data-screen="tv"` on `<html>`. There is no hover on a TV: everything is reached with the arrows.

## Keyboard

- Tab reaches every control in reading order; the focus ring is always visible.
- Arrows move inside tabs, menus, rows of posters and episodes.
- Escape closes the top-most window, menu or search.
- The player: Space or K, left and right (10 s), up and down (volume), M, F.

## Don't

- Gold buttons, gold links, or gold as a warning.
- Two filled buttons in one view.
- Titles in capitals, or data in Pridi.
- Cards inside cards, or a coloured line down the side of a card.
- Text over a picture without `vwr-media-scrim`.
