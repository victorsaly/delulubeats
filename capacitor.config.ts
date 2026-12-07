import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The iPhone shell. It wraps the same static export the website serves
 * (`npm run build` writes `out/`), so the web and the app stay one game.
 *
 * Sound stays on Web Audio inside the web view: see docs/mobile-design-plan.md
 * for why, and for the calibration test that decides whether that holds.
 */
const config: CapacitorConfig = {
  appId: "com.victorsaly.delulubeats",
  appName: "Delulu Beats",
  webDir: "out",
  backgroundColor: "#0c0d12",
  ios: {
    /* The page handles its own safe areas; do not let the web view inset it. */
    contentInset: "never",
  },
};

export default config;
