"use client";

import { useEffect, useRef, useState } from "react";
import { audio, click, rawHeardNow, rawTapTime, setTapOffsetMs, tapOffsetMs, unlockAudio } from "@/lib/audio";
import styles from "./page.module.css";

/**
 * Calibration: how late do this player's taps land against a click, on this
 * device and whatever it is playing through?
 *
 * The clicks are scheduled on the audio clock and every tap is read off the
 * same clock, uncalibrated (rawTapTime), because the figure being measured is
 * the one heardNow() subtracts. Nothing on screen moves with the beat: a
 * visual metronome would let the player tap to the picture, and the picture
 * is not late in the way the sound is.
 */

const BPM = 100;
const BEAT = 60 / BPM;
const COUNT_IN = 4;
const TAPS = 16;
/* Fewer than this and the mean is mostly noise. */
const MIN_TAPS = 10;
/* A tap this far from the player's own middle was a slip, not a reading. */
const OUTLIER_MS = 100;

/* Step 0 of the mobile plan: what the web view has to manage for the timing
   games to be worth shipping in it. A steady offset is fine, calibration
   removes it. A wide spread is not. */
const PASS_SPREAD_MS = 15;
const PASS_MEAN_MS = 20;

type Phase = "idle" | "countin" | "tapping" | "done";
type Result = { kept: number; mean: number; spread: number } | null;
type Device = { base: number | null; output: number | null; rate: number };

const fmt = (ms: number) => `${Math.abs(Math.round(ms))} ms ${ms >= 0 ? "late" : "early"}`;

function measure(errors: number[]): Result {
  if (errors.length < MIN_TAPS) return null;
  const sorted = [...errors].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const kept = errors.filter((e) => Math.abs(e - median) <= OUTLIER_MS);
  if (kept.length < MIN_TAPS) return null;
  const mean = kept.reduce((sum, e) => sum + e, 0) / kept.length;
  const spread = Math.sqrt(kept.reduce((sum, e) => sum + (e - mean) ** 2, 0) / kept.length);
  return { kept: kept.length, mean, spread };
}

