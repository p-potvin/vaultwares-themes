/* vaultsqware charts (michael's interview, Sat, 26 Dec 2026), hand-drawn, no chart library. For the console region.
   Every chart: hover or arrow keys show the note for one place; ChartCard adds the title, the legend and the numbers as a table.
   Colours follow the name, never its rank: pass series in the same order everywhere. */
import * as React from "react";

const { useEffect, useMemo, useRef, useState } = React;
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export type Format = (n: number) => string;
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
export const shortNumber: Format = (n) => (Math.abs(n) >= 10000 ? compact.format(n) : n.toLocaleString("en", { maximumFractionDigits: 1 }));

/** The colour of the nth name. After the sixth: grey, and the name belongs in "Other". */
export const chartColor = (i: number) => (i >= 0 && i < 6 ? `var(--vwsq-chart-${i + 1})` : "var(--vwsq-chart-other)");

/** Round tick values from 0 (or `min`) to at least `max`. */
export function ticks(max: number, n = 4, min = 0): number[] {
  const span = max - min || 1, raw = span / n, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw)!;
  const a = Math.floor(min / step) * step, out = [];
  for (let v = a; v < max + step * 0.999; v += step) out.push(+v.toFixed(10));
  return out;
}
function useWidth(first = 600) {
  const ref = useRef<HTMLDivElement>(null), [w, setW] = useState(first);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const set = () => setW(Math.max(120, el.clientWidth)); set();
    const o = new ResizeObserver(set); o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ---- the note ---- */

export interface NoteRow { label: string; value: string; color?: string }
type Note = { x: number; y: number; title: string; rows: NoteRow[] };
const NoteBox = ({ n, w }: { n: Note | null; w: number }) => (
  <div role="status" className={cx("vwsq-note", n && "on")} style={n ? { left: n.x, top: n.y, transform: `translate(${n.x > w / 2 ? "calc(-100% - 12px)" : "12px"}, -50%)` } : undefined}>
    {n && <><span className="vwsq-note__title">{n.title}</span>{n.rows.map((r) => <span key={r.label} className="vwsq-note__row">{r.color && <i style={{ background: r.color }} />}<b>{r.value}</b>{r.label}</span>)}</>}
  </div>
);
/** The place looked at: by the mouse, or by the arrows once the chart has the focus. */
function useSpot(count: number, cols = 0) {
  const [i, setI] = useState<number | null>(null);
  const keys = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols || 1, ArrowUp: -(cols || 1) };
    if (e.key === "Escape") return setI(null);
    const next = e.key === "Home" ? 0 : e.key === "End" ? count - 1 : step[e.key] == null ? null : i == null ? 0 : i + step[e.key];
    if (next == null) return;
    e.preventDefault(); if (next >= 0 && next < count) setI(next);
  };
  return { i: i != null && i >= 0 && i < count ? i : null, setI, props: { tabIndex: 0, role: "group", onKeyDown: keys, onPointerLeave: () => setI(null), onBlur: () => setI(null) } };
}

/* ---- the frame ---- */

export interface LegendItem { name: string; color?: string; line?: boolean }
export const Legend = ({ items }: { items: LegendItem[] }) => <div className="vwsq-legend">{items.map((x, i) => <span key={x.name}><i className={x.line ? "line" : undefined} style={{ background: x.color ?? chartColor(i) }} />{x.name}</span>)}</div>;

