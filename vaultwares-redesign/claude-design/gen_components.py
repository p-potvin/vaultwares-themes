"""Component previews and guidelines for the VaultWares Redesign in Claude Design.

    python gen_components.py <out folder>

Every example is made up: no real title, person or site.
"""
import sys
from pathlib import Path

S = Path(sys.argv[1]) / "project" / "components"

# Pictures are drawn: a sky, a light and three hills, in the system's own hues.
ART = """const HUES = [["#2a1d4d","#8f6bd6","#e7bdf7"],["#12263f","#3f7fb8","#a8dcff"],["#3b2412","#b9702f","#f5cd86"],["#10302e","#2f8f83","#a5ead9"],["#3a1530","#b0487c","#ffb3cf"],["#1c1f45","#5663c9","#b9c1ff"]];
const art = (i, w = 200, t = 300) => { const [a, b, c] = HUES[i % 6], s = (i * 37) % 60; return h("svg", { className: "art", viewBox: `0 0 ${w} ${t}`, preserveAspectRatio: "xMidYMid slice", "aria-hidden": true },
  h("rect", { width: w, height: t, fill: a }), h("rect", { y: t * 0.42, width: w, height: t * 0.6, fill: b, opacity: 0.45 }), h("circle", { cx: w * (0.25 + s / 110), cy: t * 0.36, r: Math.min(w, t) * 0.17, fill: c }),
  h("path", { d: `M0 ${t * 0.62} Q${w * 0.3} ${t * (0.44 + s / 400)} ${w * 0.55} ${t * 0.6} T${w} ${t * 0.52} V${t} H0Z`, fill: b }), h("path", { d: `M0 ${t * 0.78} Q${w * 0.35} ${t * 0.6} ${w * 0.7} ${t * 0.76} T${w} ${t * 0.72} V${t} H0Z`, fill: a }));
};"""

HEAD = """<div id="root" class="vwr" style="padding:20px;background:var(--vwr-ground)"></div>
<script>
if (innerWidth > 600) document.documentElement.dataset.screen = "computer";
const h = React.createElement, V = window.VaultWares;
const { useState } = React;
%s
function Demo() {
%s
}
ReactDOM.createRoot(document.getElementById("root")).render(h(Demo));
</script>
"""

TITLES = 'const T = ["The Lantern Coast", "Salt and Cedar", "A Quiet Orbit", "Northbound", "The Paper Harbour", "Twelve Winters", "Glasswing", "Under the Pines"];\n'

