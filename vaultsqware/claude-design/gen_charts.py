"""Previews and notes of the vaultsqware charts for Claude Design. python gen_charts.py <out>; prints the component names. Example data is made up."""
import sys
from pathlib import Path

OUT = Path(sys.argv[1]) / "project" / "components"
# name: (height, first line, rules, body of Demo)
C = {
"ChartCard": (398, "The frame every chart sits in: a title that says what it shows, a line under it for the period, the legend, and a button that turns the chart into its numbers.",
"""- Consumer provides `title`, optional `sub`, `legend` (from two names up), `numbers={{ head, rows }}` and the chart as children.
- Always pass `numbers`: it is how a screen reader, or anyone who wants the exact figure, reads the chart.
- Charts belong to the console region. Never put one in the warm rail.
- **Colours**: `chart-1` to `chart-6` in this order, given to names once and kept, also when a filter hides some. A seventh name joins "Other" (`chart-other`). Amounts use the one-hue ramp `chart-ramp-1` to `chart-ramp-5`. Good and bad use the signal colours, and nothing else does.
- Text is never in a series colour. One axis per chart: two measures are two charts.
- Hover or the arrow keys show the note for one place; Escape hides it.""",
"""const d = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], a = [420, 510, 480, 620, 700, 310, 280], b = [180, 210, 260, 240, 330, 150, 120];
  return h(V.ChartCard, { title: "Requests per day", sub: "Week of Mon 14 Dec", legend: [{ name: "Read", line: true }, { name: "Write", line: true }], numbers: { head: ["Day", "Read", "Write"], rows: d.map((x, i) => [x, a[i], b[i]]) } },
    h(V.LineChart, { label: "Requests per day", x: d, height: 230, series: [{ name: "Read", values: a }, { name: "Write", values: b }] }));"""),
"Figure": (162, "One number with its change and a small line of where it came from.",
"""- Consumer provides `label`, `value` (already written: "1.4 s", "12.8K"), optional `change`, `good` and `trend` (the last values, oldest first).
- `good` colours the change only when it really is good or bad; leave it out for neutral changes. The words carry the direction ("+12% since last week").
- The line has no axis: it shows a shape, not values. Use `LineChart` when people must read it.
- `Stat` stays for a number without a history.""",
"""return h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 } },
    h(V.Figure, { label: "Runs today", value: "1,284", change: "+12% since last week", good: true, trend: [820, 900, 870, 960, 1010, 1100, 1060, 1284] }),
    h(V.Figure, { label: "Failed runs", value: "17", change: "+6 since yesterday", good: false, trend: [8, 6, 9, 7, 10, 12, 11, 17] }),
    h(V.Figure, { label: "Average time", value: "2.4 s", change: "Same as last week", trend: [2.5, 2.3, 2.4, 2.6, 2.4, 2.3, 2.4, 2.4] }));"""),
"LineChart": (664, "How something changes over time: lines for up to four names, or a filled area for one.",
"""- Consumer provides `label`, `x` (names of the moments), `series` (`{ name, values, color? }`), optional `area`, `height`, `format` and `limit` (`{ value, name }`, drawn dashed).
- The scale starts at 0. `null` leaves a gap in the line; never draw missing data as 0.
- More than four lines: show one chart per name, or fold the small ones into "Other".
- Use `area` for one series, or two that do not cross.""",
"""const x = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0") + ":00"), w = (a, b, c) => x.map((_, i) => Math.round(a + b * Math.sin((i - c) / 3.8) + 9 * Math.sin(i * 2.1)));
  return h("div", { className: "col" },
    h(V.ChartCard, { title: "Memory by service", sub: "Last 24 hours, in MB", legend: ["api", "worker", "index"].map((name) => ({ name, line: true })), numbers: { head: ["Time", "api", "worker", "index"], rows: x.map((t, i) => [t, w(420, 60, 8)[i], w(300, 90, 12)[i], w(150, 30, 3)[i]]) } },
      h(V.LineChart, { label: "Memory by service", x, limit: { value: 550, name: "Limit" }, series: [{ name: "api", values: w(420, 60, 8) }, { name: "worker", values: w(300, 90, 12) }, { name: "index", values: w(150, 30, 3).map((v, i) => (i > 14 && i < 18 ? null : v)) }] })),
    h(V.ChartCard, { title: "Files read", sub: "Last 24 hours" }, h(V.LineChart, { label: "Files read", area: true, height: 170, x, series: [{ name: "Files", values: w(900, 420, 9) }] })));"""),
"BarChart": (288, "One amount over names, longest first, with the figure at the end of each bar.",
"""- Consumer provides `label`, `rows` (`{ name, value, note?, color? }`, already sorted), optional `format` and `focus`.
- All bars are one colour: the length is the message. `focus` keeps one bar in iris and turns the rest grey.
- Give a bar a series colour only when the same names have it in another chart on the page.
- Ten rows at most; put the rest in "Other", last.""",
"""return h(V.ChartCard, { title: "Time by job", sub: "This week, in minutes", numbers: { head: ["Job", "Minutes"], rows: [["Backup", 412], ["Preview clips", 368], ["Index", 240], ["Thumbnails", 131], ["Clean-up", 44], ["Other", 61]] } },
    h(V.BarChart, { label: "Time by job", focus: "Preview clips", rows: [["Backup", 412], ["Preview clips", 368], ["Index", 240], ["Thumbnails", 131], ["Clean-up", 44], ["Other", 61]].map(([name, value]) => ({ name, value })) }));"""),
"Histogram": (338, "How often each size of answer happens: touching bars over ranges.",
"""- Consumer provides `label`, `buckets` (`{ name, count }`, in order, same width each), optional `unit`, `height` and `mark` (`{ at, name }`, a dashed line at a bucket).
- Keep empty ranges: a hole is information.
- 8 to 30 buckets. Name the last one "10+" when the tail is long.""",
"""const n = [3, 14, 42, 88, 121, 104, 77, 51, 34, 22, 13, 9, 5, 0, 2, 1];
  return h(V.ChartCard, { title: "How long answers take", sub: "586 answers, in seconds", numbers: { head: ["Seconds", "Answers"], rows: n.map((c, i) => [`${i / 2}–${(i + 1) / 2}`, c]) } },
    h(V.Histogram, { label: "How long answers take", unit: "s", mark: { at: 4, name: "Median 2.3 s" }, buckets: n.map((count, i) => ({ name: `${i / 2}–${(i + 1) / 2}`, count })) }));"""),
"Heatmap": (352, "Two lists crossed, such as days and hours, with the amount as brightness.",
"""- Consumer provides `label`, `rows`, `cols`, `values` (one list per row), optional `format` and `unit`.
- One hue, dim to bright, in five steps. 0 is a dark cell; `null` (no data) is an empty outline.
- The key under it says Less to More; the exact figure is in the note and in the numbers.
- The arrow keys move cell by cell in both directions.""",
"""const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], hrs = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const v = days.map((_, d) => hrs.map((_, x) => (d === 6 && x > 19 ? null : Math.max(0, Math.round((d > 4 ? 14 : 30) * Math.exp(-((x - 14) ** 2) / 26) + 12 * Math.exp(-((x - 21) ** 2) / 4) + 4 * Math.sin(d * 3 + x) - 2)))));
  return h(V.ChartCard, { title: "When work happens", sub: "Runs started per hour", numbers: { head: ["Day", ...hrs], rows: days.map((x, i) => [x, ...v[i].map((n) => n ?? "no data")]) } }, h(V.Heatmap, { label: "When work happens", rows: days, cols: hrs, values: v, unit: "runs" }));"""),
"Timeline": (318, "What ran when, one lane per job, coloured by how it ended.",
"""- Consumer provides `label`, `from`, `to`, `rows` (`{ name, runs: [{ from, to, state, note? }] }`) `time` (writes a moment) and optional `every` (distance between the marks). States: `done`, `failed`, `running`, `warning`, `waiting`.
- Pass `stateLegend("done", "failed", …)` to the card, with only the states on screen.
- A failed run is hatched, so it stands out without colour.
- A very short run is drawn 4px wide; its real length is in the note.""",
"""const t = (n) => `${String(Math.floor(n)).padStart(2, "0")}:${String(Math.round((n % 1) * 60)).padStart(2, "0")}`;
  const rows = [["Backup", [[1, 2.4, "done"], [13, 14.2, "done"]]], ["Preview clips", [[2.5, 6.8, "done"], [8, 8.4, "failed", "The disk was full"], [9.2, 12.4, "done"]]], ["Index", [[4, 5.1, "done"], [11, 12.6, "warning"], [15.5, 18, "running"]]], ["Thumbnails", [[6, 6.1, "done"], [10, 10.6, "done"], [14.4, 15.4, "failed"]]], ["Clean-up", [[17, 17.5, "done"]]]];
  return h(V.ChartCard, { title: "Jobs today", legend: V.stateLegend("done", "failed", "warning", "running"), numbers: { head: ["Job", "From", "To", "State"], rows: rows.flatMap(([n, r]) => r.map((x) => [n, t(x[0]), t(x[1]), x[2]])) } },
    h(V.Timeline, { label: "Jobs today", from: 0, to: 18, every: 3, time: t, rows: rows.map(([name, r]) => ({ name, runs: r.map(([from, to, state, note]) => ({ from, to, state, note })) })) }));"""),
"ShareBar": (222, "One whole and its parts in a single bar. Used in place of a donut.",
"""- Consumer provides `label`, `parts` (`{ name, value, color? }`, largest first, "Other" last) and optional `format`.
- Six parts at most. The list under the bar carries the names, shares and amounts, so nothing is read from colour alone.
- For parts of several wholes, use one bar per whole under each other, with the same colours.""",
"""const gb = (n) => `${n} GB`;
  return h(V.ChartCard, { title: "What fills the disk", sub: "1,840 GB used" }, h(V.ShareBar, { label: "What fills the disk", format: gb, parts: [["Video", 910], ["Pictures", 388], ["Backups", 254], ["Models", 142], ["Music", 88], ["Other", 58]].map(([name, value]) => ({ name, value })) }));"""),
"BoxPlot": (288, "How spread out something is, compared over names.",
"""- Consumer provides `label`, `rows` (`{ name, min, q1, median, q3, max, count? }`) and optional `format`.
- The box is the middle half, the bright line the median, the thin line runs from the least to the most.
- Say it in words in the card's `sub` the first time a page uses one: not everyone knows a box plot.
- Under about 10 values per name, show the values themselves.""",
"""const r = [["Small", 0.4, 0.9, 1.3, 1.9, 4.2, 812], ["Medium", 0.8, 1.7, 2.4, 3.6, 7.9, 455], ["Large", 1.6, 3.1, 4.4, 6.2, 11.5, 203], ["Very large", 3, 5.2, 7.1, 9.4, 14.2, 61]], s = (n) => `${n} s`;
  return h(V.ChartCard, { title: "Answer time by size", sub: "The box holds the middle half, the bright line is the median", numbers: { head: ["Size", "Least", "Quarter", "Median", "Three quarters", "Most"], rows: r.map((x) => x.slice(0, 6)) } },
    h(V.BoxPlot, { label: "Answer time by size", format: s, rows: r.map(([name, min, q1, median, q3, max, count]) => ({ name, min, q1, median, q3, max, count })) }));"""),
"DayRing": (398, "The 24 hours as a ring: midnight at the top, noon at the bottom.",
"""- Consumer provides `label`, `hours` (24 numbers from midnight), optional `unit`, `format` and `size` (260).
- It answers one question: when in the day? The busiest hour is brighter; the middle shows the total, or the hour looked at.
- Never use it for shares (that is `ShareBar`) or for more than one series.""",
"""const n = [4, 2, 1, 0, 0, 1, 3, 8, 16, 24, 31, 28, 19, 26, 34, 38, 33, 27, 18, 14, 17, 21, 15, 9];
  return h("div", { style: { width: 420, margin: "0 auto" } }, h(V.ChartCard, { title: "Busiest hours", sub: "Average weekday", numbers: { head: ["Hour", "Runs"], rows: n.map((v, i) => [`${String(i).padStart(2, "0")}:00`, v]) } }, h(V.DayRing, { label: "Busiest hours", hours: n, unit: "runs a day" })));"""),
"RaceChart": (388, "How a ranking changed: bars that overtake each other as the slider moves.",
"""- Consumer provides `label`, `names` (fixed order: it sets the colours), `frames` (`{ at, values }`), optional `top` (6 rows), `speed` (ms per step), `start` and `format`.
- It never plays by itself. Play, pause, or drag the slider to any moment; with reduced motion the bars jump instead of sliding.
- Six names at most, so that each keeps its colour. For one that must be read exactly, use `LineChart`.""",
"""const names = ["api", "web", "worker", "index", "docs", "tools"], m = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], v = [[40, 62, 88, 120, 141, 160], [70, 96, 110, 118, 126, 131], [12, 30, 74, 131, 178, 214], [55, 60, 66, 71, 90, 97], [22, 25, 31, 44, 46, 58], [8, 15, 19, 27, 52, 83]];
  return h(V.ChartCard, { title: "Changes by project", sub: "Total since July", numbers: { head: ["Project", ...m], rows: names.map((n, i) => [n, ...v[i]]) } },
    h(V.RaceChart, { label: "Changes by project", names, start: 4, frames: m.map((at, i) => ({ at: at + " 2026", values: Object.fromEntries(names.map((n, k) => [n, v[k][i]])) })) }));"""),
}
for name, (height, first, rules, body) in C.items():
    d = OUT / name
    d.mkdir(parents=True, exist_ok=True)
    (d / "README.md").write_text(f"# {name}\n{first}\n\n{rules}\n", encoding="utf-8", newline="\n")
    (d / "preview.html").write_text(f"""<!-- @dsCard group="Charts" height={height} -->
<style>html,body{{margin:0;height:100%;background:var(--vwsq-console-bg)}} .col{{display:flex;flex-direction:column;gap:12px}}</style>
<div id="r" class="vwsq-console-shell" style="padding:20px;min-height:100%;box-sizing:border-box"></div>
<script>
const h = React.createElement, V = window.Vaultsqware;
function Demo() {{
  {body}
}}
ReactDOM.createRoot(document.getElementById("r")).render(h(Demo));
</script>
""", encoding="utf-8", newline="\n")
print(",".join(C))