export interface ChartCardProps { title: string; sub?: string; legend?: LegendItem[]; /** The same data as a table: headings, then rows. */ numbers?: { head: string[]; rows: (string | number)[][] }; actions?: React.ReactNode; children: React.ReactNode }
export function ChartCard({ title, sub, legend, numbers, actions, children }: ChartCardProps) {
  const [table, setTable] = useState(false);
  return (
    <section className="vwsq-panel vwsq-chart" aria-label={title}>
      <header><div><h4>{title}</h4>{sub && <p>{sub}</p>}</div>{actions}{numbers && <button type="button" className="vwsq-chart__switch" aria-pressed={table} onClick={() => setTable(!table)}>{table ? "Chart" : "Numbers"}</button>}</header>
      {table && numbers ? (
        <div className="vwsq-chart__table"><table><thead><tr>{numbers.head.map((x, i) => <th key={i} scope="col">{x}</th>)}</tr></thead><tbody>{numbers.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{typeof c === "number" ? c.toLocaleString("en") : c}</td>)}</tr>)}</tbody></table></div>
      ) : <>{legend && legend.length > 1 && <Legend items={legend} />}{children}</>}
    </section>
  );
}

/* ---- 1. figure tile ---- */

export interface FigureProps { label: string; value: string; /** Such as "+12% since last week". */ change?: string; /** Is the change good or bad? Leave it out when it is neither. */ good?: boolean; trend?: number[] }
export function Figure({ label, value, change, good, trend }: FigureProps) {
  const lo = trend ? Math.min(...trend) : 0, hi = trend ? Math.max(...trend) : 1;
  const pts = trend?.map((v, i) => [4 + (i / (trend.length - 1 || 1)) * 112, 30 - ((v - lo) / (hi - lo || 1)) * 24]);
  return (
    <div className="vwsq-figure">
      <span className="vwsq-figure__label">{label}</span><span className="vwsq-figure__value">{value}</span>
      {change && <span className={cx("vwsq-figure__change", good === true && "good", good === false && "bad")}>{change}</span>}
      {pts && <svg viewBox="0 0 120 36" aria-hidden="true"><path d={"M" + pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")} fill="none" stroke="var(--vwsq-chart-other)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="4" fill="var(--vwsq-chart-1)" /></svg>}
    </div>
  );
}

/* ---- 2. lines and areas ---- */

export interface Series { name: string; values: (number | null)[]; color?: string }
export interface LineChartProps { label: string; x: string[]; series: Series[]; /** Fills under the line; for one or two series. */ area?: boolean; height?: number; format?: Format; /** A limit or a target, dashed. */ limit?: { value: number; name: string } }
export function LineChart({ label, x, series, area, height = 220, format = shortNumber, limit }: LineChartProps) {
  const [ref, w] = useWidth(), spot = useSpot(x.length);
  const L = 44, R = 12, T = 12, B = 24, all = series.flatMap((s) => s.values.filter((v): v is number => v != null));
  const ys = ticks(Math.max(...all, limit?.value ?? 0)), top = ys[ys.length - 1] || 1;
  const px = (i: number) => L + (i / (x.length - 1 || 1)) * (w - L - R), py = (v: number) => T + (1 - v / top) * (height - T - B);
  const every = Math.max(1, Math.ceil(x.length / Math.max(2, Math.floor((w - L - R) / 72))));
  const path = (vals: (number | null)[]) => vals.map((v, i) => (v == null ? "" : `${i && vals[i - 1] != null ? "L" : "M"}${px(i).toFixed(1)} ${py(v).toFixed(1)}`)).join("");
  const note = spot.i == null ? null : { x: px(spot.i), y: T + 40, title: x[spot.i], rows: [...series.map((s, k) => ({ label: s.name, value: s.values[spot.i!] == null ? "no data" : format(s.values[spot.i!]!), color: s.color ?? chartColor(k) })), ...(limit ? [{ label: limit.name, value: format(limit.value) }] : [])] };
  return (
    <div ref={ref} className="vwsq-plot" aria-label={label} {...spot.props} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); spot.setI(Math.min(x.length - 1, Math.max(0, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (x.length - 1))))); }}>
      <svg width={w} height={height} aria-hidden="true">
        {ys.map((v) => <g key={v}><line x1={L} x2={w - R} y1={py(v)} y2={py(v)} className="grid" /><text x={L - 8} y={py(v) + 4} textAnchor="end">{format(v)}</text></g>)}
        {x.map((t, i) => i % every === 0 && <text key={i} x={px(i)} y={height - 6} textAnchor={i === 0 ? "start" : px(i) > w - R - 24 ? "end" : "middle"}>{t}</text>)}
        {series.map((s, k) => { const c = s.color ?? chartColor(k), v = s.values.every((n) => n != null); return <g key={s.name}>{area && v && <path d={`${path(s.values)}L${px(x.length - 1)} ${py(0)}L${px(0)} ${py(0)}Z`} fill={c} opacity="0.12" />}<path d={path(s.values)} fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></g>; })}
        {limit && <><line x1={L} x2={w - R} y1={py(limit.value)} y2={py(limit.value)} className="limit" /><text x={w - R} y={py(limit.value) - 6} textAnchor="end">{limit.name} {format(limit.value)}</text></>}
        {spot.i != null && <><line x1={px(spot.i)} x2={px(spot.i)} y1={T} y2={height - B} className="cross" />{series.map((s, k) => s.values[spot.i!] != null && <circle key={s.name} cx={px(spot.i!)} cy={py(s.values[spot.i!]!)} r="5" fill={s.color ?? chartColor(k)} className="dot" />)}</>}
      </svg>
      <NoteBox n={note} w={w} />
    </div>
  );
}

