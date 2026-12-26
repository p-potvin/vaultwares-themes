/* The player's controls (michael's layout, Sat, 26 Dec 2026), the same places as vaultnoir's:
   top left the title, top right the page's own actions; bottom left play, back, forward, volume (vertical), time;
   bottom right subtitles, source, picture-in-picture, full screen; the progress bar above, with a preview picture.
   It draws controls only: the app owns the <video> and passes its state. */
import * as React from "react";
import {
  IconCompress, IconFullscreen, IconPause, IconPictureInPicture, IconPlay, IconBack10, IconForward10, IconSliders, IconSubtitles,
  IconVolume, IconVolumeMute,
} from "../icons/react";
import { Menu, type MenuItem } from "./index";

const { useEffect, useRef, useState } = React;
export type PlayerMenu = { items: MenuItem[]; onPick: (id: string) => void; on?: boolean };
export interface PlayerProps {
  title: string; /** Under the title: the episode, the channel. */ by?: string;
  time: number; length: number; /** Seconds downloaded. */ loaded?: number;
  playing: boolean; onPlay: () => void; onSeek: (seconds: number) => void;
  volume: number; onVolume: (v: number) => void;
  subtitles?: PlayerMenu; source?: PlayerMenu; onPip?: () => void; full?: boolean; onFull?: () => void;
  /** Buttons for the top right corner. */ actions?: React.ReactNode;
  /** The preview picture at a moment of the video. */ preview?: (seconds: number) => React.ReactNode;
  /** The <video> element. */ children?: React.ReactNode;
  /** Seconds without a move before the controls hide while playing. 0 keeps them. */ hideAfter?: number;
  /** Pins the preview picture at a moment (for documentation). */ peekAt?: number;
  words?: Partial<typeof en>;
}
const en = { play: "Play", pause: "Pause", back: "Back 10 seconds", forward: "Forward 10 seconds", volume: "Volume", mute: "Mute", unmute: "Unmute", subtitles: "Subtitles", source: "Source and quality", pip: "Picture in picture", full: "Full screen", small: "Leave full screen", position: "Position" };
export const clock = (s: number) => { const t = Math.max(0, Math.floor(s)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, x = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };

export function Player(p: PlayerProps) {
  const w = { ...en, ...p.words };
  const box = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), last = useRef(p.volume || 0.8), timer = useRef(0);
  const [open, setOpen] = useState<"" | "subtitles" | "source">(""), [peek, setPeek] = useState<number | null>(p.peekAt ?? null), [idle, setIdle] = useState(false);
  const at = (x: number) => { const r = track.current!.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / r.width)) * p.length; };
  const wake = () => {
    setIdle(false); clearTimeout(timer.current);
    if (p.hideAfter && p.playing && !open) timer.current = window.setTimeout(() => { if (!box.current?.querySelector(":focus-visible")) setIdle(true); }, p.hideAfter * 1000);
  };
  useEffect(() => { wake(); return () => clearTimeout(timer.current); }, [p.playing, open]); // eslint-disable-line react-hooks/exhaustive-deps
  const jump = (d: number) => p.onSeek(Math.min(p.length, Math.max(0, p.time + d)));
  const mute = () => { if (p.volume) { last.current = p.volume; p.onVolume(0); } else p.onVolume(last.current); };
  const key = (e: React.KeyboardEvent) => {
    wake();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && open) { e.stopPropagation(); return setOpen(""); }
    const el = e.target as HTMLElement, typing = el.matches("input"), pressing = el.matches("button") && (e.key === " " || e.key === "Enter");
    if (typing || pressing || open) return;
    const run: Record<string, () => void> = { " ": p.onPlay, k: p.onPlay, ArrowLeft: () => jump(-10), ArrowRight: () => jump(10), j: () => jump(-10), l: () => jump(10), m: mute, f: () => p.onFull?.(), ArrowUp: () => p.onVolume(Math.min(1, p.volume + 0.05)), ArrowDown: () => p.onVolume(Math.max(0, p.volume - 0.05)) };
    const go = run[e.key]; if (go) { e.preventDefault(); go(); }
  };
  const pct = (s: number) => `${p.length ? (s / p.length) * 100 : 0}%`;
  const menu = open && p[open];
  return (
    <div ref={box} className={"vwr-player" + (p.full ? " full" : "") + (idle ? " idle" : "")} data-theme="console" tabIndex={0} aria-label={p.title} role="region" onKeyDown={key} onPointerMove={wake}>
      {p.children}
      <div className="top">
        <div style={{ minWidth: 0 }}><span className="name">{p.title}</span>{p.by && <span className="by">{p.by}</span>}</div>
        {p.actions && <div className="set">{p.actions}</div>}
      </div>
      <div className="bottom">
        <div ref={track} className="track" role="slider" tabIndex={0} aria-label={w.position} aria-valuemin={0} aria-valuemax={Math.round(p.length)} aria-valuenow={Math.round(p.time)} aria-valuetext={clock(p.time)}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); p.onSeek(at(e.clientX)); }}
          onPointerMove={(e) => { const t = at(e.clientX); setPeek(t); if (e.buttons & 1) p.onSeek(t); }} onPointerLeave={() => setPeek(p.peekAt ?? null)}>
          {p.loaded != null && <i style={{ width: pct(p.loaded) }} />}
          <i className="done" style={{ width: pct(p.time) }} /><b style={{ left: pct(p.time) }} />
          {peek != null && <span className="peek" style={{ left: `clamp(84px, ${pct(peek)}, calc(100% - 84px))` }}>{p.preview?.(peek)}{clock(peek)}</span>}
        </div>
        <div className="row">
          <div className="set">
            <button type="button" className="play" aria-label={p.playing ? w.pause : w.play} title={p.playing ? w.pause : w.play} onClick={p.onPlay}>{p.playing ? <IconPause /> : <IconPlay />}</button>
            <button type="button" aria-label={w.back} title={w.back} onClick={() => jump(-10)}><IconBack10 /></button>
            <button type="button" aria-label={w.forward} title={w.forward} onClick={() => jump(10)}><IconForward10 /></button>
            <span className="vol hide-narrow">
              <button type="button" aria-label={p.volume ? w.mute : w.unmute} title={p.volume ? w.mute : w.unmute} onClick={mute}>{p.volume ? <IconVolume /> : <IconVolumeMute />}</button>
              <span className="pop"><input type="range" aria-label={w.volume} min={0} max={1} step={0.05} value={p.volume} onChange={(e) => p.onVolume(+e.target.value)} /></span>
            </span>
            <span className="time">{clock(p.time)} / {clock(p.length)}</span>
          </div>
          <div className="set end">
            {p.subtitles && <button type="button" aria-label={w.subtitles} title={w.subtitles} aria-haspopup="menu" aria-expanded={open === "subtitles"} aria-pressed={p.subtitles.on} onClick={() => setOpen(open === "subtitles" ? "" : "subtitles")}><IconSubtitles /></button>}
            {p.source && <button type="button" aria-label={w.source} title={w.source} aria-haspopup="menu" aria-expanded={open === "source"} onClick={() => setOpen(open === "source" ? "" : "source")}><IconSliders /></button>}
            {p.onPip && <button type="button" className="hide-narrow" aria-label={w.pip} title={w.pip} onClick={p.onPip}><IconPictureInPicture /></button>}
            {p.onFull && <button type="button" aria-label={p.full ? w.small : w.full} title={p.full ? w.small : w.full} onClick={p.onFull}>{p.full ? <IconCompress /> : <IconFullscreen />}</button>}
          </div>
        </div>
      </div>
      {menu && <Menu items={menu.items} label={open === "source" ? w.source : w.subtitles} onPick={(id) => { menu.onPick(id); setOpen(""); }} />}
    </div>
  );
}
