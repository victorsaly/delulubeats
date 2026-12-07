import type { Metadata } from "next";
import Link from "next/link";
import { REPOSITORY_URL } from "@/lib/site";
import styles from "../about/page.module.css";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Delulu Beats keeps about you, why, and how to delete it.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <main className={`stage menuStage ${styles.stage}`}>
      <article className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Privacy policy · last updated 7 December 2026</p>
          <h1 className={styles.title}>Privacy</h1>
          <p className={styles.lede}>
            This covers the Delulu Beats website and the Delulu Beats app for iPhone. The short
            version: you can play everything without an account, there are no ads and no tracking,
            and if you sign in we keep an account id, the name you pick and your daily scores.
          </p>
        </header>

        <section className={styles.section} aria-labelledby="no-account">
          <h2 id="no-account">Without an account</h2>
          <div>
            <p>
              Nothing about you is sent to us. Your settings, streaks, free-play bests and headphone
              calibration are saved on your own device. Clearing the site&apos;s data, or deleting
              the app, removes them.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="signed-in">
          <h2 id="signed-in">If you sign in</h2>
          <div>
            <p>
              Signing in with Apple or Google is only needed to post scores to the daily
              leaderboards. When you do, our server keeps:
            </p>
            <p>
              <strong>An account id.</strong> The opaque identifier Apple or Google gives us for
              you, so the same person gets the same account next time.
            </p>
            <p>
              <strong>A display name.</strong> The name shown on the leaderboard. You choose it and
              can change it.
            </p>
            <p>
              <strong>Your daily scores.</strong> The score for each daily challenge you post, with
              the record of the run that the server uses to recheck it.
            </p>
            <p>
              <strong>For Apple sign-in only, one token from Apple.</strong> Apple requires it so
              that deleting your account also disconnects the app from your Apple Account. It is
              used for that and nothing else.
            </p>
            <p>
              We do not ask for or receive your email address, contacts, photos or location, and we
              do not keep your Apple or Google password or profile picture.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="public">
          <h2 id="public">What others see</h2>
          <div>
            <p>
              Your display name and your scores appear on the public leaderboards. Nothing else
              about your account is shown to anyone.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="tracking">
          <h2 id="tracking">Ads and tracking</h2>
          <div>
            <p>
              There are none. No advertising, no analytics, no third-party trackers, and nothing is
              sold or shared for marketing.
            </p>
            <p>
              The website is served by GitHub Pages and the leaderboard server runs on Cloudflare.
              Like any host, they handle your IP address in order to deliver pages and responses,
              under their own privacy policies. We do not store IP addresses ourselves.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="delete">
          <h2 id="delete">Deleting your data</h2>
          <div>
            <p>
              In the app, open the <strong>You</strong> tab and choose <strong>Delete account</strong>.
              On the website, open any leaderboard while signed in and choose{" "}
              <strong>Delete my data</strong>. Either one removes your account, your name and every
              score straight away, and for Apple sign-in also revokes the app&apos;s access to your
              Apple Account. Signing out without deleting keeps your scores on the board.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="contact">
          <h2 id="contact">Questions</h2>
          <div>
            <p>
              Delulu Beats is made by Oliver and Victor Saly. For a question about this policy or
              your data, open an issue on{" "}
              <a href={`${REPOSITORY_URL}/issues`} target="_blank" rel="noopener noreferrer">GitHub</a>.
              If this policy changes, the date at the top changes with it.
            </p>
            <p>
              <Link href="/about">About and credits</Link>
            </p>
          </div>
        </section>
      </article>
    </main>
  );
}
