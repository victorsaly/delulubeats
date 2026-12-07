# Delulu Beats: mobile design plan

Written 7 December 2026. It replaces steps 4, 5 and 9 of `product-plan.md` and adds a decision on native
sound. Everything under "What the phone shows today" was measured on the current build at 375×667 (iPhone SE)
and 393×852 (iPhone 15) in Chrome's phone emulation. Nothing here has been measured on a real iPhone yet;
that is step 0.

## The short answer

- **Redesign: yes.** The games themselves hold up on a phone. The frame around them does not: it is a website
  with a nav bar, a long scroll, and controls sized for a mouse.
- **Native rewrite: not yet, and probably not.** Most of the sound is scheduled ahead on the audio clock, and
  that is exact in a web view too. Native only helps where a sound answers a finger. Measure that on a real
  iPhone first; the test takes a day and decides it.
- **Website: becomes the offer.** A product page with the video, the App Store button and a small playable
  preview. The full game lives in the app.

## Should it be native?

### Where a delay can come from

| Source | Affects | Does native fix it? |
|---|---|---|
| Scheduled notes (beats, phrases, tones) | every game | No need. They are placed on `AudioContext.currentTime` and play to the sample in a web view. |
| Tap judged against the beat | Downbeat, Fever Dream, Phantom Drop | Partly. The error is the unknown output latency: Safari gives no `outputLatency`, so `heardNow()` uses `baseLatency`. A native call can read the real figure, Bluetooth included. |
| Sound that answers a tap | Refrain keys, the hit blip in Downbeat | Yes. This is the one place native is faster: a native engine can run a smaller output buffer than the web view's. |
| Tap is timestamped late | the three tap games | No. It is our code: the tap is read when the handler runs, so a busy frame adds up to one frame of error. Fixable on the web (below). |
| Dropped frames | all, most on older phones | No. It is drawing cost: the full-screen `Aurora` canvas runs under every game, with 11 `backdrop-filter` rules on top. |

So five of the nine games (Afterimage, Sine Language, Echo, Off-Grid, Second Sense) gain nothing from native
audio. Three are scored against the beat with a 50 ms "perfect" window. Two surfaces are felt, not scored.

### The options

| | What it is | Cost | Verdict |
|---|---|---|---|
| A | Capacitor shell, sound stays Web Audio | S–M | **Start here.** One codebase, web and app stay the same game. |
| B | A plus a small Swift plugin: real output latency, audio session, haptics | +S | **Add to A regardless.** It moves no sound off the audio clock. |
| C | A, with tap sounds played natively | M | Only if step 0 fails for Refrain. It puts sound on two clocks, which is the failure `AGENTS.md` warns about, so it is limited to sounds that are never scored. |
| D | Full rewrite in Swift (SwiftUI + AVAudioEngine) | XL | Not now. 13,000 lines, a 1,084-line synth engine to rebuild by ear, and two products to keep in step. Only if A and C both fail. |

A React Native rewrite sits between C and D: the UI is still rewritten, so it buys little over D.

### Step 0: measure on a real iPhone (1 day)

1. Bare Capacitor shell around the current build, on a real iPhone, speaker and then AirPods.
2. Add a **calibration screen**: a click plays 16 times, the player taps along, the app shows the mean offset
   and the spread. This screen ships in the app later (Settings → Calibrate), so the day is not thrown away.
3. Play Downbeat on Medium, and Refrain.

**Pass:** mean offset on the speaker within ±20 ms, spread under 15 ms, and Refrain keys feel immediate.
Then A + B is the plan. A steady offset is fine, because calibration removes it; a wide spread is not.
**Fail on feel only** (the keys lag): add C. **Fail on spread:** stop and reconsider D.

### Timing fixes to make on the web either way

- **Back-date the tap.** Use the event's own `timeStamp`:
  `heardNow() - (performance.now() - e.timeStamp) / 1000`. Today `tap()` in Downbeat, Fever Dream and Phantom
  Drop reads the clock when the handler runs. This is not a second clock: it only corrects how late we read.
- **Store a per-device offset** from the calibration screen and subtract it inside `heardNow()`, so every game
  gets it at once.
- **Stop `Aurora` during play** and cap the game canvases at 2× pixel ratio. Keep it on menus.
- **Pause on interruption.** A phone call or a switch to another app suspends the audio. A run in progress
  must pause and ask to resume, not carry on scoring.
- Run `npm run test:audio` after each of these.

