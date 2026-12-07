"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppMode } from "@/lib/app";

/** The three places the app has. A run hides the bar: it only shows on these. */
const TABS = [
  { href: "/", label: "Games", note: 440 },
  { href: "/leaderboard", label: "Ranks", note: 523 },
  { href: "/you", label: "You", note: 587 },
] as const;

export const isTabPath = (path: string) => {
  const clean = path.length > 1 ? path.replace(/\/$/, "") : path;
  return TABS.some((t) => t.href === clean);
};

function Icon({ tab, on }: { tab: string; on: boolean }) {
  if (tab === "Games") {
    return (
      <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={on ? 0 : 2}>
        <rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" />
      </svg>
    );
  }
  if (tab === "Ranks") {
    return (
      <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={on ? 3 : 2} strokeLinecap="round">
        <path d="M6 20v-7M12 20V5M18 20v-10" />
      </svg>
    );
  }
  return (
    <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1-4 4-5.500 7-5.500s6 1.500 7 5.500" />
    </svg>
  );
}

export default function AppTabs() {
  const app = useAppMode();
  const path = usePathname();
  if (!app || !isTabPath(path)) return null;
  const clean = path.length > 1 ? path.replace(/\/$/, "") : path;
  return (
    <nav className="appTabs" aria-label="Tabs">
      {TABS.map((t) => {
        const on = t.href === clean;
        return (
          <Link key={t.href} href={t.href} className="appTab" data-note={t.note} aria-current={on ? "page" : undefined}>
            <Icon tab={t.label} on={on} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
