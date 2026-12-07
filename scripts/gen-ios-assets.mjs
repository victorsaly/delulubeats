/*
 * The iPhone app's icon and launch screen.
 *
 * Drawn from the same mark as src/app/icon.svg: three cells, the last one
 * amber and sitting slightly low. The App Store wants the icon as one opaque
 * 1024px square with no rounded corners (iOS cuts the corners itself), so the
 * rounded rect of the web icon becomes a full bleed here.
 *
 * Needs Chrome installed, like test:audio. Run it by hand when the mark
 * changes: `npm run ios:assets`. Output is committed.
 */
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ios", "App", "App", "Assets.xcassets");

/* The mark on a 64-unit square, as in icon.svg. `scale` shrinks it about the
   centre: full size for the icon, small for the launch screen. */
const mark = (size, scale) => `<!doctype html><body style="margin:0;background:#0c0d12">
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#0c0d12"/>
  <g transform="translate(32 32) scale(${scale}) translate(-33.5 -35)">
    <rect x="8" y="25" width="14" height="14" rx="4" fill="#f0f0f4"/>
    <rect x="26" y="25" width="14" height="14" rx="4" fill="#f0f0f4" opacity="0.35"/>
    <rect x="45" y="31" width="14" height="14" rx="4" fill="#ffb02e"/>
  </g>
</svg>`;

const browser = await chromium.launch({ channel: "chrome" });
const shoot = async (size, scale, file) => {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(mark(size, scale));
  await page.screenshot({ path: path.join(ASSETS, file), omitBackground: false });
  await page.close();
  console.log(`  ${file}`);
};

await shoot(1024, 1, "AppIcon.appiconset/AppIcon-512@2x.png");
for (const name of ["splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"]) {
  await shoot(2732, 0.22, `Splash.imageset/${name}`);
}
await browser.close();