## What the phone shows today

- **Safe areas are not used.** `viewportFit: "cover"` is set but there is no `safe-area-inset` anywhere in the
  CSS. The Menu pill sits 14 px from the top, under the Dynamic Island once this is an app.
- **The Start button is below the fold** on an iPhone SE setup screen, and at the very bottom edge on an
  iPhone 15. The description takes eight lines above it.
- **The top bar collides.** In Afterimage the "Rebuild color 1 of 5" line runs under the Menu pill; in
  Downbeat the track counter touches it.
- **Text is too small.** Every screen has labels at 9–11 px (7 to 24 of them per screen).
- **The play surface sits mid-screen.** Refrain's keys and Echo's grid leave the bottom third empty, which is
  where the thumbs are. Refrain's keys are 42 px wide; Off-Grid's steps are 40 px.
- **Keyboard hints show on touch:** "A–' whites · W–[ blacks · Esc menu", "Tap · click · or spacebar".
- **Home is a website.** Text links for nav (14 px tall), a hero paragraph, then one game card per screen:
  nine screens of scrolling, and Beat Lab is not there.
- **Beat Lab does not fit.** 851 controls under 44 px; sequencer steps are 21×21 px.
- **The Menu pill is 65×30 px** and is the only way out of a run, with no confirmation.
- **Leaderboard:** the nine-game picker takes half the screen before any score shows.

## The design

Keep what is good: the dark look, Unbounded for titles, one accent colour per game, the game marks, the
moving backgrounds on menus. Change the frame.

### Rules for every screen

- Nothing interactive in the top or bottom safe area. Portrait only.
- Touch targets 44 pt or more. Text 13 px or more; labels 12 px at the smallest.
- The main action sits in the bottom third, full width.
- No keyboard hints on touch devices. No hover effects.
- One haptic language: light tick on a hit, firm on a perfect, a double buzz on a miss, a long one on a new
  best. Haptics are never scheduled as a cue the player could time against.

### 1. The app frame (M)

A bottom tab bar with three tabs replaces the web nav and the Menu pill:

- **Games** (a four-square grid icon): today's Daily as one large card at the top, then the nine games in a two-column grid of marks
  with name and best score. All nine fit in under two screens. No hero copy.
- **Ranks:** the leaderboard, with the game picker as one horizontal row of marks.
- **You:** streaks and bests, sign in, sound and haptics, Calibrate, About, delete account.

The tab bar hides during a run.

### 2. Game setup (S)

One screen, no scroll: the game mark and name, one line of description, Daily toggle, difficulty as a
segmented control, then **Start** pinned at the bottom. "How to play" and the extra options (game type, beat,
sound) open as a bottom sheet. The last choice is remembered, so a returning player taps once.

### 3. The play screen (M)

- **Top strip**, below the safe area: a pause button on the left, round and score in the middle, progress on
  the right. One line, same place in every game.
- **Pause** opens a sheet: Resume, Restart, Quit. Swipe-back is off during a run.
- **Stage** in the middle for what you watch.
- **Controls in the bottom third** for what you touch.

Per game:

| Game | Change |
|---|---|
| Afterimage | Already right: sliders at the bottom. Fix the top strip. Taller slider tracks. |
| Sine Language | Tone slider to the bottom third, full width. |
| Second Sense | Hold button moves from the top half to the bottom half; the ring stays above. |
| Downbeat | Whole screen stays the tap area. Move the hit ring lower so the thumb does not cover the lane. |
| Echo | Grid moves down and grows to the full width. |
| Refrain | Keys pinned to the bottom, full width. On Hard and Brutal the sharps move to their own row of pads above the white keys, so the game stays portrait. |
| Fever Dream | Whole screen tap. Top strip only. |
| Phantom Drop | Whole screen tap. Top strip only. |
| Off-Grid | Eight steps as two rows of four, so each is about 80 px wide. |

### 4. Results (S)

Score large, the judgement line, then two buttons at the bottom: **Again** and **Share**. The three tap games
also show where each tap landed, early to late, around the beat. It appears only after the run. Share opens the
system share sheet. Posting to the leaderboard happens here, not on a separate page.

### 5. Beat Lab: not in version 1

Decided 7 December 2026: Beat Lab was parked on the web because it was not good enough, and it stays out of
the first app release. No tab, no mention on the website. If it comes back: one track on screen at a time,
16 steps as a 4×4 grid of pads, tracks switched by a row of chips, Play pinned at the bottom.