/* ---- 3. bars ---- */

export interface BarChartProps { label: string; rows: { name: string; value: number; note?: string; color?: string }[]; format?: Format; /** The bar the text talks about; the others turn grey. */ focus?: string }
/** One measure over names, longest first. Names on the left, the number at the end of its bar. */
export function BarChart({ label, rows, format = shortNumber, focus }: BarChartProps) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="vwsq-bars" aria-label={label}>{rows.map((r) => (
      <li key={r.name} title={r.note}><span className="name">{r.name}</span><span className="lane"><i style={{ width: `${(r.value / max) * 100}%`, background: r.color ?? (focus && focus !== r.name ? "var(--vwsq-chart-other)" : "var(--vwsq-chart-1)") }} /><b>{format(r.value)}</b></span></li>
    ))}</ul>
  );
}

/* ---- 4. histogram ---- */

export interface HistogramProps { label: string; /** `name` is the range: "1–2 s". */ buckets: { name: string; count: number }[]; height?: number; format?: Format; unit?: string; /** A line at a bucket, such as the median. */ mark?: { at: number; name: string } }
export function Histogram({ label, buckets, height = 200, format = shortNumber, unit = "", mark }: HistogramProps) {
  const [ref, w] = useWidth(), spot = useSpot(buckets.length);
  const L = 44, R = 8, T = mark ? 24 : 12, B = 24, ys = ticks(Math.max(...buckets.map((b) => b.count), 1), 3), top = ys[ys.length - 1], band = (w - L - R) / buckets.length;
  const py = (v: number) => T + (1 - v / top) * (height - T - B), every = Math.max(1, Math.ceil(56 / band)), total = buckets.reduce((a, b) => a + b.count, 0);
  const b = spot.i == null ? null : buckets[spot.i];
  return (
    <div ref={ref} className="vwsq-plot" aria-label={label} {...spot.props}>
      <svg width={w} height={height} aria-hidden="true">
        {ys.map((v) => <g key={v}><line x1={L} x2={w - R} y1={py(v)} y2={py(v)} className="grid" /><text x={L - 8} y={py(v) + 4} textAnchor="end">{format(v)}</text></g>)}
        {buckets.map((x, i) => { const h = py(0) - py(x.count), W = Math.max(2, band - 2), r = Math.min(4, h, W / 2), X = L + i * band + 1, Y = py(x.count); return (
          <g key={x.name} onPointerEnter={() => spot.setI(i)}><rect x={L + i * band} y={T} width={band} height={height - T - B} fill="transparent" />
            {x.count > 0 && <path d={`M${X} ${py(0)}V${Y + r}q0 ${-r} ${r} ${-r}H${X + W - r}q${r} 0 ${r} ${r}V${py(0)}Z`} fill={spot.i === i ? "var(--vwsq-chart-ramp-4)" : "var(--vwsq-chart-1)"} />}
            {i % every === 0 && <text x={L + (i + 0.5) * band} y={height - 6} textAnchor="middle">{x.name}</text>}</g>); })}
        {mark && <><line x1={L + (mark.at + 0.5) * band} x2={L + (mark.at + 0.5) * band} y1={T - 6} y2={py(0)} className="limit" /><text x={L + (mark.at + 0.5) * band + 6} y={T - 8}>{mark.name}</text></>}
      </svg>
      <NoteBox w={w} n={b && { x: L + (spot.i! + 0.5) * band, y: Math.max(T + 24, py(b.count)), title: b.name + (unit && ` ${unit}`), rows: [{ label: `${((b.count / (total || 1)) * 100).toFixed(1)}% of all`, value: format(b.count) }] }} />
    </div>
  );
}