export default function Calibrate() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [saved, setSaved] = useState(0);
  const [device, setDevice] = useState<Device | null>(null);
  const phaseRef = useRef<Phase>("idle");
  const frame = useRef(0);
  const plan = useRef({ firstAt: 0, endAt: 0 });
  const errors = useRef<Map<number, number>>(new Map());

  const goPhase = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  useEffect(() => {
    /* Storage is only readable on the client, after the static HTML. */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(tapOffsetMs());
    return () => cancelAnimationFrame(frame.current);
  }, []);

  const finish = () => {
    cancelAnimationFrame(frame.current);
    setResult(measure(Array.from(errors.current.values())));
    goPhase("done");
  };

  const start = () => {
    void unlockAudio();
    const context = audio();
    setDevice({
      base: Number.isFinite(context.baseLatency) ? context.baseLatency * 1000 : null,
      output: context.outputLatency ? context.outputLatency * 1000 : null,
      rate: context.sampleRate,
    });
    const startAt = context.currentTime + 0.6;
    const firstAt = startAt + COUNT_IN * BEAT;
    /* Count-in and the sixteen are one unbroken run of clicks, so the pulse is
       already in the hands when the first scored one arrives. */
    for (let i = 0; i < COUNT_IN; i++) click(startAt + i * BEAT, true);
    for (let i = 0; i < TAPS; i++) click(firstAt + i * BEAT);
    plan.current = { firstAt, endAt: firstAt + (TAPS - 1) * BEAT + BEAT * 0.5 };
    errors.current = new Map();
    setCount(0);
    setResult(null);
    goPhase("countin");

    const tick = () => {
      const t = rawHeardNow();
      const p = plan.current;
      if (phaseRef.current === "countin" && t >= p.firstAt - BEAT / 2) goPhase("tapping");
      if (t >= p.endAt) {
        finish();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  };

  const tap = (e?: { timeStamp: number }) => {
    if (phaseRef.current !== "tapping" && phaseRef.current !== "countin") return;
    const t = rawTapTime(e);
    const p = plan.current;
    const slot = Math.round((t - p.firstAt) / BEAT);
    if (slot < 0 || slot >= TAPS || errors.current.has(slot)) return;
    errors.current.set(slot, (t - (p.firstAt + slot * BEAT)) * 1000);
    setCount(errors.current.size);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat
        && (phaseRef.current === "tapping" || phaseRef.current === "countin")) {
        event.preventDefault();
        tap(event);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const use = () => {
    if (!result) return;
    setTapOffsetMs(result.mean);
    setSaved(tapOffsetMs());
  };

  const clear = () => {
    setTapOffsetMs(0);
    setSaved(0);
  };

  const running = phase === "countin" || phase === "tapping";
  const steady = result ? result.spread < PASS_SPREAD_MS : false;
  const near = result ? Math.abs(result.mean) <= PASS_MEAN_MS : false;

  return (
    <main className={`stage menuStage ${styles.stage}`}>
      <div className={styles.page}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>Sound</span>
        </header>

        <h1 className={styles.title}>Calibrate</h1>
        <p className={styles.lede}>
          Tap along with the click, {TAPS} times. The app learns how late your speakers or
          headphones are and takes it off every score.
        </p>

        <div className={styles.dots} role="img" aria-label={`${count} of ${TAPS} taps recorded`}>
          {Array.from({ length: TAPS }, (_, i) => (
            <i key={i} className={i < count ? styles.dotOn : styles.dot} />
          ))}
        </div>

        {phase === "done" && (
          result ? (
            <>
              <div className={styles.stats}>
                <div className={styles.stat}>
                  <span>Offset</span>
                  <b>{fmt(result.mean)}</b>
                </div>
                <div className={styles.stat}>
                  <span>How steady</span>
                  <b className={steady ? styles.good : styles.warn}>± {Math.round(result.spread)} ms</b>
                </div>
              </div>
              <p className={styles.verdict}>
                {steady
                  ? near
                    ? "Steady and close. This device needs almost no correction."
                    : "Steady. The offset is constant, so it can be taken off."
                  : "Too scattered to trust. Try again, eyes closed, somewhere quiet."}
                {" "}{result.kept} of {TAPS} taps counted.
              </p>
            </>
          ) : (
            <p className={styles.verdict}>
              Not enough clean taps to measure. Tap once on every click, from the fifth one on.
            </p>
          )
        )}

        <p className={styles.savedLine}>
          {saved === 0 ? "No offset saved on this device." : `Saved offset: ${fmt(saved)}.`}
        </p>

        <div className={styles.actions}>
          {phase === "done" && result && (
            <button className="cta" onClick={use} disabled={Math.round(result.mean) === saved}>
              {Math.round(result.mean) === saved ? "Saved" : "Use this offset"}
            </button>
          )}
          {!running && (
            <button className={phase === "done" && result ? "ghost" : "cta"} onClick={start}>
              {phase === "idle" ? "Start" : "Again"}
            </button>
          )}
          {!running && saved !== 0 && (
            <button className="ghost" onClick={clear}>Clear saved</button>
          )}
        </div>

        {running && (
          <button className={styles.pad} onPointerDown={tap} aria-label="Tap with the click">
            <svg aria-hidden width="84" height="84" viewBox="0 0 84 84" fill="none">
              <circle cx="42" cy="42" r="38" stroke="currentColor" strokeOpacity=".4" strokeWidth="2" />
              <circle cx="42" cy="42" r="26" stroke="currentColor" strokeWidth="3" />
              <circle cx="42" cy="42" r="9" fill="currentColor" />
            </svg>
            <b>{phase === "countin" ? "Four to find it" : "Tap here"}</b>
            <span>Listen. Do not watch.</span>
          </button>
        )}

        {device && (
          <dl className={styles.device}>
            <div><dt>Base latency</dt><dd>{device.base === null ? "not reported" : `${device.base.toFixed(1)} ms`}</dd></div>
            <div><dt>Output latency</dt><dd>{device.output === null ? "not reported" : `${device.output.toFixed(1)} ms`}</dd></div>
            <div><dt>Sample rate</dt><dd>{device.rate} Hz</dd></div>
          </dl>
        )}
      </div>
    </main>
  );
}
