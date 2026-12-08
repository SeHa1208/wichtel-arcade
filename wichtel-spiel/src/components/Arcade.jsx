import { useState } from 'react';
import { GAMES } from '../games/index.js';
import GameRunner from './GameRunner.jsx';
import Leaderboard from './Leaderboard.jsx';
import { Confetti } from './Effects.jsx';
import { getName, setName as storeName, saveScore, getBest, updateBest, isOnline } from '../lib/storage.js';

export default function Arcade() {
  const [name, setName] = useState(getName);
  const [draft, setDraft] = useState('');
  const [screen, setScreen] = useState('menu'); // menu | play | result | board
  const [game, setGame] = useState(null);
  const [result, setResult] = useState(null);
  const [best, setBest] = useState(getBest);

  if (!name) {
    return (
      <div className="screen center">
        <form
          className="card pop-in"
          onSubmit={(e) => {
            e.preventDefault();
            const n = draft.trim().slice(0, 20);
            if (!n) return;
            storeName(n);
            setName(n);
          }}
        >
          <div className="big-emoji float-emoji">🔮</div>
          <h2>Willkommen im Arcanum!</h2>
          <p>Wie lautet dein Zauberername? Mit diesem Namen landest du in der Bestenliste.</p>
          <input
            className="input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Dein Name"
            maxLength={20}
            autoFocus
          />
          <button className="btn primary" type="submit" disabled={!draft.trim()}>Weiter</button>
        </form>
      </div>
    );
  }

  async function finish(score) {
    const isRecord = updateBest(game.id, score);
    setBest(getBest());
    setResult({ score, isRecord, saving: true, error: null });
    setScreen('result');
    try {
      await saveScore(name, game.id, score);
      setResult((r) => ({ ...r, saving: false }));
    } catch (err) {
      console.error(err);
      setResult((r) => ({ ...r, saving: false, error: 'Speichern fehlgeschlagen – Internet prüfen.' }));
    }
  }

  if (screen === 'play') {
    return <GameRunner game={game} onFinish={finish} onCancel={() => setScreen('menu')} />;
  }

  if (screen === 'board') {
    return <Leaderboard me={name} onBack={() => setScreen('menu')} />;
  }

  if (screen === 'result' && result) {
    return (
      <div key="result" className="screen center screen-in">
        {result.isRecord && result.score > 0 && <Confetti />}
        <div className="card pop-in">
          <div className="big-emoji bounce">{game.emoji}</div>
          <h2>{game.title}</h2>
          <div className="result-score">{result.score}</div>
          {result.isRecord && result.score > 0 && <p className="record">🏅 Neuer persönlicher Rekord!</p>}
          <p className="muted small">
            {result.saving ? 'Speichere…' : result.error ? result.error : isOnline ? '✔ In der Bestenliste gespeichert' : 'Offline-Modus: nur auf diesem Gerät gespeichert'}
          </p>
          <button className="btn primary" onClick={() => setScreen('play')}>Nochmal</button>
          <button className="btn" onClick={() => setScreen('board')}>🏆 Bestenliste</button>
          <button className="btn ghost" onClick={() => setScreen('menu')}>Andere Spiele</button>
        </div>
      </div>
    );
  }

  return (
    <div key="menu" className="screen screen-in">
      <div className="arcade-head">
        <p>
          Hallo <b>{name}</b>!{' '}
          <button
            className="link-btn inline"
            onClick={() => { const n = prompt('Neuer Name:', name)?.trim().slice(0, 20); if (n) { storeName(n); setName(n); } }}
          >
            ändern
          </button>
        </p>
      </div>
      <div className="game-grid">
        {GAMES.map((g, i) => (
          <button
            key={g.id}
            className="game-card"
            style={{ animationDelay: `${i * 0.08}s` }}
            onClick={() => { setGame(g); setScreen('play'); }}
          >
            <span className="game-card-emoji">{g.emoji}</span>
            <span className="game-card-title">{g.title}</span>
            <span className="game-card-best">{best[g.id] != null ? `Rekord: ${best[g.id]}` : 'Noch nicht gespielt'}</span>
          </button>
        ))}
      </div>
      <button className="btn primary wide" onClick={() => setScreen('board')}>🏆 Bestenliste</button>
    </div>
  );
}
