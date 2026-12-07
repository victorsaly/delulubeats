"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { unlockAudio } from "@/lib/audio";
import { useAppMode } from "@/lib/app";

const KEY = "beats-first-run";
const EVENT = "beats-first-run";

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
const seen = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return true; }
};

/**
 * The one screen a new install sees. It replaces the website's sound gate:
 * an app can play without asking, so this says what the game is, that
 * headphones help and that it plays through the silent switch, then gets
 * out of the way. Either button is the gesture that starts the audio.
 */
export default function AppFirstRun() {
  const app = useAppMode();
  const router = useRouter();
  const done = useSyncExternalStore(subscribe, seen, () => true);
  if (!app || done) return null;

  const finish = (warmUp: boolean) => {
    void unlockAudio();
    try {
      localStorage.setItem(KEY, "1");
      if (warmUp) {
        /* A warm-up, not the daily: Easy, unranked, nothing at stake. */
        localStorage.setItem("dialed-pref-tempo-diff", "easy");
        localStorage.setItem("dialed-pref-beats-daily", "off");
      }
    } catch { /* no persistence: the screen simply shows again next launch */ }
    window.dispatchEvent(new Event(EVENT));
    window.dispatchEvent(new Event("acuity-pref"));
    if (warmUp) router.push("/tempo");
  };

  return (
    <div className="firstRun" role="dialog" aria-modal="true" aria-labelledby="firstRunTitle">
      <div className="firstRunBody">
        <span className="appBrand">Delul<i className="offLetter">u</i> Beats</span>
        <h1 id="firstRunTitle">Played<br />by ear.</h1>
        <p>Nine tiny games about hearing, timing and being confidently wrong.</p>
        <div className="firstRunNotes">
          <div>
            <svg aria-hidden width="26" height="26" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 12v-2a6 6 0 0 1 12 0v2" /><rect x="2.500" y="11" width="4" height="6" rx="1.500" /><rect x="13.500" y="11" width="4" height="6" rx="1.500" /></svg>
            <span>Headphones help. Wired is best; wireless works after a quick calibration.</span>
          </div>
          <div>
            <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M17 9c1.500 1.500 1.500 4.500 0 6" /></svg>
            <span>Sound plays even with the silent switch on. Sound is the game.</span>
          </div>
        </div>
      </div>
      <div className="firstRunActions">
        <button className="appStart" data-note="440" onClick={() => finish(true)}>Warm up · Easy</button>
        <button className="linkish" data-note="349" onClick={() => finish(false)}>Or pick a game</button>
      </div>
    </div>
  );
}
