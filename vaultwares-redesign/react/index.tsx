/* VaultWares Redesign: typed React wrappers over the vwr-* classes (React 18+). Load redesign.css and components.css once.
   No state library, no router: the app passes values and handlers. */
import * as React from "react";
import {
  IconAlertTriangle, IconCheck, IconCheckCircle, IconClose, IconInfo, IconMenu, IconSearch, IconStar, IconStarFilled,
} from "../icons/react";

export * from "../icons/react";
export { Player, clock, type PlayerProps, type PlayerMenu } from "./player";

const { useCallback, useEffect, useId, useRef, useState } = React;
type Div = React.HTMLAttributes<HTMLDivElement>;
export type Tone = "success" | "info" | "warning" | "danger";
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const toneIcon = { success: IconCheckCircle, info: IconInfo, warning: IconAlertTriangle, danger: IconAlertTriangle };

/* ---- settings an app keeps ---- */

/** Screen and motion, written on <html>. `screen: "auto"` lets the width decide. Reduced motion is off by default. */
export function useScreen(screen: "auto" | "computer" | "phone" | "tv" = "auto", reducedMotion = false) {
  useEffect(() => {
    const el = document.documentElement;
    if (screen === "auto") el.removeAttribute("data-screen"); else el.setAttribute("data-screen", screen);
    el.setAttribute("data-motion", reducedMotion ? "reduced" : "full");
  }, [screen, reducedMotion]);
}

/* ---- buttons and navigation ---- */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** `main` is the one filled violet button of a view. `quiet` has no box. `danger` destroys something. */
  kind?: "normal" | "main" | "quiet" | "danger";
  size?: "normal" | "small";
  icon?: React.ReactNode;
  /** Shows a spinner and stops clicks; the label stays, so the button keeps its width. */
  busy?: boolean;
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { kind = "normal", size = "normal", icon, busy, className, children, disabled, ...rest }, ref) {
  return (
    <button ref={ref} type="button" aria-busy={busy || undefined} disabled={disabled || busy}
      className={cx("vwr-btn", kind !== "normal" && kind, size === "small" && "small", className)} {...rest}>
      {busy ? <span className="vwr-spinner" style={{ width: 16, height: 16 }} /> : icon}{children}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, "icon" | "busy"> { /** Read aloud, and shown as the tooltip. */ label: string }
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, kind = "quiet", size = "normal", className, children, ...rest }, ref) {
  return (
    <button ref={ref} type="button" aria-label={label} title={label}
      className={cx("vwr-btn icon", kind !== "normal" && kind, size === "small" && "small", className)} {...rest}>{children}</button>
  );
});

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { on?: boolean }
export const Chip = ({ on = false, className, children, ...rest }: ChipProps) => (
  <button type="button" aria-pressed={on} className={cx("vwr-chip", className)} {...rest}>{on && <IconCheck size={14} />}{children}</button>
);

/** Left and right arrows move between the items matching `sel`; Home and End jump. */
function arrows(e: React.KeyboardEvent, sel: string, vertical = false) {
  const [prev, next] = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
  if (![prev, next, "Home", "End"].includes(e.key)) return;
  const all = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(sel));
  const i = all.indexOf(document.activeElement as HTMLElement);
  const to = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : (i + (e.key === next ? 1 : -1) + all.length) % all.length;
  e.preventDefault();
  all[to]?.focus();
}

export interface TabsProps { items: { id: string; label: string; count?: number }[]; current: string; onChange: (id: string) => void; label?: string }
export const Tabs = ({ items, current, onChange, label }: TabsProps) => (
  <div className="vwr-tabs" role="tablist" aria-label={label} onKeyDown={(e) => arrows(e, "[role=tab]")}>
    {items.map((t) => (
      <button key={t.id} type="button" role="tab" className="vwr-tab" aria-selected={t.id === current} tabIndex={t.id === current ? 0 : -1} onClick={() => onChange(t.id)}>
        {t.label}{t.count != null && <> <span className="vwr-data vwr-muted">{t.count.toLocaleString()}</span></>}
      </button>
    ))}
  </div>
);

