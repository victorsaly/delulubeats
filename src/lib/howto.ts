/**
 * How to play, one sheet per game, for the phone app.
 *
 * The difficulty row is not written here: the sheet reads it from the
 * game's own difficulty list, so it cannot drift from what the game does.
 */
export type HowTo = { title: string; intro: string; steps: [string, string, string]; scoring: string; tip: string };

export const HOW_TO: Record<string, HowTo> = {
  color: {
    title: "Afterimage",
    intro: "Five colours fill the screen, then vanish. Three sliders, hue, saturation and lightness, put each one back.",
    steps: ["Look at the colour. Don't study it.", "Move the sliders until it feels like the same colour.", "Lock it in. Five colours, then your score."],
    scoring: "Five colours, 10 points each for how close you got. Out of 50.",
    tip: "First impressions score better here.",
  },
  sound: {
    title: "Sine Language",
    intro: "Five tones play, once each. Then you chase them down on a frequency slider.",
    steps: ["Listen. There is no replay, so don't wait for one.", "Slide until the tone sits on top of the one in your head.", "Lock it in. Five tones, then your score."],
    scoring: "Five tones, 10 points each, by how far off the pitch you are. Out of 50.",
    tip: "Humming along helps more than it should.",
  },
  time: {
    title: "Second Sense",
    intro: "A stretch of time goes by, marked with taps. Then you produce the same stretch yourself.",
    steps: ["Watch one orbit and listen to the taps. That is your reference.", "Hold the button. Let go when it feels like the same length.", "You see how far off you were. Five rounds, then a total."],
    scoring: "Five durations, 10 points each for how near you held it. Out of 50.",
    tip: "Nothing moves while you hold. There is no clock to read.",
  },
  tempo: {
    title: "Downbeat",
    intro: "Rocks drift in on the beat and you blow them up at the ring, not before it.",
    steps: ["Let the loop run a bar first. Get the pulse into your hands.", "Tap the moment a rock touches the ring.", "White means you nailed it. Early, late and missed all cost you."],
    scoring: "Every note scores by how close you land. Taps that hit nothing cost you. Out of 100.",
    tip: "Solid rock is the kick. Hollow rock is the snare.",
  },
  memory: {
    title: "Echo",
    intro: "The board lights up and wipes clean. Tap the tiles back in the same order before the clock beats you to it.",
    steps: ["Watch the numbered tiles light up.", "Once the board clears, tap them back in order.", "Every level adds a tile. Three mistakes ends the run."],
    scoring: "Your score is the level you reach. Three lives.",
    tip: "Remember the numbers, not just the shape.",
  },
  piano: {
    title: "Refrain",
    intro: "A phrase plays note by note. You play it back on the keyboard below.",
    steps: ["A phrase plays. Hands off until it ends.", "Press the same keys, in the same order.", "Each level adds one note to the end. Three wrong notes ends the run."],
    scoring: "Your score is the level you reach. Three lives.",
    tip: "Listen to the whole phrase before you touch anything.",
  },
  fever: {
    title: "Fever Dream",
    intro: "The microwave counts you in like a drummer. Then it stops dead and you carry the pulse on your own.",
    steps: ["Two bars of groove. The microwave squashes and its door kicks open on every beat.", "A two-tone alarm lands on the next beat. That is your handover.", "Then silence. Tap anywhere on all eight beats that follow."],
    scoring: "Eight taps, 10 points each for landing on the beat. Out of 80.",
    tip: "Only your own taps make a sound. Beats you skip score nothing.",
  },
  phantom: {
    title: "Phantom Drop",
    intro: "You hear the groove, the groove disappears, and you have to keep counting anyway.",
    steps: ["Two bars play. Count 1, 2, 3, 4 with the screen. Hands off.", "The sound cuts. Keep counting the silent bars in your head.", "Tap once on the next 1. Nothing marks it for you."],
    scoring: "Three drops, 10 points each for catching the return. Out of 30.",
    tip: "The drop only sounds after your tap, so you hear how close you were.",
  },
  offgrid: {
    title: "Off-Grid",
    intro: "An eight-step drum loop with one hit sitting slightly behind the grid. Which one?",
    steps: ["The loop plays three times and the steps light up as it goes.", "One hit is late. Listen for the one that drags.", "When it stops you get six seconds to tap the step."],
    scoring: "Five rounds, each one tighter. 10 for the late hit, 3 for the step either side. Out of 50.",
    tip: "It is never step 1, so that is one guess you can skip.",
  },
};