/* ---- 5. heatmap ---- */

export interface HeatmapProps { label: string; rows: string[]; cols: string[]; /** One list per row. `null` is no data, drawn as an empty outline. */ values: (number | null)[][]; format?: Format; unit?: string }
export function Heatmap({ label, rows, cols, values, format = shortNumber, unit = "" }: HeatmapProps) {
  const [ref, w] = useWidth(), spot = useSpot(rows.length * cols.length, cols.length);
  const max = Math.max(...values.flat().map((v) => v ?? 0), 1), L = 44, cw = (w - L) / cols.length, ch = Math.min(26, Math.max(14, cw)), every = Math.max(1, Math.ceil(30 / cw));
  const step = (v: number) => (v === 0 ? "var(--vwsq-console-sunken)" : `var(--vwsq-chart-ramp-${Math.min(5, Math.floor((v / max) * 5) + 1)})`);
  const r = spot.i == null ? 0 : Math.floor(spot.i / cols.length), c = spot.i == null ? 0 : spot.i % cols.length, v = spot.i == null ? null : values[r]?.[c];
  return (
    <div ref={ref} className="vwsq-plot" aria-label={label} {...spot.props}>
      <svg width={w} height={rows.length * ch + 20} aria-hidden="true">
        {rows.map((name, y) => <g key={name}><text x={L - 8} y={y * ch + ch / 2 + 4} textAnchor="end">{name}</text>
          {cols.map((_, x) => { const n = values[y]?.[x], k = y * cols.length + x; return <rect key={x} x={L + x * cw + 1} y={y * ch + 1} width={Math.max(1, cw - 2)} height={ch - 2} rx="3" fill={n == null ? "none" : step(n)} stroke={spot.i === k ? "var(--vwsq-console-text-bright)" : n == null ? "var(--vwsq-chart-line)" : "none"} strokeWidth={spot.i === k ? 2 : 1} onPointerEnter={() => spot.setI(k)} />; })}</g>)}
        {cols.map((name, x) => x % every === 0 && <text key={x} x={L + (x + 0.5) * cw} y={rows.length * ch + 15} textAnchor="middle">{name}</text>)}
      </svg>
      <div className="vwsq-heatkey" aria-hidden="true">Less{[1, 2, 3, 4, 5].map((n) => <i key={n} style={{ background: `var(--vwsq-chart-ramp-${n})` }} />)}More</div>
      <NoteBox w={w} n={spot.i == null ? null : { x: L + (c + 0.5) * cw, y: (r + 0.5) * ch, title: `${rows[r]}, ${cols[c]}`, rows: [{ label: unit, value: v == null ? "no data" : format(v) }] }} />
    </div>
  );
}

/* ---- 6. timeline ---- */

