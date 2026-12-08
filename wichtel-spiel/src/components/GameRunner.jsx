import { useEffect, useState } from 'react';
import GameCanvas from './GameCanvas.jsx';

/** Intro -> Countdown -> Spiel (Vollbild) */
export default function GameRunner({ game, target, storyText, onFinish, onCancel }) {
  const [phase, setPhase] = useState('intro');
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (count === 0) { setPhase('play'); return; }
    const id = setTimeout(() => setCount((c) => c - 1), 750);
    return () => clearTimeout(id);
  }, [phase, count]);

  return (
    <div className="game-screen">
      {phase === 'intro' && (
        <div className="card game-intro pop-in">
          <div className="big-emoji bounce">{game.emoji}</div>
          <h2>{game.title}</h2>
          {storyText && <p className="story-text">{storyText}</p>}
          <p className="howto">{game.howto}</p>
          {target != null && <p className="target-pill">🎯 Ziel: {target} Punkte</p>}
          <button className="btn primary" onClick={() => { setCount(3); setPhase('countdown'); }}>
            Los geht&apos;s!
          </button>
          <button className="btn ghost" onClick={onCancel}>Zurück</button>
        </div>
      )}
      {phase === 'countdown' && (
        <div className="countdown" key={count}>{count}</div>
      )}
      {phase === 'play' && (
        <GameCanvas game={game} target={target} onEnd={onFinish} onQuit={onCancel} />
      )}
    </div>
  );
}
