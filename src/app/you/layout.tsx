import { routeMetadata } from "@/lib/site";

export const metadata = {
  ...routeMetadata("You", "Your name on the board, sign-in and sound settings.", "/you/"),
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