export type RunState = "done" | "failed" | "running" | "warning" | "waiting";
const STATE: Record<RunState, { name: string; color: string }> = { done: { name: "Done", color: "var(--vwsq-signal-online)" }, failed: { name: "Failed", color: "var(--vwsq-signal-alert)" }, running: { name: "Running", color: "var(--vwsq-signal-relay)" }, warning: { name: "Needs a look", color: "var(--vwsq-signal-warning)" }, waiting: { name: "Waiting", color: "var(--vwsq-signal-idle)" } };
export const stateLegend = (...s: RunState[]): LegendItem[] => s.map((k) => STATE[k]);
export interface TimelineProps { label: string; from: number; to: number; rows: { name: string; runs: { from: number; to: number; state: RunState; note?: string }[] }[]; /** Writes a moment: "14:30". */ time: (t: number) => string; /** Distance between the marks under it, such as 3 hours. Without it, the width is split evenly. */ every?: number }
/** What ran when. A failed run is hatched too, so it shows without colour. */
export function Timeline({ label, from, to, rows, time, every }: TimelineProps) {
  const flat = useMemo(() => rows.flatMap((r, y) => r.runs.map((run) => ({ run, y, name: r.name }))), [rows]);
  const [ref, w] = useWidth(), spot = useSpot(flat.length), id = React.useId();
  const L = Math.min(150, w * 0.28), R = 8, H = 28, px = (t: number) => L + ((Math.min(to, Math.max(from, t)) - from) / (to - from)) * (w - L - R), n = Math.max(2, Math.floor((w - L) / 90));
  const jump = every && every * Math.ceil((to - from) / every / n), marks = jump ? Array.from({ length: Math.floor((to - from) / jump) + 1 }, (_, i) => (Math.ceil(from / jump) + i) * jump).filter((t) => t <= to) : Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
  const s = spot.i == null ? null : flat[spot.i];
  return (
    <div ref={ref} className="vwsq-plot" aria-label={label} {...spot.props}>
      <svg width={w} height={rows.length * H + 22} aria-hidden="true">
        <defs><pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--vwsq-signal-alert)" /><rect width="2" height="6" fill="var(--vwsq-console-sunken)" opacity="0.55" /></pattern></defs>
        {marks.map((t, i) => <g key={i}><line x1={px(t)} x2={px(t)} y1={0} y2={rows.length * H} className="grid" /><text x={px(t)} y={rows.length * H + 16} textAnchor={t === from ? "start" : t === to ? "end" : "middle"}>{time(t)}</text></g>)}
        {rows.map((r, y) => <text key={r.name} x={0} y={y * H + H / 2 + 4} className="name">{r.name.length > L / 7 ? r.name.slice(0, Math.floor(L / 7) - 1) + "…" : r.name}</text>)}
        {flat.map(({ run, y }, i) => <rect key={i} x={px(run.from)} y={y * H + 6} width={Math.max(4, px(run.to) - px(run.from))} height={H - 12} rx="3" fill={run.state === "failed" ? `url(#${id})` : STATE[run.state].color} stroke={spot.i === i ? "var(--vwsq-console-text-bright)" : "none"} strokeWidth="2" onPointerEnter={() => spot.setI(i)} />)}
      </svg>
      <NoteBox w={w} n={s && { x: (px(s.run.from) + px(s.run.to)) / 2, y: s.y * H + H / 2, title: s.name, rows: [{ label: `${time(s.run.from)} to ${time(s.run.to)}`, value: STATE[s.run.state].name, color: STATE[s.run.state].color }, ...(s.run.note ? [{ label: "", value: s.run.note }] : [])] }} />
    </div>
  );
}

/* ---- 7. share bar ---- */

export interface ShareBarProps { label: string; parts: { name: string; value: number; color?: string }[]; format?: Format }
/** One whole and its parts, in place of a donut. Six parts at most, "Other" last. */
export function ShareBar({ label, parts, format = shortNumber }: ShareBarProps) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1, col = (p: { name: string; color?: string }, i: number) => p.color ?? (p.name === "Other" ? chartColor(9) : chartColor(i));
  return (
    <div className="vwsq-share" role="group" aria-label={label}>
      <div className="vwsq-share__bar" aria-hidden="true">{parts.map((p, i) => p.value > 0 && <i key={p.name} title={p.name} style={{ flexGrow: p.value, background: col(p, i) }} />)}</div>
      <ul>{parts.map((p, i) => <li key={p.name}><i style={{ background: col(p, i) }} /><span>{p.name}</span><b>{Math.round((p.value / total) * 100)}%</b><small>{format(p.value)}</small></li>)}</ul>
    </div>
  );
}

