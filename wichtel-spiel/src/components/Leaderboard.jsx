import { useCallback, useEffect, useState } from 'react';
import { GAMES } from '../games/index.js';
import { loadScores, isOnline } from '../lib/storage.js';
import { buildLeaderboard } from '../lib/leaderboard.js';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard({ me, onBack }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [view, setView] = useState('total');
  const meKey = me.trim().toLowerCase();

  const load = useCallback(async () => {
    setError(null);
    try {
      const rows = await loadScores();
      setData(buildLeaderboard(rows, GAMES));
    } catch (e) {
      console.error(e);
      setError('Bestenliste konnte nicht geladen werden.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const total = data?.total || [];
  const podium = total.slice(0, 3);

  return (
    <div className="screen screen-in">
      <div className="board-head">
        <button className="btn ghost small" onClick={onBack}>← Zurück</button>
        <h2>🏆 Bestenliste</h2>
        <button className="btn ghost small" onClick={load}>↻</button>
      </div>
      {!isOnline && <p className="muted small center-text">Offline-Modus: Es werden nur Punkte von diesem Gerät angezeigt.</p>}

      <div className="seg">
        <button className={view === 'total' ? 'active' : ''} onClick={() => setView('total')}>Gesamt</button>
        {GAMES.map((g) => (
          <button key={g.id} className={view === g.id ? 'active' : ''} onClick={() => setView(g.id)}>{g.emoji}</button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted center-text">Lade…</p>}

      {data && view === 'total' && (
        <>
          {podium.length > 0 && (
            <div className="podium">
              {[1, 0, 2].map((idx) => podium[idx] && (
                <div key={podium[idx].key} className={`podium-col p${idx + 1}`} style={{ animationDelay: `${(2 - idx) * 0.2}s` }}>
                  <div className="podium-medal">{MEDALS[idx]}</div>
                  <div className="podium-name">{podium[idx].name}</div>
                  <div className="podium-bar">{podium[idx].points}</div>
                </div>
              ))}
            </div>
          )}
          <ol className="rank-list">
            {total.map((p, i) => (
              <li key={p.key} className={p.key === meKey ? 'me' : ''} style={{ animationDelay: `${i * 0.05}s` }}>
                <span className="rank">{i + 1}.</span>
                <span className="rank-name">{p.name}</span>
                <span className="rank-games">{GAMES.map((g) => (p.best[g.id] != null ? g.emoji : '·')).join(' ')}</span>
                <span className="rank-points">{p.points} P</span>
              </li>
            ))}
          </ol>
          {total.length === 0 && <p className="muted center-text">Noch keine Punkte – spiel los!</p>}
          <p className="muted small center-text">
            Pro Spiel zählt dein bester Versuch. Platz 1 bekommt 10 Punkte, Platz 2 bekommt 8, dann 6, 5, 4 …
          </p>
        </>
      )}

      {data && view !== 'total' && (
        <ol className="rank-list" key={view}>
          {(data.perGame[view] || []).map((p, i) => (
            <li key={p.key} className={p.key === meKey ? 'me' : ''} style={{ animationDelay: `${i * 0.05}s` }}>
              <span className="rank">{MEDALS[i] || `${i + 1}.`}</span>
              <span className="rank-name">{p.name}</span>
              <span className="rank-points">{p.best[view]}</span>
            </li>
          ))}
          {(data.perGame[view] || []).length === 0 && <p className="muted center-text">Noch niemand hat das gespielt.</p>}
        </ol>
      )}
    </div>
  );
}
