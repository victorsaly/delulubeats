"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { audioHeld, holdAudio, releaseAudio } from "@/lib/audio";
import { useAppMode } from "@/lib/app";

/** Asked by the top-left button; answered here if a run is in progress. */
export const PAUSE_EVENT = "beats-pause";

const GAMES = ["color", "sound", "time", "tempo", "memory", "piano", "fever", "phantom", "offgrid"];

/* These four are scheduled and scored entirely on the audio clock, so
   suspending the context freezes the whole run — sound, lights and scoring —
   and it picks up in step. The other five time a memory or a held button on
   the wall clock; stopping that mid-round would hand out free thinking time,
   so their sheet says so instead of pretending. */
const FREEZABLE = new Set(["tempo", "fever", "phantom", "offgrid"]);

export const gameOf = (path: string) => {
  const seg = path.split("/")[1] ?? "";
  return GAMES.includes(seg) ? seg : null;
};

/** A run is on screen when the stage is neither a setup nor a results one. */
export const runInProgress = () => {
  const stage = document.querySelector("main.stage");
  return !!stage && !stage.matches(".menuStage, .resStage, .resScrim");
};

const escape = () =>
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));

export default function AppPause() {
  const app = useAppMode();
  const path = usePathname();
  const game = gameOf(path);
  const frozen = !!game && FREEZABLE.has(game);
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const timer = useRef(0);
  const sheet = useRef<HTMLDivElement>(null);

  const pause = useCallback(() => {
    if (!runInProgress()) return false;
    if (frozen) holdAudio();
    setCount(0);
    setOpen(true);
    return true;
  }, [frozen]);

  useEffect(() => {
    if (!app || !game) return;
    const onAsk = (e: Event) => { if (pause()) e.preventDefault(); };
    /* Leaving the app mid-run pauses it, so coming back is never a miss. */
    const onHide = () => { if (document.hidden && frozen) pause(); };
    window.addEventListener(PAUSE_EVENT, onAsk);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener(PAUSE_EVENT, onAsk);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [app, game, frozen, pause]);

  /* Never leave a clock frozen behind a screen that has gone. */
  useEffect(() => () => {
    window.clearTimeout(timer.current);
    if (audioHeld()) void releaseAudio(true);
    setOpen(false);
    setCount(0);
  }, [path]);

  useEffect(() => {
    if (open && !count) sheet.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [open, count]);

  if (!app || !game || !open) return null;

  const resume = () => {
    if (!frozen) { setOpen(false); return; }
    /* Three counts back in. Only the display runs on a timer; the run itself
       stays frozen on the audio clock until the last one lands. */
    const step = (n: number) => {
      setCount(n);
      if (n === 0) { void releaseAudio(); setOpen(false); return; }
      timer.current = window.setTimeout(() => step(n - 1), 650);
    };
    step(3);
  };

  const leave = (again: boolean) => {
    setOpen(false);
    void releaseAudio(true).then(() => {
      escape();
      if (again) window.setTimeout(() => document.querySelector<HTMLButtonElement>(".appStart")?.click(), 120);
    });
  };

  if (count > 0) {
    return (
      <div className="pauseScrim" aria-live="assertive">
        <span className="pauseCount" key={count}>{count}</span>
      </div>
    );
  }

  return (
    <div className="pauseScrim" onPointerDown={(e) => e.stopPropagation()}>
      <div className="pauseSheet" role="dialog" aria-modal="true" aria-labelledby="pauseTitle" ref={sheet}>
        <span className="pauseGrab" aria-hidden />
        <h2 id="pauseTitle">{frozen ? "Paused" : "Leave this run?"}</h2>
        <p>
          {frozen
            ? "The beat is frozen. Resume counts you back in."
            : "This one cannot be paused: the clock is still running behind this sheet."}
        </p>
        <button className="cta" data-note={440} onClick={resume}>{frozen ? "Resume" : "Keep playing"}</button>
        <div className="pauseRow">
          <button className="ghost" data-note={392} onClick={() => leave(true)}>Restart</button>
          <button className="ghost" data-note={349} onClick={() => leave(false)}>Quit</button>
        </div>
      </div>
    </div>
  );
}