export interface TopBarProps { name: React.ReactNode; logo?: React.ReactNode; pages: { id: string; label: string }[]; current: string; onGo: (id: string) => void; end?: React.ReactNode }
/** On a phone the pages move into a bottom sheet opened by the menu button. */
export function TopBar({ name, logo, pages, current, onGo, end }: TopBarProps) {
  return (
    <header className="vwr-bar">
      <span className="vwr-bar-name">{logo}{name}</span>
      <nav aria-label="Pages">
        {pages.map((p) => <button key={p.id} type="button" aria-current={p.id === current ? "page" : undefined} onClick={() => onGo(p.id)}>{p.label}</button>)}
      </nav>
      {end && <div className="vwr-bar-end">{end}</div>}
    </header>
  );
}

export type MenuItem = { id: string; label: string; icon?: React.ReactNode; end?: React.ReactNode; on?: boolean; danger?: boolean } | { label: string; heading: true } | { line: true };
export interface MenuProps { items: MenuItem[]; onPick: (id: string) => void; label?: string; className?: string }
export function Menu({ items, onPick, label, className }: MenuProps) {
  return (
    <div className={cx("vwr-menu", className)} role="menu" aria-label={label} onKeyDown={(e) => arrows(e, "button", true)}>
      {items.map((it, i) => "line" in it ? <div key={i} className="vwr-menu-line" role="separator" />
        : "heading" in it ? <div key={i} className="vwr-menu-label">{it.label}</div>
          : (
            <button key={it.id} type="button" role={it.on == null ? "menuitem" : "menuitemradio"} aria-checked={it.on} className={it.danger ? "danger" : undefined} onClick={() => onPick(it.id)}>
              {it.icon}<span>{it.label}</span>
              {it.on ? <span className="end"><IconCheck size={18} /></span> : it.end != null && <span className="end vwr-muted vwr-data">{it.end}</span>}
            </button>
          ))}
    </div>
  );
}

/* ---- forms ---- */

