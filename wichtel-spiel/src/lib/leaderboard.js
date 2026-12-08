// Gesamtwertung nach Platzierung pro Spiel, damit Spiele mit
// unterschiedlich großen Punktzahlen fair zählen.
const PLACE_POINTS = [10, 8, 6, 5, 4, 3, 2, 1];

export function buildLeaderboard(rows, games) {
  const players = new Map(); // key -> { name, best: {game: score} }
  for (const r of rows) {
    const key = r.name.trim().toLowerCase();
    if (!players.has(key)) players.set(key, { key, name: r.name.trim(), best: {} });
    const p = players.get(key);
    if (r.score > (p.best[r.game] ?? -1)) p.best[r.game] = r.score;
  }
  const list = [...players.values()].map((p) => ({ ...p, points: 0 }));

  const perGame = {};
  for (const g of games) {
    const ranked = list
      .filter((p) => p.best[g.id] != null)
      .sort((a, b) => b.best[g.id] - a.best[g.id]);
    perGame[g.id] = ranked;
    // Gleichstand -> gleiche Punkte
    let place = 0;
    ranked.forEach((p, i) => {
      if (i > 0 && p.best[g.id] < ranked[i - 1].best[g.id]) place = i;
      p.points += PLACE_POINTS[place] ?? 1;
    });
  }
  list.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  return { total: list, perGame };
}
