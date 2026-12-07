# Delulu Beats: product plan

Written 21 November 2026. The shared rules are in the portfolio repository:
`victorsaly.com/docs/product-core.md` (what every app shares, Apple's rules, the order of work). Read that
first. This file is only what is particular to Delulu Beats.

## The brief (a draft for Victor to correct)

- **For:** anyone who wants to test their ears, eyes and timing for a few minutes.
- **The one job:** nine short games where you see or hear something, then rebuild it from memory.
- **What it has:** nine games, Beat Lab, a daily challenge with a leaderboard, a launch video, works offline.
- **What is missing to be a product:** a mobile app; a site that explains it (today the app is the home page);
  Beat Lab is not linked from the home screen.
- **Done is:** on the App Store, with a product site and the video on it.
- **Not building:** new games, accounts beyond the leaderboard sign-in, anything paid.

## Where it stands

The best-looking of the five, and the least tested: no test files, three lint errors, and a studio page of
1,482 lines. First load 311 KB. The audit's verdict was "fine as is" for the web.

## Step 0: test the sound on a real iPhone (2 hours, before anything else)

Every sound is made live with the Web Audio API. Inside an iPhone app that is the one thing that can fail:
timing can lag, and the phone's silent switch mutes web sound. Wrap the current build in a bare Capacitor
shell, put it on a real iPhone, and play Downbeat and Sine Language.

- **If timing holds:** carry on with this plan.
- **If it lags:** the rhythm games need a native audio plugin, and the plan changes. Decide then.

## The work

1. **S — Web fixes from the audit.** The Daily pill says "Same colours for everyone" on the sound games; mixed
   "colors" and "colours"; pinch zoom is switched off; a hydration error on the game setup and leaderboard
   pages; three lint errors; link Beat Lab from the home screen; delete the starter SVGs.
2. **S — Lint and type check in the deploy workflow.** After 1.
3. **M — A few tests** for scoring and the daily challenge, so the app build does not ship a broken score.
4. **M — Phone review.** Play all nine games on a small iPhone. Fix what does not fit a thumb.
5. **M — Native shell.** Capacitor, icon, splash, safe areas, the sound gate reworked for an app.
6. **M — The native reasons** (Apple rejects a wrapped website):
   - haptics on a hit, a miss and a perfect;
   - a daily reminder for the shared challenge, off until asked for;
   - the share sheet for a score, and for a Beat Lab loop as a file;
   - plays with no network.
7. **M — Sign in with Apple** beside Google, and delete-my-account. Depends on `arcade-api`.
8. **S — TestFlight**, then a week of real play.
9. **M — Product site** at delulubeats.com, from the shared template. The web app moves to `/play` or to
   `app.delulubeats.com`; old links must keep working.
10. **S — Video.** The launch video exists (`brag-output/`). Recut only if the app looks different.
11. **S — Submit**, then update the page on victorsaly.com.

## Open questions

- Does the home page become the product site, with the game one tap away? It costs a tap for returning
  players. A "Play now" button as the first thing on the site keeps it to one.
- Age rating: is the leaderboard name moderated? Apple asks.