/* ---- 8. box plot ---- */

export interface BoxPlotProps { label: string; rows: { name: string; min: number; q1: number; median: number; q3: number; max: number; count?: number }[]; format?: Format }
/** How spread out a measure is: the box holds the middle half, the bright line is the median, the thin line runs from the least to the most. */
export function BoxPlot({ label, rows, format = shortNumber }: BoxPlotProps) {
  const [ref, w] = useWidth(), spot = useSpot(rows.length);
  const L = Math.min(130, w * 0.28), R = 16, H = 32, xs = ticks(Math.max(...rows.map((r) => r.max), 1), 5), top = xs[xs.length - 1], px = (v: number) => L + (v / top) * (w - L - R), r = spot.i == null ? null : rows[spot.i];
  return (
    <div ref={ref} className="vwsq-plot" aria-label={label} {...spot.props}>
      <svg width={w} height={rows.length * H + 22} aria-hidden="true">
        {xs.map((v) => <g key={v}><line x1={px(v)} x2={px(v)} y1={0} y2={rows.length * H} className="grid" /><text x={px(v)} y={rows.length * H + 16} textAnchor="middle">{format(v)}</text></g>)}
        {rows.map((b, y) => { const m = y * H + H / 2; return (
          <g key={b.name} onPointerEnter={() => spot.setI(y)}><rect x={0} y={y * H} width={w} height={H} fill="transparent" /><text x={0} y={m + 4} className="name">{b.name}</text>
            <line x1={px(b.min)} x2={px(b.max)} y1={m} y2={m} stroke="var(--vwsq-chart-other)" strokeWidth="2" strokeLinecap="round" />
            <rect x={px(b.q1)} y={m - 8} width={Math.max(3, px(b.q3) - px(b.q1))} height={16} rx="4" fill={spot.i === y ? "var(--vwsq-chart-ramp-3)" : "var(--vwsq-chart-ramp-2)"} /><rect x={px(b.median) - 1.5} y={m - 11} width={3} height={22} rx="1.5" fill="var(--vwsq-console-text-bright)" /></g>); })}
      </svg>
      <NoteBox w={w} n={r && { x: px(r.median), y: spot.i! * H + H / 2, title: r.name + (r.count ? ` (${r.count.toLocaleString("en")})` : ""), rows: [{ label: "median", value: format(r.median) }, { label: "middle half", value: `${format(r.q1)} to ${format(r.q3)}` }, { label: "least to most", value: `${format(r.min)} to ${format(r.max)}` }] }} />
    </div>
  );
}

/* ---- 9. the day's ring ---- */