C = {
 "Button": ("Actions", 128, None, "Buttons: one filled violet per view, quiet ones beside it.",
"""- **main** is filled with the orchid-to-blue gradient. One per view: the thing most people came to do.
- **normal** for the other actions, **quiet** for toolbars and "Cancel", **danger** when something is destroyed.
- Labels are verbs in normal case: "Save changes", never capitals.
- `busy` keeps the label and the width, adds a spinner and stops clicks.
- An icon alone needs `IconButton` and its `label`, which is also its tooltip.
- 36px high, 16px at the sides; 44px on a phone, 60px on a TV, where the focused button takes the violet fill.
- Never gold: gold signs, it does not act.""",
"""const row = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" };
return h("div", { style: { display: "grid", gap: 14 } },
  h("div", { style: row }, h(V.Button, { kind: "main", icon: h(V.IconPlay) }, "Play"), h(V.Button, { icon: h(V.IconPlus) }, "Add to list"), h(V.Button, { kind: "quiet" }, "Cancel"), h(V.Button, { kind: "danger", icon: h(V.IconTrash) }, "Delete")),
  h("div", { style: row }, h(V.Button, { kind: "main", busy: true }, "Saving"), h(V.Button, { disabled: true }, "Save changes"), h(V.Button, { size: "small" }, "See all"), h(V.IconButton, { label: "Settings" }, h(V.IconSettings)), h(V.IconButton, { label: "Refresh", kind: "normal" }, h(V.IconRefresh))));"""),
 "Chip": ("Actions", 74, None, "Chips: filters that turn on and off, several at a time.",
"""- For filters over a list. To pick exactly one view, use **Tabs**.
- On: violet edge, violet tint and a check mark, so colour is never alone.
- 32px high, 44px on a phone.""",
"""const [on, setOn] = useState(["Drama", "French"]);
return h("div", { className: "vwr-chips" }, ["Drama", "Comedy", "Documentary", "French", "Subtitled", "Not watched"].map((c) => h(V.Chip, { key: c, on: on.includes(c), onClick: () => setOn(on.includes(c) ? on.filter((x) => x !== c) : [...on, c]) }, c)));"""),
 "Tabs": ("Navigation", 87, None, "Tabs: the views of one page.",
"""- The chosen tab is violet with a 2px violet line under it.
- Left and right arrows move between tabs, Home and End jump.
- Labels are one or two words; a count sits after the label in the data face.
- When they don't fit, the row scrolls sideways; tabs never wrap or shrink.""",
"""const [t, setT] = useState("episodes");
return h(V.Tabs, { label: "Series", current: t, onChange: setT, items: [{ id: "episodes", label: "Episodes", count: 24 }, { id: "similar", label: "More like this" }, { id: "cast", label: "Cast", count: 12 }, { id: "details", label: "Details" }] });"""),
 "TopBar": ("Navigation", 60, 960, "The top bar: the app's name in gold, its pages, its tools.",
"""- The name is in Pridi and gold: that is the app's signature, and the only gold in the bar.
- The current page is violet with a line that sits on the bar's bottom edge.
- Tools go at the right: search, notifications, the account.
- 56px high and slightly see-through over the page. On a phone, put `MenuButton` first and move the pages to a **Sheet**.""",
"""const [p, setP] = useState("home");
return h("div", { style: { margin: -20 } }, h(V.TopBar, { name: "VaultStreaming", logo: h(V.IconTv, { size: 22 }), current: p, onGo: setP, pages: [{ id: "home", label: "Home" }, { id: "films", label: "Films" }, { id: "series", label: "Series" }, { id: "list", label: "My list" }],
  end: [h(V.IconButton, { key: 1, label: "Search" }, h(V.IconSearch)), h(V.IconButton, { key: 2, label: "Notifications" }, h(V.IconBell)), h(V.IconButton, { key: 3, label: "Account" }, h(V.IconUser))] }));"""),
 "Menu": ("Navigation", 292, None, "Menus: a short list of actions or choices.",
"""- Opens in 0.25 s under the control that called it. Up and down arrows move, Escape closes.
- The choice in effect is violet with a check mark. What destroys something is last, after a line, in the danger colour.
- A short fact can sit at the right in the data face.
- On a phone, put the same menu in a **Sheet**; on a TV, keep it to eight items.""",
"""const [s, setS] = useState("new");
return h("div", { style: { width: 260 } }, h(V.Menu, { label: "Sort and actions", onPick: (x) => ["new", "az"].includes(x) && setS(x), items: [{ label: "Sort by", heading: true }, { id: "new", label: "Newest first", on: s === "new" }, { id: "az", label: "Name", on: s === "az" }, { line: true }, { id: "dl", label: "Download", icon: h(V.IconDownload), end: "1.4 GB" }, { id: "ed", label: "Edit details", icon: h(V.IconEdit) }, { line: true }, { id: "rm", label: "Remove from my list", icon: h(V.IconTrash), danger: true }] }));"""),
 "Field": ("Forms", 257, None, "Fields: a label above, help or an error below.",
"""- The label is always visible; a placeholder is only an example.
- An error replaces the help text, says how to fix it, and comes with an icon and a red edge.
- The field someone is in has a violet edge.
- `Input`, `Textarea` and `Select` share the look: 36px high, 4px corners.""",
"""const [v, setV] = useState("harbour-tv");
return h("div", { style: { display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" } },
  h(V.Field, { label: "Name of this device", hint: "Shown in the list of your devices." }, h(V.Input, { value: v, onChange: (e) => setV(e.target.value) })),
  h(V.Field, { label: "Email", error: "Add the part after @, such as example.com." }, h(V.Input, { defaultValue: "sam@" })),
  h(V.Field, { label: "Subtitle language" }, h(V.Select, { defaultValue: "fr" }, h("option", { value: "fr" }, "Français (Canada)"), h("option", { value: "en" }, "English"))),
  h(V.Field, { label: "Note" }, h(V.Textarea, { placeholder: "What is wrong with this file?" })));"""),
 "Search": ("Forms", 260, None, "Search with results as you type.",
"""- One line: a magnifier, the words, a button to clear. Escape clears too.
- Results appear under the field with a small poster, the title and one fact. Up and down arrows move through them.
- When nothing matches, say so with the words that were typed.""",
TITLES + """const [q, setQ] = useState("the");
const found = T.map((t, i) => ({ id: t, title: t, sub: ["Film, 2021", "Series, 2 seasons", "Film, 2018"][i % 3], pic: art(i) })).filter((x) => x.title.toLowerCase().includes(q.toLowerCase())).slice(0, 3);
return h("div", { style: { maxWidth: 420 } }, h(V.Search, { value: q, onChange: setQ, placeholder: "Search films and series", found }));"""),
 "Switch": ("Forms", 190, None, "Switches, checkboxes and sliders.",
"""- **Switch**: a setting that applies at once. Its label states what is on: "Reduce motion".
- **Checkbox**: picking things that a button will send later.
- **Slider**: a value people judge by eye, such as poster size. Show the number when it matters.""",
"""const [a, setA] = useState(true), [b, setB] = useState(false), [c, setC] = useState(true), [n, setN] = useState(60);
return h("div", { style: { display: "grid", gap: 10, maxWidth: 420 } }, h(V.Switch, { checked: a, onChange: setA }, "Play the next episode"), h(V.Switch, { checked: b, onChange: setB }, "Reduce motion"), h(V.Checkbox, { checked: c, onChange: setC }, "Include subtitles in the download"),
  h("div", { style: { display: "flex", gap: 14, alignItems: "center" } }, h("span", { className: "vwr-muted", style: { whiteSpace: "nowrap" } }, "Poster size"), h(V.Slider, { label: "Poster size", value: n, onChange: setN }), h("span", { className: "vwr-data" }, n)));"""),
 "Card": ("Content", 171, None, "Cards: a surface for one subject.",
"""- 8px corners, one thin edge, no shadow. Shadows are for things that float: menus, windows, toasts.
- Title in Pridi, one action at the right at most.
- Never a card inside a card; use a line or space.
- `feature` has 28px corners, for one large card on a public page.""",
"""return h("div", { style: { display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" } },
  h(V.Card, { title: "Storage", action: h(V.Button, { size: "small", kind: "quiet" }, "Manage") }, h("p", { className: "vwr-muted", style: { marginBottom: 14 } }, h("span", { className: "vwr-data" }, "412 GB"), " used of ", h("span", { className: "vwr-data" }, "931 GB")), h(V.Progress, { value: 44, label: "Storage used" })),
  h(V.Card, { title: "Living room" }, h("p", { className: "vwr-muted" }, "Last used on Fri, 25 Dec 2026 at 21:40. This device can download and play offline.")));"""),
 "Table": ("Content", 237, None, "Tables: rows people compare.",
"""- Words to the left, numbers to the right in the data face so digits line up.
- 40px rows, 52px on a phone, 72px on a TV.
- The selected row is raised; hovering tints it lightly.
- On a phone, keep the two columns that matter, or use a list.""",
"""const rows = [["The Lantern Coast", "Ready", "2h 04m", "3.1 GB"], ["Salt and Cedar", "Downloading", "48m", "1.2 GB"], ["A Quiet Orbit", "Needs a look", "1h 37m", "2.4 GB"], ["Northbound", "Ready", "1h 52m", "2.8 GB"]].map(([title, state, length, size]) => ({ title, state, length, size }));
const tone = { Ready: "success", Downloading: "info", "Needs a look": "warning" };
return h(V.Table, { caption: "Downloads", rows, rowKey: (r) => r.title, selected: "Salt and Cedar", columns: [{ key: "title", label: "Title" }, { key: "state", label: "State", cell: (r) => h(V.Badge, { tone: tone[r.state], light: r.state === "Downloading" ? "live" : true }, r.state) }, { key: "length", label: "Length", num: true }, { key: "size", label: "Size", num: true }] });"""),
 "Badge": ("Content", 64, None, "Badges and status lights.",
"""- A state in one or two words. The word carries the meaning; the colour only helps.
- `light` adds a dot. `live` makes it breathe slowly, only for something happening right now.
- Not a button: for something to press, use a **Chip**.""",
"""return h("div", { className: "vwr-chips" }, h(V.Badge, { tone: "success", light: true }, "Connected"), h(V.Badge, { tone: "info", light: "live" }, "Downloading"), h(V.Badge, { tone: "warning", light: true }, "Needs a look"), h(V.Badge, { tone: "danger", light: true }, "Failed"), h(V.Badge, { tone: "violet" }, "New"), h(V.Badge, null, "1080p"), h("span", { className: "vwr-count" }, "128"));"""),
 "Rating": ("Content", 78, None, "Ratings, in gold.",
"""- A score out of 10 is shown as a star and a number.
- To take a rating: five stars; pressing the current one clears it.
- Ratings are one of the three places gold is allowed, with the app's name and the logo.""",
"""const [r, setR] = useState(4);
return h("div", { style: { display: "flex", gap: 32, alignItems: "center", flexWrap: "wrap" } }, h(V.Rating, { value: 8.2 }), h(V.Rating, { value: r, onChange: setR, label: "Your rating" }), h("span", { className: "vwr-muted" }, r ? `You gave it ${r} of 5` : "Not rated"));"""),
 "Alert": ("Feedback", 245, None, "Alerts: something about what is on the screen.",
"""- Say what happened, then what to do. Add the action when there is one.
- An icon and words, never colour alone.
- About the current view only; news from elsewhere is a **Toast**.""",
"""return h("div", { style: { display: "grid", gap: 10 } },
  h(V.Alert, { title: "This episode did not load.", action: h(V.Button, { size: "small" }, "Try again") }, "The server did not answer within 10 seconds."),
  h(V.Alert, { tone: "warning", title: "Your storage is almost full." }, "There is room for about two more films."),
  h(V.Alert, { tone: "success", title: "Everything is up to date." }));"""),
 "Progress": ("Feedback", 198, None, "Progress, spinners and loading shapes.",
"""- **Progress** when the end is known; without `value` it slides, for work of unknown length.
- **Skeleton** for a page or a list: the same shapes and sizes as what is coming, so nothing jumps.
- **Spinner** only for a short wait in a small place.""",
"""return h("div", { style: { display: "grid", gap: 20 } }, h("div", { style: { display: "grid", gap: 14, maxWidth: 420 } }, h(V.Progress, { value: 64, label: "Download" }), h(V.Progress, { label: "Looking for files" })),
  h("div", { style: { display: "flex", flexWrap: "wrap", gap: 16 } }, [0, 1, 2, 3].map((i) => h("div", { key: i, style: { width: 130, display: "grid", gap: 8 } }, h(V.Skeleton, { style: { height: 74 } }), h(V.Skeleton, { line: true }), h(V.Skeleton, { line: true, style: { width: "60%" } }))), h("div", { style: { alignSelf: "center", padding: 20 } }, h(V.Spinner))));"""),
 "Toasts": ("Feedback", 164, None, "Toasts: news from elsewhere in the app.",
"""- Bottom right, one sentence, gone after 6 seconds. Errors stay until closed.
- Never the only place where an important thing is said.""",
"""const [t, setT] = useState([{ id: 1, text: "Salt and Cedar is ready to watch offline.", tone: "success" }, { id: 2, text: "Northbound stopped downloading: the disk is full.", tone: "danger" }]);
return h(V.Toasts, { items: t, life: 0, style: { position: "static" }, onClose: (id) => setT(t.filter((x) => x.id !== id)) });"""),
 "Empty": ("Feedback", 292, None, "Empty states: why there is nothing, and what to do.",
"""- One sentence with the reason, one action.
- Name what was asked: "Nothing matches “lantern”", not "No results".""",
"""return h(V.Empty, { icon: h(V.IconBookmark), title: "Your list is empty", action: h(V.Button, { kind: "main" }, "Browse films") }, "Films and series you save on any device show up here.");"""),
 "Tooltip": ("Feedback", 112, None, "Tooltips: the name of an icon, or one short hint.",
"""- Appears on hover and on keyboard focus, never on a TV.
- One line. What someone must know goes on the page.""",
"""return h("div", { style: { paddingTop: 34, paddingLeft: 50 } }, h(V.Tooltip, { text: "Download for offline", open: true }, h(V.Button, { icon: h(V.IconDownload) }, "Download")));"""),
 "Dialog": ("Windows", 237, None, "Windows: a question or a short form that must be answered first.",
"""- 12px corners. The title asks or names; the buttons say what will happen: "Delete 3 films", not "OK".
- The main button is at the right end. Escape and a click outside cancel.
- Focus stays inside and goes back where it was.
- For something reversible, don't ask: do it and offer to undo.""",
"""return h("div", { style: { display: "grid", placeItems: "center" } }, h(V.Dialog, { inline: true, title: "Delete 3 downloads?", onClose: () => {}, actions: [h(V.Button, { key: 1, kind: "quiet" }, "Cancel"), h(V.Button, { key: 2, kind: "danger" }, "Delete 3 downloads")] }, h("p", null, "This frees ", h("span", { className: "vwr-data" }, "7.4 GB"), " on this device. The films stay in your list and can be downloaded again.")));"""),
 "Sheet": ("Windows", 276, 420, "Sheets: the phone's menus and small forms.",
"""- On a phone, a menu or a small form slides up from the bottom edge, near the thumb.
- Targets are 44px or more. A tap outside or Escape closes it.
- On a computer, the same content is a **Menu** or a **Dialog**.""",
"""return h("div", { className: "vwr", "data-screen": "phone", style: { margin: -20, paddingTop: 40, background: "none" } }, h(V.Sheet, { inline: true, label: "Actions", onClose: () => {} }, h(V.Menu, { onPick: () => {}, items: [{ id: "p", label: "Play from the start", icon: h(V.IconPlay) }, { id: "l", label: "Add to my list", icon: h(V.IconBookmark) }, { id: "d", label: "Download", icon: h(V.IconDownload), end: "1.4 GB" }, { line: true }, { id: "r", label: "Report a problem", icon: h(V.IconFlag) }] })));"""),
 "Poster": ("Media", 350, 960, "Poster cards and their grid.",
"""- The picture does the work: a title and one fact under it, nothing else.
- Hover and focus draw a violet frame. No zoom, so neighbours don't move.
- One corner note at most: a score in gold, or a word such as "New".
- The bar at the bottom shows how much was watched.
- `wide` is 16:9, for episodes and recordings. Put cards in `vwr-posters`; 168px wide, 124px on a phone, 230px on a TV.""",
TITLES + """return h("div", { className: "vwr-posters" }, T.slice(0, 5).map((t, i) => h(V.Poster, { key: t, title: t, sub: ["2021", "2 seasons", "2018", "2024", "1h 41m left"][i], pic: art(i), score: [8.2, 7.6][i], tag: i === 3 ? "New" : undefined, seen: i === 4 ? 38 : undefined })));"""),
 "PosterRow": ("Media", 380, 960, "Rows of posters, here as a TV shows them.",
"""- A title, then posters that scroll sideways. Left and right move along the row, which is also how a remote drives it.
- On a TV the chosen poster has a strong violet frame with a glow: it must be found from the couch in half a second.
- Rows start at the same place every time; the order inside may change, the rows should not.
- Set `data-screen="tv"` on `<html>`.""",
TITLES + """return h("div", { className: "vwr", "data-screen": "tv", style: { background: "none" } }, h(V.PosterRow, { title: "Continue watching", wide: true }, T.slice(0, 5).map((t, i) => h(V.Poster, { key: t, title: t, sub: ["41 min left", "Season 1, episode 4", "12 min left", "Season 2, episode 1", "1h 08m left"][i], wide: true, pic: art(i + 1, 320, 180), seen: [62, 30, 88, 12, 40][i], on: i === 1 }))));"""),
 "TitleHeader": ("Media", 372, 960, "The top of a title's page.",
"""- The title in Pridi, large; facts in one line; two or three sentences; then the actions.
- "Play" is the one filled button, and says where it starts when something was already watched: "Resume at 42 min".
- On a phone the poster is small and above, and Play takes the full width.""",
"""return h(V.TitleHeader, { title: "The Lantern Coast", pic: art(0), score: 8.2, facts: ["2021", "2h 04m", "Drama, mystery", "French, English subtitles"], text: "A lighthouse keeper's log turns up in a town that never had a lighthouse. Three neighbours read it aloud, one night at a time, and the coast begins to answer.",
  actions: [h(V.Button, { key: 1, kind: "main", icon: h(V.IconPlay) }, "Resume at 42 min"), h(V.Button, { key: 2, icon: h(V.IconBookmark) }, "Add to my list"), h(V.Button, { key: 3, kind: "quiet", icon: h(V.IconDownload) }, "Download")] });"""),
 "EpisodeList": ("Media", 354, 960, "The episodes of a season.",
"""- Number, picture, title, two lines of text, length. The whole row plays the episode.
- The one to watch next is raised, with its number in violet.
- Up and down arrows move. On a phone the number is dropped.""",
"""return h(V.EpisodeList, { current: "2", items: [["Low Tide", "Mara comes home for a week and finds the shop already sold.", "46m", 100], ["The Cedar Room", "A locked room, a wrong key, and a letter that was never sent.", "48m", 35], ["Salt", "The storm keeps everyone in the same kitchen.", "51m"]].map(([title, text, length, seen], i) => ({ id: String(i + 1), n: i + 1, title, text, length, seen, pic: art(i + 2, 320, 180) })) });"""),
 "PeopleRow": ("Media", 162, None, "People: cast and crew.",
"""- A round picture, the name, what they did. Initials when there is no picture.
- 56px high, so it works with a thumb.""",
"""return h(V.PeopleRow, { people: [["Mara Lindqvist", "Ines"], ["Théo Garneau", "The keeper"], ["Ana Whitlock", "Director"], ["Joon Abara", "Music"], ["Élise Fontaine", "Writer"]].map(([name, role]) => ({ id: name, name, role })) });"""),
 "Player": ("Media", 560, 960, "The video player's controls.",
"""- **Top left** the title and one line under it. **Top right** the page's own actions.
- **Bottom left** a larger Play, back and forward 10 seconds, volume (its slider opens upward), time.
- **Bottom right** subtitles, source and quality, picture in picture, full screen.
- The progress bar sits above them; moving along it shows a picture of that moment.
- Controls leave after a few seconds of playing (`hideAfter`) and come back with any move or key.
- Keys: Space or K, left and right (10 s), up and down (volume), M, F.
- Always dark, on any ground. It draws controls only: the app owns the `<video>` element.
- vaultnoir's player uses the same places, so hands learn one player.""",
"""const [t, setT] = useState(2530), [on, setOn] = useState(false), [v, setV] = useState(0.7), [s, setS] = useState("en"), [q, setQ] = useState("a");
return h("div", { style: { maxWidth: 920, margin: "0 auto" } }, h(V.Player, { title: "The Lantern Coast", by: "2021", time: t, length: 7440, loaded: 3900, playing: on, onPlay: () => setOn(!on), onSeek: setT, volume: v, onVolume: setV, onPip: () => {}, onFull: () => {}, peekAt: 4300, preview: (x) => art(Math.floor(x / 900) + 1, 320, 180),
  subtitles: { on: s !== "off", onPick: setS, items: [["off", "Off"], ["en", "English"], ["fr", "Français"]].map(([id, label]) => ({ id, label, on: id === s })) }, source: { onPick: setQ, items: [["a", "1080p, 8.1 Mb/s"], ["b", "720p, 3.2 Mb/s"]].map(([id, label]) => ({ id, label, on: id === q })) },
  actions: h(V.IconButton, { label: "Add to my list" }, h(V.IconBookmark)) }, art(0, 1600, 900)));"""),
 "PhotoGrid": ("Media", 418, 960, "Pictures that keep their shape.",
"""- Every row has one height and fills the width; pictures are never cropped to squares.
- A picked picture has a violet frame and a filled check mark.
- Group by day, with the date as the title: "Saturday, 26 December".""",
"""const [p, setP] = useState(["b", "e"]);
return h(V.PhotoGrid, { title: "Saturday, 26 December", picked: p, onPick: (id) => setP(p.includes(id) ? p.filter((x) => x !== id) : [...p, id]), photos: [["a", 1.5], ["b", 0.75], ["c", 1.33], ["d", 1.78], ["e", 1], ["f", 1.5], ["g", 0.67], ["i", 1.33]].map(([id, ratio], i) => ({ id, ratio, label: `Picture ${i + 1}`, pic: art(i, 300 * ratio, 300) })) });"""),
 "Paper": ("Content", 468, 960, "The paper ground: documents and reading pages.",
"""- For things that are read: a report, a guide, a public article, anything printed. Apps stay dark.
- Lines are 68 characters at most, 16px, 1.65 line height.
- The same colour names have darker values here; gold becomes a deep bronze so it can still be read.
- `Paper` sets the ground on one block. For a whole page, put `data-theme="paper"` on `<html>`.""",
"""return h("div", { style: { margin: -20 } }, h(V.Paper, null, h("p", { className: "when", style: { margin: 0 } }, "Saturday, 26 December 2026"), h("h1", null, "Moving the library to the new disk"), h("p", null, "The copy took four hours and nothing was lost. Every file was compared with the original before the old disk was unplugged, and two were copied again. ", h("a", { href: "#" }, "Read how the check works"), "."), h("h2", null, "What was moved"),
  h(V.Table, { rowKey: (r) => r.k, columns: [{ key: "k", label: "Folder" }, { key: "n", label: "Files", num: true }, { key: "s", label: "Size", num: true }], rows: [{ k: "Films", n: "1,204", s: "3.1 TB" }, { k: "Pictures", n: "88,310", s: "412 GB" }] })));"""),
}

if __name__ == "__main__":
    for name, (group, height, width, summary, guide, body) in C.items():
        d = S / name
        d.mkdir(parents=True, exist_ok=True)
        mark = f'<!-- @dsCard group="{group}" height={height}' + (f" width={width}" if width else "") + " -->\n"
        (d / "preview.html").write_text(mark + HEAD % (ART if "art(" in body else "", body), encoding="utf-8", newline="\n")
        (d / "README.md").write_text(f"# {name}\n\n{summary}\n\n{guide}\n", encoding="utf-8", newline="\n")
    print(",".join(C))
