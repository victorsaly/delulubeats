import { routeMetadata } from "@/lib/site";

export const metadata = {
  ...routeMetadata(
    "Calibrate",
    "Tap along with a click sixteen times so the timing games know how late your speakers or headphones are.",
    "/calibrate/",
  ),
  /* A settings screen, not a page anyone should land on from a search. */
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="gameRoot" data-game="fever">{children}</div>;
}