export interface FieldProps { label: string; hint?: string; error?: string; children: React.ReactElement }
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  return (
    <label className="vwr-field">
      <span>{label}</span>
      {React.cloneElement(children, { "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? id : undefined } as object)}
      {error ? <small id={id} className="bad"><IconAlertTriangle size={14} />{error}</small> : hint && <small id={id}>{hint}</small>}
    </label>
  );
}
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => <input ref={ref} className={cx("vwr-input", className)} {...p} />);
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => <textarea ref={ref} className={cx("vwr-input", className)} {...p} />);
export const Select = ({ className, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) => <select className={cx("vwr-input", className)} {...p} />;

export interface SearchProps {
  value: string; onChange: (v: string) => void; placeholder?: string; label?: string;
  /** Shown under the field while it has text. */
  found?: { id: string; title: string; sub?: string; pic?: string | React.ReactNode }[];
  onPick?: (id: string) => void;
}
export function Search({ value, onChange, placeholder = "Search", label = "Search", found, onPick }: SearchProps) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} onKeyDown={(e) => {
      if (e.key === "Escape") return onChange("");
      if (found?.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) arrows(e, "input, .vwr-found button", true);
    }}>
      <div className="vwr-search" role="search">
        <IconSearch size={18} />
        <input type="text" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
        {value && <button type="button" aria-label="Clear" onClick={() => { onChange(""); box.current?.querySelector("input")?.focus(); }}><IconClose size={16} /></button>}
      </div>
      {value && found && (
        <div className="vwr-menu vwr-found" aria-label="Results">
          {found.length === 0 && <div className="vwr-menu-label">Nothing matches “{value}”.</div>}
          {found.map((f) => (
            <button key={f.id} type="button" onClick={() => onPick?.(f.id)}>
              {pic(f.pic) ?? <i />}
              <span><strong>{f.title}</strong>{f.sub && <><br /><span className="vwr-muted">{f.sub}</span></>}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export interface CheckProps { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; disabled?: boolean }
/** For a setting that applies at once. */
export const Switch = ({ checked, onChange, children, disabled }: CheckProps) => (
  <label className="vwr-switch"><input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><i aria-hidden="true" /><span>{children}</span></label>
);
/** For picking things in a form or a list. */
export const Checkbox = ({ checked, onChange, children, disabled }: CheckProps) => (
  <label className="vwr-check"><input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>
);
export interface SliderProps { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string }
export const Slider = ({ value, onChange, min = 0, max = 100, step = 1, label }: SliderProps) => (
  <input className="vwr-slider" type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
);

/* ---- content ---- */

export interface CardProps extends Omit<Div, "title"> { title?: React.ReactNode; action?: React.ReactNode; /** 28px corners: one per public page. */ feature?: boolean }
export const Card = ({ title, action, feature, className, children, ...rest }: CardProps) => (
  <section className={cx("vwr-card", feature && "feature", className)} {...rest}>
    {(title || action) && <header>{title && <h3>{title}</h3>}{action}</header>}
    {children}
  </section>
);

export interface TableProps<T> { columns: { key: string; label: string; num?: boolean; cell?: (row: T) => React.ReactNode }[]; rows: T[]; rowKey: (row: T) => string; selected?: string; caption?: string }
export function Table<T>({ columns, rows, rowKey, selected, caption }: TableProps<T>) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="vwr-table">
        {caption && <caption className="vwr-sr">{caption}</caption>}
        <thead><tr>{columns.map((c) => <th key={c.key} scope="col" className={c.num ? "num" : undefined}>{c.label}</th>)}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={rowKey(r)} aria-selected={selected === rowKey(r) || undefined}>
            {columns.map((c) => <td key={c.key} className={c.num ? "num" : undefined}>{c.cell ? c.cell(r) : String((r as Record<string, unknown>)[c.key] ?? "")}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export interface BadgeProps { tone?: Tone | "violet"; /** A status light before the word; `live` breathes slowly. */ light?: boolean | "live"; children: React.ReactNode }
export const Badge = ({ tone, light, children }: BadgeProps) => (
  <span className={cx("vwr-badge", tone)}>{light && <i className={cx("vwr-light", light === "live" && "live")} />}{children}</span>
);

export interface RatingProps { value: number; onChange?: (v: number) => void; label?: string }
/** Gold, because a rating signs a title. With `onChange` it takes a rating; press the same star to clear it. */
export function Rating({ value, onChange, label = "Rating" }: RatingProps) {
  if (!onChange) return <span className="vwr-score" role="img" aria-label={`${label}: ${value}`}><IconStarFilled size={14} />{value.toFixed(1)}</span>;
  return (
    <span className="vwr-rating" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n} of 5`} aria-pressed={n === value} onClick={() => onChange(n === value ? 0 : n)}>
          {n <= value ? <IconStarFilled size={20} /> : <IconStar size={20} />}
        </button>
      ))}
    </span>
  );
}

/* ---- feedback ---- */

export interface AlertProps { tone?: Tone; title: string; children?: React.ReactNode; action?: React.ReactNode }
export function Alert({ tone = "danger", title, children, action }: AlertProps) {
  const I = toneIcon[tone];
  return <div className={cx("vwr-alert", tone)} role={tone === "danger" ? "alert" : "status"}><I size={20} /><div><strong>{title}</strong>{children && <p>{children}</p>}</div>{action}</div>;
}
export interface ProgressProps { /** 0 to 100. Leave it out when the end is unknown. */ value?: number; label: string }
export const Progress = ({ value, label }: ProgressProps) => (
  <div className={cx("vwr-progress", value == null && "busy")} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><i style={value == null ? undefined : { width: `${value}%` }} /></div>
);
export const Spinner = ({ label = "Loading" }: { label?: string }) => <span className="vwr-spinner" role="status" aria-label={label} />;
export const Skeleton = ({ line, style }: { line?: boolean; style?: React.CSSProperties }) => <div className={cx("vwr-skeleton", line && "line")} style={style} aria-hidden="true" />;
export interface EmptyProps { icon?: React.ReactNode; title: string; children?: React.ReactNode; action?: React.ReactNode }
export const Empty = ({ icon, title, children, action }: EmptyProps) => <div className="vwr-empty">{icon}<h3>{title}</h3>{children && <p>{children}</p>}{action}</div>;

export interface ToastItem { id: string | number; text: string; tone?: Tone }
export interface ToastsProps { items: ToastItem[]; onClose: (id: ToastItem["id"]) => void; /** Milliseconds before a toast leaves by itself; errors stay. */ life?: number; style?: React.CSSProperties }
export function Toasts({ items, onClose, life = 6000, style }: ToastsProps) {
  const close = useRef(onClose); close.current = onClose;
  const key = items.filter((t) => t.tone !== "danger").map((t) => t.id).join();
  useEffect(() => {
    if (!life || !key) return;
    const t = setTimeout(() => close.current(items.find((x) => x.tone !== "danger")!.id), life);
    return () => clearTimeout(t);
  }, [key, life]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="vwr-toasts" role="status" aria-live="polite" style={style}>
      {items.map((t) => { const I = toneIcon[t.tone ?? "info"]; return <div key={t.id} className={cx("vwr-toast", t.tone)}><I size={18} /><span>{t.text}</span><IconButton label="Close" size="small" onClick={() => onClose(t.id)}><IconClose size={16} /></IconButton></div>; })}
    </div>
  );
}
export const Tooltip = ({ text, open, children }: { text: string; open?: boolean; children: React.ReactElement }) => {
  const id = useId();
  return <span className={cx("vwr-tip", open && "open")}>{React.cloneElement(children, { "aria-describedby": id } as object)}<span role="tooltip" id={id}>{text}</span></span>;
};

/* ---- windows ---- */

/** Keeps Tab inside, closes on Escape and gives the focus back. */
export function useTrap(onClose: () => void, focus = true) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const el = ref.current, before = document.activeElement as HTMLElement | null;
    if (!el) return;
    const list = () => Array.from(el.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex='0']"));
    if (focus) (el.querySelector<HTMLElement>("[data-autofocus]") ?? el.querySelector<HTMLElement>("input, textarea, select, footer button") ?? list()[0] ?? el).focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); close.current(); }
      if (e.key !== "Tab") return;
      const all = list(), first = all[0], last = all[all.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    el.addEventListener("keydown", key);
    return () => { el.removeEventListener("keydown", key); if (focus) before?.focus?.({ preventScroll: true }); };
  }, [focus]);
  return ref;
}
export interface DialogProps { title: string; children: React.ReactNode; actions?: React.ReactNode; onClose: () => void; /** Inside a page, without the dimmed background (for documentation). */ inline?: boolean }
export function Dialog({ title, children, actions, onClose, inline }: DialogProps) {
  const ref = useTrap(onClose, !inline), id = useId();
  const box = (
    <div ref={ref} className="vwr-dialog" role="dialog" aria-modal={!inline} aria-labelledby={id} tabIndex={-1}>
      <header><h3 id={id}>{title}</h3><IconButton label="Close" onClick={onClose}><IconClose /></IconButton></header>
      <div>{children}</div>
      {actions && <footer>{actions}</footer>}
    </div>
  );
  return inline ? box : <div className="vwr-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>{box}</div>;
}
/** The phone's menu: slides up from the bottom edge. */
export function Sheet({ label, children, onClose, inline }: { label: string; children: React.ReactNode; onClose: () => void; inline?: boolean }) {
  const ref = useTrap(onClose, !inline);
  const box = <div ref={ref} className="vwr-sheet" role="dialog" aria-modal={!inline} aria-label={label} tabIndex={-1}>{children}</div>;
  return inline ? box : <div className="vwr-scrim" style={{ alignItems: "end", padding: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>{box}</div>;
}
export const MenuButton = ({ onClick }: { onClick: () => void }) => <IconButton label="Menu" onClick={onClick}><IconMenu /></IconButton>;

/* ---- media ---- */

export interface PosterProps {
  title: string; sub?: string; /** A picture address, or any element that fills the frame. */ pic?: string | React.ReactNode;
  /** 16:9 instead of 2:3. */ wide?: boolean; /** 0 to 10, in gold. */ score?: number; /** A short word in the corner, such as "New". */ tag?: string;
  /** 0 to 100: how much was watched. */ seen?: number; onOpen?: () => void; on?: boolean;
}
function pic(p: PosterProps["pic"]) { return typeof p === "string" ? <img src={p} alt="" loading="lazy" /> : p; }
export const Poster = ({ title, sub, pic: p, wide, score, tag, seen, onOpen, on }: PosterProps) => (
  <button type="button" className={cx("vwr-poster", wide && "wide", on && "on")} onClick={onOpen}>
    <span className="vwr-poster-pic">
      {pic(p)}
      {score != null ? <span className="corner vwr-score"><IconStarFilled size={14} /><span className="vwr-sr">Rating </span>{score.toFixed(1)}</span> : tag && <span className="corner">{tag}</span>}
      {seen != null && <span className="seen"><i style={{ width: `${seen}%` }} /><span className="vwr-sr">{seen}% watched</span></span>}
    </span>
    <span style={{ minWidth: 0 }}><strong title={title}>{title}</strong>{sub && <span className="sub">{sub}</span>}</span>
  </button>
);

/** A titled row that scrolls sideways. Arrow keys move along it, which is also how a remote drives it. */
export const PosterRow = ({ title, action, children, wide }: { title: string; action?: React.ReactNode; children: React.ReactNode; wide?: boolean }) => (
  <section className="vwr-row" aria-label={title}>
    <header><h3>{title}</h3>{action}</header>
    <div style={wide ? { gridAutoColumns: "calc(var(--vwr-poster) * 1.6)" } : undefined}
      onKeyDown={(e) => (e.key === "ArrowLeft" || e.key === "ArrowRight") && arrows(e, ".vwr-poster")}
      onFocus={(e) => e.target.scrollIntoView?.({ block: "nearest", inline: "nearest" })}>{children}</div>
  </section>
);

export interface TitleHeaderProps { title: string; pic?: PosterProps["pic"]; /** Year, length, genres: short facts in one line. */ facts?: React.ReactNode[]; score?: number; text?: string; actions?: React.ReactNode }
export const TitleHeader = ({ title, pic: p, facts = [], score, text, actions }: TitleHeaderProps) => (
  <div className="vwr-hero">
    <div className="vwr-poster-pic">{pic(p)}</div>
    <div>
      <h1>{title}</h1>
      <div className="facts">{score != null && <Rating value={score} />}{facts.map((f, i) => <span key={i}>{f}</span>)}</div>
      {text && <p>{text}</p>}
      {actions && <div className="do">{actions}</div>}
    </div>
  </div>
);

export interface Episode { id: string; n: number; title: string; text?: string; length?: string; pic?: PosterProps["pic"]; seen?: number }
export const EpisodeList = ({ items, current, onOpen }: { items: Episode[]; current?: string; onOpen?: (id: string) => void }) => (
  <div className="vwr-episodes" onKeyDown={(e) => arrows(e, ".vwr-episode", true)}>
    {items.map((e) => (
      <button key={e.id} type="button" className="vwr-episode" aria-current={e.id === current || undefined} onClick={() => onOpen?.(e.id)}>
        <span className="n">{e.n}</span>
        <span className="vwr-poster-pic">{pic(e.pic)}{e.seen != null && <span className="seen"><i style={{ width: `${e.seen}%` }} /></span>}</span>
        <span style={{ minWidth: 0 }}><strong>{e.title}</strong>{e.text && <span className="text">{e.text}</span>}</span>
        <span className="vwr-data vwr-muted">{e.length}</span>
      </button>
    ))}
  </div>
);

export interface Person { id: string; name: string; role?: string; pic?: string }
export const PeopleRow = ({ people, onOpen }: { people: Person[]; onOpen?: (id: string) => void }) => (
  <div className="vwr-people">{people.map((p) => (
    <button key={p.id} type="button" className="vwr-person" onClick={() => onOpen?.(p.id)}>
      {p.pic ? <img src={p.pic} alt="" loading="lazy" /> : <i aria-hidden="true">{p.name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("")}</i>}
      <span style={{ minWidth: 0 }}><strong>{p.name}</strong>{p.role && <span>{p.role}</span>}</span>
    </button>
  ))}</div>
);

export interface Photo { id: string; pic: PosterProps["pic"]; /** Width divided by height. */ ratio: number; label: string }
/** Pictures keep their shape: every row is as high as the next and fills the width. */
export function PhotoGrid({ title, photos, picked, onPick }: { title?: string; photos: Photo[]; picked?: string[]; onPick?: (id: string) => void }) {
  const click = useCallback((id: string) => onPick?.(id), [onPick]);
  return (
    <section className="vwr-photos">{title && <h3>{title}</h3>}
      <div>{photos.map((p) => (
        <button key={p.id} type="button" className="vwr-photo" aria-label={p.label} aria-pressed={picked?.includes(p.id) ?? false} onClick={() => click(p.id)} style={{ flexBasis: `${p.ratio * 150}px`, flexGrow: p.ratio, maxWidth: `${p.ratio * 260}px` }}>
          {pic(p.pic)}<span className="pick"><IconCheck size={14} /></span>
        </button>
      ))}</div>
    </section>
  );
}

/** The paper ground, for reading pages and printed documents. */
export const Paper = ({ children }: { children: React.ReactNode }) => <article className="vwr vwr-paper" data-theme="paper">{children}</article>;