export interface DayRingProps { label: string; /** 24 numbers, from midnight. */ hours: number[]; format?: Format; /** Under the number in the middle. */ unit?: string; size?: number }
/** Midnight at the top, noon at the bottom. For "when in the day?", never for shares. */
export function DayRing({ label, hours, format = shortNumber, unit = "", size = 260 }: DayRingProps) {
  const spot = useSpot(24), C = size / 2, r0 = size * 0.23, r1 = C - 22, max = Math.max(...hours, 1), total = hours.reduce((a, b) => a + b, 0), hh = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
  const at = (r: number, h: number) => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2; return `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`; };
  const wedge = (a: number, b: number, h: number) => { const p = 1.2 / ((2 * Math.PI * a) / 24), q = 1.2 / ((2 * Math.PI * b) / 24); return `M${at(a, h + p)}L${at(b, h + q)}A${b} ${b} 0 0 1 ${at(b, h + 1 - q)}L${at(a, h + 1 - p)}A${a} ${a} 0 0 0 ${at(a, h + p)}Z`; };
  return (
    <div className="vwsq-plot vwsq-ring" aria-label={label} {...spot.props} style={{ width: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={C} cy={C} r={r1} className="grid" fill="none" /><circle cx={C} cy={C} r={(r0 + r1) / 2} className="grid" fill="none" />
        {hours.map((v, h) => <g key={h} onPointerEnter={() => spot.setI(h)}><path d={wedge(r0, r1, h)} fill="transparent" /><path d={wedge(r0, r0 + 2 + (r1 - r0 - 2) * (v / max), h)} fill={spot.i === h ? "var(--vwsq-chart-ramp-5)" : h === hours.indexOf(max) ? "var(--vwsq-chart-ramp-4)" : "var(--vwsq-chart-1)"} /></g>)}
        {[0, 6, 12, 18].map((h) => { const [x, y] = at(C - 9, h).split(" ").map(Number); return <text key={h} x={x} y={y + 4} textAnchor="middle">{h}</text>; })}
        <text x={C} y={C + 2} textAnchor="middle" className="big">{format(spot.i == null ? total : hours[spot.i])}</text><text x={C} y={C + 18} textAnchor="middle">{spot.i == null ? unit : `${hh(spot.i)} to ${hh(spot.i + 1)}`}</text>
      </svg>
      <span className="vwsq-sr" role="status">{spot.i != null && `${hh(spot.i)}: ${format(hours[spot.i])}`}</span>
    </div>
  );
}

/* ---- 10. race ---- */

export interface RaceChartProps { label: string; /** Every name, in a fixed order: it sets the colours. */ names: string[]; frames: { at: string; values: Record<string, number> }[]; /** Rows shown. */ top?: number; format?: Format; /** Milliseconds per frame. */ speed?: number; start?: number }
/** How a ranking changed over time. It never starts by itself; the slider reaches any moment. */
export function RaceChart({ label, names, frames, top = 6, format = shortNumber, speed = 700, start }: RaceChartProps) {
  const last = Math.max(0, frames.length - 1), [at, setI] = useState(start ?? Infinity), [play, setPlay] = useState(false), i = Math.min(at, last), f = frames[i] ?? { at: "", values: {} };
  useEffect(() => {
    if (!play) return undefined;
    const t = setTimeout(() => (i < last ? setI(i + 1) : setPlay(false)), speed);
    return () => clearTimeout(t);
  }, [play, i, last, speed]);
  const order = [...names].sort((a, b) => (f.values[b] ?? 0) - (f.values[a] ?? 0)), max = Math.max(...Object.values(f.values), 1);
  return (
    <div className="vwsq-race" role="group" aria-label={label}>
      <div className="vwsq-race__top"><button type="button" aria-label={play ? "Pause" : "Play"} onClick={() => { if (!play && i === last) setI(0); setPlay(!play); }}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">{play ? <path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M4.5 2.8v10.4L13 8z" fill="currentColor" />}</svg></button>
        <input type="range" className="vwsq-slider" aria-label="Moment" aria-valuetext={f.at} min={0} max={last} value={i} onChange={(e) => { setPlay(false); setI(+e.target.value); }} /><strong>{f.at}</strong></div>
      <ol style={{ height: Math.min(top, names.length) * 34 }}>{names.map((n) => { const p = order.indexOf(n), v = f.values[n] ?? 0; return (
        <li key={n} aria-hidden={p >= top} style={{ transform: `translateY(${Math.min(p, top) * 34}px)`, opacity: p < top ? 1 : 0, transitionDuration: play ? `${speed}ms` : undefined }}><span className="name">{n}</span><span className="lane"><i style={{ width: `${(v / max) * 100}%`, background: chartColor(names.indexOf(n)), transitionDuration: play ? `${speed}ms` : undefined }} /><b>{format(v)}</b></span></li>); })}</ol>
    </div>
  );
}
