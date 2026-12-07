"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  APP_AUTH_RETURN, RANKED, SIGN_IN_ASK, completeSignIn, finishAppSignIn, signInWithApple, signInWithGoogle,
  type PostedRun,
} from "@/lib/arcade";

/**
 * Spends the one-time code Google's callback leaves in the URL, and says what
 * came of it.
 *
 * Sign-in is offered from the board and from every game's result screen, so
 * the browser can come back to any route — which is why this sits in the root
 * layout rather than on the leaderboard page.
 *
 * It comes back to a fresh mount with the result screen gone, so a run posted
 * on the way in has nowhere left to report to. Hence the note: without it,
 * taking up the offer on that button looks exactly like nothing happening.
 */
export default function ArcadeSession() {
  const [done, setDone] = useState<{ name: string; posted: PostedRun | null } | null>(null);

  /* The phone app's chooser: Apple or Google. */
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onAsk = () => { setFailed(false); setAsking(true); };
    window.addEventListener(SIGN_IN_ASK, onAsk);
    return () => window.removeEventListener(SIGN_IN_ASK, onAsk);
  }, []);

  const apple = async () => {
    setBusy(true);
    setFailed(false);
    const result = await signInWithApple();
    setBusy(false);
    if (result) { setAsking(false); setDone(result); } else setFailed(true);
  };

  const google = () => {
    setAsking(false);
    signInWithGoogle();
  };

  useEffect(() => {
    void completeSignIn().then((result) => result && setDone(result));
  }, []);

  /* The phone app's return trip: the system browser sheet ends on a link to
     the app's own scheme, which arrives here as an event, not a page load. */
  useEffect(() => {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (!cap?.isNativePlatform?.()) return;
    let off: (() => void) | undefined;
    let gone = false;
    void (async () => {
      const [{ App }, { Browser }] = await Promise.all([import("@capacitor/app"), import("@capacitor/browser")]);
      const handle = await App.addListener("appUrlOpen", ({ url }) => {
        if (!url.startsWith(APP_AUTH_RETURN)) return;
        const code = new URLSearchParams(url.split("?")[1] ?? "").get("auth");
        void Browser.close().catch(() => {});
        if (code) void finishAppSignIn(code).then((result) => result && setDone(result));
      });
      if (gone) void handle.remove(); else off = () => void handle.remove();
    })().catch(() => {});
    return () => { gone = true; off?.(); };
  }, []);

  /* Long enough to read twice, and it never covers anything: the games put
     their controls in the middle of the screen, not the bottom corner. */
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(null), 9000);
    return () => clearTimeout(timer);
  }, [done]);

  if (asking) {
    return (
      <div className="pauseScrim" onClick={() => !busy && setAsking(false)}>
        <div className="pauseSheet" role="dialog" aria-modal="true" aria-labelledby="signInTitle" onClick={(e) => e.stopPropagation()}>
          <span className="pauseGrab" aria-hidden />
          <h2 id="signInTitle">Sign in</h2>
          <p>
            {failed
              ? "That did not go through. Nothing was changed; try again."
              : "Puts your daily scores on the board under a name you choose. Only a name is kept, never your email."}
          </p>
          <button className="cta" data-note={523} disabled={busy} onClick={apple}>
            {busy ? "Signing in…" : "Continue with Apple"}
          </button>
          <button className="ghost signInAlt" data-note={440} disabled={busy} onClick={google}>Continue with Google</button>
          <button className="linkish signInNot" data-note={349} disabled={busy} onClick={() => setAsking(false)}>Not now</button>
        </div>
      </div>
    );
  }

  if (!done) return null;

  const game = done.posted && RANKED.find((g) => g.key === done.posted?.mode.split("-")[0]);

  return (
    <div className="signedInNote" role="status">
      <p className="signedInName">Signed in as <b>{done.name}</b></p>
      {game && done.posted?.rank !== null && done.posted !== null ? (
        <p className="signedInScore">
          Your run is <b>#{done.posted.rank}</b> on today&rsquo;s {game.title} board.{" "}
          <Link href="/leaderboard" className="hubMetaLink">See the board</Link>
        </p>
      ) : (
        <p className="signedInScore">Your daily scores are ranked from now on.</p>
      )}
      <button className="signedInClose" data-note={349} onClick={() => setDone(null)}
        aria-label="Dismiss">×</button>
    </div>
  );
}
