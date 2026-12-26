/* The player's controls (michael's layout, Sat, 26 Dec 2026):
   top left the title, then the studio; top right clip, markers, who is this;
   bottom left play (larger), back, forward, volume (its slider stands up), time;
   bottom right subtitles, source, picture-in-picture, full screen;
   pins in a thin lane of their own above the progress bar; the preview picture on hover.
   It draws controls only: the app owns the <video> and passes its state. The VaultWares Redesign's player has the same places. */
import * as React from "react";
import type { ReactNode } from "react";
import {
  IconBack10, IconCheck, IconCut, IconExpand, IconFace, IconForward10, IconMarker, IconPause, IconPip, IconPlay, IconShrink, IconSource, IconSubtitles, IconVolume, IconVolumeOff,
} from "../icons/react";

const { useEffect, useRef, useState } = React;
export type PlayerMenu = { items: { id: string; label: string; on?: boolean }[]; onPick: (id: string) => void; on?: boolean };
export type Pin = { id: string; at: number; label: string; /** A CSS colour; amber by default. */ color?: string };
export interface PlayerProps {
  title: string; studio?: string; onStudio?: () => void;
  time: number; length: number; /** Seconds downloaded. */ loaded?: number;
  playing: boolean; onPlay: () => void; onSeek: (seconds: number) => void; volume: number; onVolume: (v: number) => void;
  /** Clip, markers and "who is this": a button shows for each one given. `active` marks the one whose panel is open. */
  onClip?: () => void; onMarkers?: () => void; onWho?: () => void; active?: "clip" | "markers" | "who";
  subtitles?: PlayerMenu; source?: PlayerMenu; onPip?: () => void; full?: boolean; onFull?: () => void;
  pins?: Pin[]; onPin?: (id: string) => void;
  /** The preview picture at a moment of the video. */ preview?: (seconds: number) => ReactNode;
  /** The <video> element, and any panel the app opens over it. */ children?: ReactNode;
  /** Seconds without a move before the controls hide while playing. 0 keeps them. */ hideAfter?: number;
  /** Pins the preview at a moment (for documentation). */ peekAt?: number; words?: Partial<typeof en>;
}
const en = { play: "Play", pause: "Pause", back: "Back 10 seconds", forward: "Forward 10 seconds", volume: "Volume", mute: "Mute", unmute: "Unmute", subtitles: "Subtitles", source: "Source and quality", pip: "Picture in picture", full: "Full screen", small: "Leave full screen", position: "Position", clip: "Clip a moment", markers: "Markers", who: "Who is this?" };
export const clock = (s: number) => { const t = Math.max(0, Math.floor(s)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, x = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };

export function Player(p: PlayerProps) {
  const w = { ...en, ...p.words };
  const box = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), last = useRef(p.volume || 0.8), timer = useRef(0);
  const [open, setOpen] = useState<"" | "subtitles" | "source">(""), [peek, setPeek] = useState<{ at: number; label?: string } | null>(p.peekAt != null ? { at: p.peekAt } : null), [idle, setIdle] = useState(false);
  const rest = () => setPeek(p.peekAt != null ? { at: p.peekAt } : null);
  const at = (x: number) => { const r = track.current!.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / r.width)) * p.length; };
  const wake = () => {
    setIdle(false); clearTimeout(timer.current);
    if (p.hideAfter && p.playing && !open && !p.active) timer.current = window.setTimeout(() => { if (!box.current?.querySelector(":focus-visible")) setIdle(true); }, p.hideAfter * 1000);
  };
  useEffect(() => { wake(); return () => clearTimeout(timer.current); }, [p.playing, open, p.active]); // eslint-disable-line react-hooks/exhaustive-deps
  const jump = (d: number) => p.onSeek(Math.min(p.length, Math.max(0, p.time + d)));
  const mute = () => { if (p.volume) { last.current = p.volume; p.onVolume(0); } else p.onVolume(last.current); };
  const key = (e: React.KeyboardEvent) => {
    wake();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && open) { e.stopPropagation(); return setOpen(""); }
    const el = e.target as HTMLElement;
    if (el.matches("input, textarea, select") || (el.matches("button") && (e.key === " " || e.key === "Enter")) || open) return;
    const run: Record<string, () => void> = { " ": p.onPlay, k: p.onPlay, ArrowLeft: () => jump(-10), ArrowRight: () => jump(10), j: () => jump(-10), l: () => jump(10), m: mute, f: () => p.onFull?.(), ArrowUp: () => p.onVolume(Math.min(1, p.volume + 0.05)), ArrowDown: () => p.onVolume(Math.max(0, p.volume - 0.05)) };
    const go = run[e.key]; if (go) { e.preventDefault(); go(); }
  };
  const pct = (s: number) => `${p.length ? (s / p.length) * 100 : 0}%`;
  const menu = open && p[open];
  const Btn = (label: string, icon: ReactNode, onClick: () => void, on?: boolean, cls?: string) => <button type="button" className={cls} aria-label={label} title={label} aria-pressed={on} onClick={onClick}>{icon}</button>;
  return (
    <div ref={box} className={"vwnr-player" + (p.full ? " full" : "") + (idle ? " idle" : "")} tabIndex={0} role="region" aria-label={p.title} onKeyDown={key} onPointerMove={wake}>
      {p.children}
      <div className="top">
        <div className="name"><strong title={p.title}>{p.title}</strong>{p.studio && (p.onStudio ? <span><button type="button" onClick={p.onStudio}>{p.studio}</button></span> : <span>{p.studio}</span>)}</div>
        <div className="set">
          {p.onClip && Btn(w.clip, <IconCut size={18} />, p.onClip, p.active === "clip")}
          {p.onMarkers && Btn(w.markers, <IconMarker size={18} />, p.onMarkers, p.active === "markers")}
          {p.onWho && Btn(w.who, <IconFace size={18} />, p.onWho, p.active === "who")}
        </div>
      </div>
      <div className="bottom">
        {!!p.pins?.length && (
          <div className="lane">{p.pins.map((x) => (
            <button key={x.id} type="button" aria-label={`${x.label}, ${clock(x.at)}`} style={{ left: pct(x.at), "--pin": x.color } as React.CSSProperties} onClick={() => (p.onPin ? p.onPin(x.id) : p.onSeek(x.at))}
              onPointerEnter={() => setPeek(x)} onPointerLeave={rest} onFocus={() => setPeek(x)} onBlur={rest} />
          ))}</div>
        )}
        <div ref={track} className="track" role="slider" tabIndex={0} aria-label={w.position} aria-valuemin={0} aria-valuemax={Math.round(p.length)} aria-valuenow={Math.round(p.time)} aria-valuetext={clock(p.time)}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); p.onSeek(at(e.clientX)); }}
          onPointerMove={(e) => { const t = at(e.clientX); setPeek({ at: t }); if (e.buttons & 1) p.onSeek(t); }} onPointerLeave={rest}>
          {p.loaded != null && <i style={{ width: pct(p.loaded) }} />}<i className="done" style={{ width: pct(p.time) }} /><b style={{ left: pct(p.time) }} />
          {peek && <span className="peek" style={{ left: `clamp(84px, ${pct(peek.at)}, calc(100% - 84px))` }}>{p.preview?.(peek.at)}{clock(peek.at)}{peek.label && <em>{peek.label}</em>}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div className="set">
            {Btn(p.playing ? w.pause : w.play, p.playing ? <IconPause size={24} /> : <IconPlay size={24} />, p.onPlay, undefined, "play")}
            {Btn(w.back, <IconBack10 size={22} />, () => jump(-10))}
            {Btn(w.forward, <IconForward10 size={22} />, () => jump(10))}
            <span className="vol hide-narrow">
              {Btn(p.volume ? w.mute : w.unmute, p.volume ? <IconVolume size={19} /> : <IconVolumeOff size={19} />, mute)}
              <span className="pop"><input type="range" aria-label={w.volume} min={0} max={1} step={0.05} value={p.volume} onChange={(e) => p.onVolume(+e.target.value)} /></span>
            </span>
            <span className="time">{clock(p.time)} / {clock(p.length)}</span>
          </div>
          <div className="set end">
            {p.subtitles && <button type="button" aria-label={w.subtitles} title={w.subtitles} aria-haspopup="menu" aria-expanded={open === "subtitles"} aria-pressed={p.subtitles.on} onClick={() => setOpen(open === "subtitles" ? "" : "subtitles")}><IconSubtitles size={19} /></button>}
            {p.source && <button type="button" aria-label={w.source} title={w.source} aria-haspopup="menu" aria-expanded={open === "source"} onClick={() => setOpen(open === "source" ? "" : "source")}><IconSource size={19} /></button>}
            {p.onPip && Btn(w.pip, <IconPip size={19} />, p.onPip, undefined, "hide-narrow")}
            {p.onFull && Btn(p.full ? w.small : w.full, p.full ? <IconShrink size={19} /> : <IconExpand size={19} />, p.onFull)}
          </div>
        </div>
      </div>
      {menu && (
        <div className="vwnr-menu" role="menu" aria-label={open === "source" ? w.source : w.subtitles}>
          {menu.items.map((x) => <button key={x.id} type="button" role="menuitemradio" aria-checked={!!x.on} className="vwnr-menu-item" onClick={() => { menu.onPick(x.id); setOpen(""); }}><span>{x.label}</span>{x.on && <span style={{ marginLeft: "auto" }}><IconCheck size={16} /></span>}</button>)}
        </div>
      )}
    </div>
  );
}