### 6. First run (S)

The sound gate goes: an app can play sound without asking. Replace it with one screen: "Played by ear.
Headphones help." and Start. The app plays with the silent switch on, because sound is the game; say so there.

### 7. The website (M)

The home page becomes the offer:

1. Name, one line, **App Store button**, and the launch video inside a phone frame.
2. **Try it here:** a picker with a small version of three games (Afterimage, Echo, Downbeat), one round
   each, no setup screen.
3. The nine games as a row of marks with one line each.
4. The leaderboard's top three for today, linking to the app.

Old game links (`/tempo/`, `/color/` and the rest) must keep working: each becomes a short page for that game
with its own App Store button and its one-round preview. Add the Smart App Banner so
iPhone visitors get "Open" in one tap.

## Order of work

1. **Step 0** — measure. 1 day. Decides A+B, C or D.
2. **Timing fixes** on the web. S.
3. **Safe areas, text sizes, targets, hide keyboard hints.** S. Ships to the web at once.
4. **App frame and setup screen.** M.
5. **Play screen and the nine games.** M.
6. **Results and first run.** S.
7. **Native plugin:** latency, audio session, haptics, keep the screen awake. S.
8. **Website.** M. Goes live the day the app does, not before.

Steps 6 to 8 and 11 of `product-plan.md` (native reasons, Sign in with Apple, TestFlight, submit) are
unchanged and follow step 7 here.

## Names on the leaderboard

Decided 7 December 2026.

- Every player gets a generated name ("Sleepy Hi-Hat 41") and can shuffle it. No typing, so nothing to moderate.
- Signed in, a player can write their own name (3 to 16 characters) and change it any time, on the You tab.
- Because written names are free text, three things are now required: a filter on the server (`arcade-api`)
  that rejects a name before it is saved, a "Report a name" link on the board, and a way for you to reset a
  reported name back to a generated one. Apple asks about all three at review.

## One ranked difficulty a day

Decided by Victor on 7 December 2026.

- Today each game and difficulty has its own board (`color-hard`), about 28 boards a day. With few players
  most are empty.
- Each game's daily is ranked on one difficulty, set for the day. The other difficulties are practice with
  personal bests only. The setup screen locks the difficulty while Daily is on.
- Downbeat's type (Curve, Orbit, Rain) changes the look only; the beat and the score are the same, so any
  type can be used on a ranked run (confirmed by Victor).
- The first-run button becomes a warm-up on Easy, since the daily may be harder.
- Cost: the Worker's board keys and `challenges.mjs` change, so run `npm run sync:arcade` and its suite.

## Calibration is asked for, once per pair of headphones

When wireless headphones connect for the first time, the app offers the 16-tap calibration before the next
run, with "Not now" as a way past. The offset is applied before a run is submitted, because the server
rechecks every score from the run it is sent.

## Also in the mockups

First-run screen (straight into today's daily on Easy), share image for a result, haptics map, How to play
shown once per game, You tab, and the Ranks states: signed in, nobody yet, no connection.

## Next phase: Android

Raised by Victor on 7 December 2026. Not in version 1; start after the iPhone app is live.

- **Why it is cheap:** Capacitor builds Android from the same web code. The redesign, the calibration screen
  and the timing fixes all carry over.
- **Why it is not free:** sound latency on Android phones is usually higher than on iPhone and differs a lot
  from one phone to the next. Repeat step 0 on at least two Android phones, one cheap and one recent.
  Calibration becomes a first-run step there, not a setting.
- **Also needed:** the native plugin written again in Kotlin, a Google Play developer account, and Google's
  closed-test period for new personal accounts before public release. Check the current Play rules first.
- **On the website until then:** a line under the App Store button, "On Android? It is next", linking to a
  social account for the date. No email list.

## Decisions for Victor

- **Web preview:** three games, one round each: Afterimage, Echo, Downbeat (7 December 2026).
- **The web after launch:** previews only (7 December 2026). Each old game link becomes a one-round preview
  page with the App Store button. The cost is the search traffic the full game pages get today.
- **Refrain on Hard and Brutal:** two rows of keys (7 December 2026). Not yet tried on a phone.
- **One ranked difficulty a day, per game:** yes (7 December 2026).
- **How to play:** one sheet per game, each with steps, scoring, the difficulty differences and a tip.
- **Sign in on the Ranks tab:** one slim row that opens the two buttons as a sheet.
