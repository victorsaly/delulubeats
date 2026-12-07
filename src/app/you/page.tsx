"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { forgetMe, rename, signIn, useSessionToken, whoAmI, writeToken } from "@/lib/arcade";
import { tapOffsetMs } from "@/lib/audio";

/** The You tab: the name on the board, the account, and the sound settings. */

const Chevron = () => (
  <svg aria-hidden width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4l6 6-6 6" /></svg>
);

export default function You() {
  const token = useSessionToken();
  /* Keyed by the session it was fetched for, so a name never outlives its
     account: sign out and back in as someone else and the old one is gone. */
  const [me, setMe] = useState<{ token: string; name: string } | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOffset(tapOffsetMs());
  }, []);

  useEffect(() => {
    if (!token) return;
    let live = true;
    void whoAmI(token).then((who) => {
      if (live && who) setMe({ token, name: who.name });
    });
    return () => { live = false; };
  }, [token]);

  const name = token && me?.token === token ? me.name : null;

  const save = async () => {
    if (!token || draft === null) return;
    const wanted = draft.trim();
    if (wanted === name) { setDraft(null); return; }
    setBusy(true);
    const result = await rename(token, wanted);
    setBusy(false);
    if (result.ok) {
      setMe({ token, name: result.name });
      setDraft(null);
      setNote("Saved.");
    } else {
      setNote(result.error);
    }
  };

  const remove = async () => {
    if (!token) return;
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setBusy(true);
    const gone = await forgetMe(token);
    setBusy(false);
    setConfirmDelete(false);
    setNote(gone ? "Account and scores deleted." : "Could not delete. Check your connection and try again.");
  };

  return (
    <main className="stage menuStage appPage">
      <header className="appHomeHead"><h1 className="appTitle">You</h1></header>

      <section className="appCard">
        <span className="appEyebrow">Your name on the board</span>
        {token ? (
          draft === null ? (
            <>
              <b className="appName">{name ?? "…"}</b>
              <div className="appRowBtns">
                <button className="appPill" onClick={() => { setDraft(name ?? ""); setNote(""); }} disabled={!name}>Change name</button>
              </div>
            </>
          ) : (
            <>
              <input className="appInput" value={draft} maxLength={16} autoFocus
                aria-label="Your name on the board"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void save(); }} />
              <div className="appRowBtns">
                <button className="appPill appPillOn" onClick={() => void save()} disabled={busy || draft.trim().length < 3}>Save</button>
                <button className="appPill" onClick={() => { setDraft(null); setNote(""); }}>Cancel</button>
              </div>
            </>
          )
        ) : (
          <>
            <p className="appText">Sign in to post your daily scores and keep your streak if you change phone.</p>
            <button className="appWide" onClick={signIn}>Sign in</button>
          </>
        )}
        {note && <p className="appNote" role="status">{note}</p>}
      </section>

      <nav className="appList" aria-label="Settings">
        <Link href="/calibrate" className="appListRow">
          <span>Calibrate sound<small>{offset === 0 ? " not set" : ` ${Math.abs(offset)} ms ${offset > 0 ? "late" : "early"}`}</small></span>
          <Chevron />
        </Link>
        <Link href="/about" className="appListRow">
          <span>About and credits</span>
          <Chevron />
        </Link>
        <Link href="/privacy" className="appListRow">
          <span>Privacy</span>
          <Chevron />
        </Link>
      </nav>

      {token && (
        <div className="appList">
          <button className="appListRow" onClick={() => { writeToken(null); setNote("Signed out."); }}>
            <span>Sign out</span>
          </button>
          <button className="appListRow appDanger" onClick={() => void remove()} disabled={busy}>
            <span>{confirmDelete ? "Tap again to delete your account and every score" : "Delete account"}</span>
          </button>
        </div>
      )}
    </main>
  );
}
