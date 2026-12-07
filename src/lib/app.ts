"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether this is the phone app rather than the website.
 *
 * The same static export serves both. Inside the Capacitor shell (or with
 * `?app=1` in a browser, for looking at the app frame without a phone) an
 * inline script in the root layout puts `app` on <html> before first paint,
 * and both the CSS in app.css and this hook key off that one class. The
 * website, at every width, is untouched.
 */
const noop = () => () => {};

export function useAppMode(): boolean {
  return useSyncExternalStore(
    noop,
    () => document.documentElement.classList.contains("app"),
    () => false,
  );
}

/** The inline script itself. Kept here so the class name lives in one file. */
export const APP_MODE_SCRIPT = `(function(){try{var d=document.documentElement,s=location.search,n=location.protocol==="capacitor:"||!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());if(/[?&]app=1/.test(s))sessionStorage.setItem("beats-app","1");if(/[?&]app=0/.test(s))sessionStorage.removeItem("beats-app");var p=!n&&sessionStorage.getItem("beats-app")==="1";if(n||p)d.classList.add("app");if(p)d.classList.add("appPreview");}catch(e){}})();`;
