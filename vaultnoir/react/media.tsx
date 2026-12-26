/* vaultnoir's media pieces (michael's interview, Sat, 26 Dec 2026): the window bar, search with suggestions, scene and
   person cards, the cast row and the quick look. First drawn in the Hub; the app passes data and handlers. */
import * as React from "react";
import type { ReactNode } from "react";
import {
  IconCheck, IconChevronDown, IconChevronLeft, IconChevronRight, IconFolder, IconHide, IconHome, IconMenu, IconPlus, IconSearch, IconWindowMax, IconWindowMin,
  IconWindowRestore, IconX,
} from "../icons/react";

const { useEffect, useId, useRef, useState } = React;
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
type Pic = string | ReactNode;
const pic = (p: Pic) => (typeof p === "string" ? <img src={p} alt="" loading="lazy" decoding="async" /> : p);

/* ---- window bar -------------------------------------------------------------------- */

export type WinTab = { id: string; label: string; icon?: ReactNode };
export type Crumb = { id: string; label: string };
export type MoreItem = { id: string; label: string; icon?: ReactNode; end?: ReactNode };

/** One row: home, a separator, the tabs, where you are, the search, More, the window buttons. */
export function WindowBar({ tabs, current, onTab, onClose, onNew, onHome, atHome, crumbs = [], onCrumb, search, more = [], onMore, moreOn, windowButtons, onBack, onForward, drag }: {
  tabs: WinTab[]; current: string; onTab: (id: string) => void; onClose: (id: string) => void; onNew?: () => void;
  onHome: () => void; atHome?: boolean;
  crumbs?: Crumb[]; onCrumb?: (id: string) => void;
  /** `<SuggestSearch short grows={tabs.length <= 2} />` */ search?: ReactNode;
  more?: MoreItem[]; onMore?: (id: string) => void; moreOn?: boolean;
  /** Our own window buttons, for a window without a frame. */ windowButtons?: { maximized?: boolean; onMin: () => void; onMax: () => void; onClose: () => void };
  /** Optional: most people use the mouse's side buttons or Alt and the arrows. */ onBack?: () => void; onForward?: () => void;
  /** The empty parts move the window (Electron). */ drag?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e: MouseEvent) => { if (!end.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, [open]);
  const keys = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const all = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")), i = all.indexOf(document.activeElement as HTMLElement);
    if (i >= 0) { e.preventDefault(); all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length].focus(); }
  };
  return (
    <header className={cx("vwnr-winbar", drag && "drag")}>
      {onBack && <button type="button" className="vwnr-icon-btn" aria-label="Back" title="Back" onClick={onBack}><IconChevronLeft size={18} /></button>}
      {onForward && <button type="button" className="vwnr-icon-btn" aria-label="Forward" title="Forward" onClick={onForward}><IconChevronRight size={18} /></button>}
      <button type="button" className={cx("vwnr-icon-btn", atHome && "on")} aria-label="Home" title="Home" aria-current={atHome ? "page" : undefined} onClick={onHome}><IconHome size={18} /></button>
      <span className="vwnr-winbar-sep" aria-hidden="true" />
      <div className="vwnr-wintabs" role="tablist" aria-label="Tabs" onKeyDown={keys}>
        {tabs.map((t) => (
          <div key={t.id} role="tab" className="vwnr-wintab" aria-selected={t.id === current} tabIndex={t.id === current ? 0 : -1} title={t.label}
            onClick={() => onTab(t.id)} onAuxClick={(e) => { if (e.button === 1) { e.preventDefault(); onClose(t.id); } }}
            onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTab(t.id); } if (e.key === "Delete") onClose(t.id); }}>
            {t.icon}<span>{t.label}</span>
            <button type="button" aria-label={`Close ${t.label}`} tabIndex={-1} onClick={(e) => { e.stopPropagation(); onClose(t.id); }}><IconX size={12} /></button>
          </div>
        ))}
      </div>
      {onNew && <button type="button" className="vwnr-icon-btn" aria-label="New tab" title="New tab" onClick={onNew}><IconPlus size={16} /></button>}
      <nav className="vwnr-crumbs" aria-label="Where you are">
        {crumbs.map((c, i) => (
          <React.Fragment key={c.id}>
            {i > 0 && <i aria-hidden="true">›</i>}
            <button type="button" title={c.label} aria-current={i === crumbs.length - 1 ? "page" : undefined} onClick={() => onCrumb?.(c.id)}>{c.label}</button>
          </React.Fragment>
        ))}
      </nav>
      {search}
      <div className="vwnr-winbar-end" ref={end}>
        {more.length > 0 && (
          <button type="button" className={cx("vwnr-btn ghost", moreOn && "on")} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <IconMenu size={16} /><span>More</span><IconChevronDown size={14} />
          </button>
        )}
        {open && (
          <div className="vwnr-menu at-end" role="menu">
            {more.map((m) => <button key={m.id} type="button" role="menuitem" className="vwnr-menu-item" onClick={() => { setOpen(false); onMore?.(m.id); }}>{m.icon}<span>{m.label}</span>{m.end && <span style={{ marginLeft: "auto" }}>{m.end}</span>}</button>)}
          </div>
        )}
        {windowButtons && (
          <div className="vwnr-winbuttons">
            <button type="button" aria-label="Minimize" onClick={windowButtons.onMin}><IconWindowMin size={16} /></button>
            <button type="button" aria-label={windowButtons.maximized ? "Restore" : "Maximize"} onClick={windowButtons.onMax}>{windowButtons.maximized ? <IconWindowRestore size={16} /> : <IconWindowMax size={16} />}</button>
            <button type="button" className="close" aria-label="Close" onClick={windowButtons.onClose}><IconX size={16} /></button>
          </div>
        )}
      </div>
    </header>
  );
}

