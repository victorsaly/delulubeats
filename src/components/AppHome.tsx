"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import GameMark, { type GameKey } from "@/components/GameMark";
import { dayNumber, getBest, getStats, scoreKey, streakOf, usePref, useStats } from "@/lib/store";

/** The Games tab of the phone app: today's daily, then all nine. */

export type HomeGame = { game: GameKey; note: number; title: string };

/* Where each game keeps its best. Two bumped their namespace when a rules
   change retired old scores; two count levels rather than points. */
const SCORE_NS: Partial<Record<GameKey, string>> = { fever: "fever-v2", phantom: "phantom-v2" };
const LEVEL_GAMES: GameKey[] = ["memory", "piano"];

/** Best on the difficulty last played. Read after a run is recorded. */
function bestLine(game: GameKey, plays: number): string {
  if (!plays) return "Not played";
  let diff = game === "tempo" ? "medium" : "easy";
  try { diff = localStorage.getItem(`dialed-pref-${game}-diff`) ?? diff; } catch { /* default */ }
  const best = getBest(scoreKey(SCORE_NS[game] ?? game, diff));
  if (best <= 0) return `Played ${plays}`;
  return LEVEL_GAMES.includes(game) ? `Level ${Math.round(best)}` : `Best ${best.toFixed(1)}`;
}

function Tile({ g }: { g: HomeGame }) {
  const s = useStats(g.game);
  return (
    <Link href={`/${g.game}`} className="appTile" data-game={g.game} data-note={g.note}>
      <span className="appTileMark" aria-hidden><GameMark game={g.game} /></span>
      <b>{g.title}</b>
      <small>{bestLine(g.game, s.plays)}</small>
    </Link>
  );
}

/** Days in a row with any game played. Each game keeps its own dates. */
function overallStreak(games: HomeGame[]): number {
  const days = new Set<string>();
  for (const g of games) for (const d of getStats(g.game).days) days.add(d);
  return streakOf({ plays: days.size, days: [...days] });
}

export default function AppHome({ games }: { games: HomeGame[] }) {
  const router = useRouter();
  const [, setDaily] = usePref("beats-daily", "off", ["off", "on"]);
  const day = dayNumber();
  /* One game is put forward each day, in order. Every game still has its own
     daily; this only decides which one the big card opens. */
  const featured = games[(((day - 1) % games.length) + games.length) % games.length];
  /* Re-read when a run is recorded, which is what useStats subscribes to. */
  useStats(featured.game);
  const streak = overallStreak(games);
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const hours = Math.max(1, Math.ceil((midnight.getTime() - Date.now()) / 3600000));

  const playDaily = () => {
    setDaily("on");
    router.push(`/${featured.game}`);
  };

  return (
    <main className="stage menuStage appHome">
      <div className="starField" aria-hidden><i /><i /><i /></div>
      <header className="appHomeHead">
        <h1 className="appBrand">Delul<i className="offLetter">u</i> Beats</h1>
        {streak > 1 && <span className="appChip">{streak}-day streak</span>}
      </header>

      <section className="appDaily" data-game={featured.game} aria-label="Today's daily">
        <div className="appDailyTop"><span>Daily #{day}</span><span>Ranked</span></div>
        <div className="appDailyBody">
          <div>
            <h2>{featured.title}</h2>
            <p>New one in {hours} h</p>
          </div>
          <span className="appDailyMark" aria-hidden><GameMark game={featured.game} /></span>
        </div>
        <button className="appDailyGo" data-note={523} onClick={playDaily}>Play today&apos;s</button>
      </section>

      <h2 className="appLabel">All nine games</h2>
      <div className="appGrid">
        {games.map((g) => <Tile key={g.game} g={g} />)}
      </div>
    </main>
  );
}