/* ---- search with suggestions --------------------------------------------------------- */

export type Suggestion = { id: string; label: string; /** Group title: "Scenes", "People". */ group?: string; sub?: string; pic?: Pic; person?: boolean; icon?: ReactNode };

/** The words someone typed, marked inside a label. */
function Marked({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  return i < 0 ? <>{text}</> : <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

export function SuggestSearch({ value, onChange, items, onPick, onSubmit, help, placeholder = "Search", short, grows, startOpen }: {
  value: string; onChange: (v: string) => void; items: Suggestion[]; onPick: (id: string) => void; /** Enter with nothing chosen. */ onSubmit?: (v: string) => void;
  /** Shown while the field is empty: what can be typed, and what it does. */ help?: { type: string; does: string }[]; placeholder?: string;
  /** About 100px wide, for the window bar. */ short?: boolean; /** Widens while someone types in it: with one or two tabs open. */ grows?: boolean;
  /** Open at first (for documentation). */ startOpen?: boolean;
}) {
  const id = useId(), box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(!!startOpen), [sel, setSel] = useState(-1);
  useEffect(() => setSel(-1), [value]);
  const showHelp = !value && !!help?.length, shown = open && (showHelp || !!value);
  const choose = (x: Suggestion) => { setOpen(false); onPick(x.id); };
  return (
    <div ref={box} className={cx("vwnr-suggest", short && "short", grows && "grows")} onBlur={(e) => { if (!startOpen && !box.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <label className="vwnr-search">
        <IconSearch size={16} />
        <input type="text" role="combobox" aria-label={placeholder} aria-expanded={shown} aria-controls={id} aria-activedescendant={sel >= 0 ? `${id}-${sel}` : undefined} aria-autocomplete="list" autoComplete="off" spellCheck={false}
          placeholder={placeholder} value={value} onFocus={() => setOpen(true)} onChange={(e) => { setOpen(true); onChange(e.target.value); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); if (items.length) setSel((sel + (e.key === "ArrowDown" ? 1 : sel < 0 ? 0 : -1) + items.length) % items.length); }
            else if (e.key === "Enter") { if (shown && items[sel]) choose(items[sel]); else { setOpen(false); onSubmit?.(value); } }
            else if (e.key === "Escape") { if (shown) setOpen(false); else onChange(""); }
          }} />
      </label>
      {shown && (
        <div className="vwnr-menu vwnr-suggest-pop" id={id} role="listbox" aria-label="Suggestions" onMouseDown={(e) => e.preventDefault()}>
          {showHelp ? <div className="vwnr-suggest-help">{help!.map((h) => <React.Fragment key={h.type}><code>{h.type}</code><span>{h.does}</span></React.Fragment>)}</div>
            : items.length === 0 ? <div className="vwnr-menu-label" style={{ textTransform: "none", letterSpacing: 0 }}>No suggestion. Enter searches for “{value}”.</div>
              : items.map((x, i) => (
                <React.Fragment key={x.id}>
                  {x.group && x.group !== items[i - 1]?.group && <div className="vwnr-menu-label" role="presentation">{x.group}</div>}
                  <button type="button" id={`${id}-${i}`} role="option" aria-selected={i === sel} tabIndex={-1} className="vwnr-suggest-row" onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setSel(i)} onClick={() => choose(x)}>
                    <span className={cx("pic", x.person && "person", !x.pic && "none")}>{x.pic ? pic(x.pic) : x.icon ?? <IconSearch size={16} />}</span>
                    <span className="what"><span><Marked text={x.label} q={value} /></span>{x.sub && <span className="vwnr-small vwnr-muted">{x.sub}</span>}</span>
                  </button>
                </React.Fragment>
              ))}
        </div>
      )}
    </div>
  );
}

/* ---- cards ----------------------------------------------------------------------------- */

const press = (open?: () => void, look?: () => void) => (e: React.KeyboardEvent) => {
  if (e.target !== e.currentTarget) return;
  if (e.key === "Enter") { e.preventDefault(); open?.(); }
  if (e.key === " ") { e.preventDefault(); (look ?? open)?.(); }
};

const Mark = ({ label, children }: { label: string; children: ReactNode }) => <span className="mark" role="img" aria-label={label} title={label}>{children}</span>;

/** A video: picture, date and length on it, title and studio under it. Enter opens it, Space gives the quick look. */
export function SceneCard({ title, by, pic: p, date, length, seen, local, watched, hidden, actions, selected, onOpen, onLook }: {
  title: string; /** Studio, then who is in it. */ by?: string; pic?: Pic; date?: string; length?: string; /** 0 to 100. */ seen?: number;
  /** In the library: shown with a folder. */ local?: boolean; watched?: boolean; /** Taken out of the feed: the picture fades. */ hidden?: boolean;
  /** Icon buttons, shown on hover and focus. */ actions?: ReactNode; selected?: boolean; onOpen?: () => void; onLook?: () => void;
}) {
  return (
    <div className={cx("vwnr-card vwnr-scene", hidden && "is-hidden")} role="button" tabIndex={0} aria-selected={selected || undefined} aria-label={title} onClick={onLook ?? onOpen} onDoubleClick={onOpen} onKeyDown={press(onOpen, onLook)}>
      <div className="vwnr-card-media">
        {pic(p)}
        {date && <span className="vwnr-card-tag">{date}</span>}{length && <span className="vwnr-card-score">{length}</span>}
        {actions && <span className="vwnr-card-actions" onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>{actions}</span>}
        {seen != null && <span className="vwnr-card-seen"><i style={{ width: `${seen}%` }} /></span>}
      </div>
      <div className="vwnr-card-body">
        <div className="vwnr-card-title">
          {local && <Mark label="In your library"><IconFolder size={15} /></Mark>}{watched && <Mark label="Watched"><IconCheck size={15} /></Mark>}{hidden && <Mark label="Hidden from the feed"><IconHide size={15} /></Mark>}
         
          <span title={title}>{title}</span>
        </div>
        <div className="vwnr-card-meta">{by || "\u00a0"}</div>
      </div>
    </div>
  );
}

/** A person (tall picture) or a studio (`logo`: its mark on a plain ground). */
export function PersonCard({ name, sub, pic: p, logo, actions, selected, onOpen, onLook }: { name: string; sub?: string; pic?: Pic; logo?: boolean; actions?: ReactNode; selected?: boolean; onOpen?: () => void; onLook?: () => void }) {
  return (
    <div className="vwnr-card" role="button" tabIndex={0} aria-selected={selected || undefined} aria-label={name} onClick={onLook ?? onOpen} onDoubleClick={onOpen} onKeyDown={press(onOpen, onLook)}>
      <div className={cx("vwnr-card-media", logo ? "logo" : "poster")}>
        {p ? pic(p) : <span style={{ color: logo ? "var(--vwnr-muted)" : "var(--vwnr-on-media)", position: logo ? undefined : "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 28, fontWeight: 600 }} aria-hidden="true">{initials(name)}</span>}
        {actions && <span className="vwnr-card-actions" onClick={(e) => e.stopPropagation()}>{actions}</span>}
      </div>
      <div className="vwnr-card-body"><div className="vwnr-card-title" title={name}>{name}</div><div className="vwnr-card-meta vwnr-num">{sub || "\u00a0"}</div></div>
    </div>
  );
}
const initials = (n: string) => n.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export function CastRow({ people, onOpen }: { people: { id: string; name: string; role?: string; pic?: Pic }[]; onOpen?: (id: string) => void }) {
  return (
    <div className="vwnr-cast">{people.map((p) => (
      <button key={p.id} type="button" onClick={() => onOpen?.(p.id)}><span className="face" aria-hidden="true">{p.pic ? pic(p.pic) : <span style={{ display: "grid", placeItems: "center" }}>{initials(p.name)}</span>}</span><span>{p.name}{p.role && <span className="role"><br />{p.role}</span>}</span></button>
    ))}</div>
  );
}

/** The side panel a click opens: enough to decide, without leaving the list. The list stays usable behind it. */
export function QuickLook({ title, pic: p, facts = [], text, actions, onClose, children, inline }: { title: string; pic?: Pic; facts?: [string, ReactNode][]; text?: string; actions?: ReactNode; onClose: () => void; children?: ReactNode; /** Inside a page (for documentation). */ inline?: boolean }) {
  const id = useId(), close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    if (inline) return undefined;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [inline]);
  return (
    <aside className={cx("vwnr-peek", inline && "inline")} aria-labelledby={id}>
      <header><h4 id={id}>{title}</h4><button type="button" className="vwnr-icon-btn" aria-label="Close" onClick={onClose}><IconX size={16} /></button></header>
      <div>
        {p && <div className="vwnr-peek-pic">{pic(p)}</div>}
        {actions && <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{actions}</div>}
        {facts.length > 0 && <dl className="vwnr-facts">{facts.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>}
        {text && <p style={{ margin: 0 }}>{text}</p>}
        {children}
      </div>
    </aside>
  );
}
