import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import GameCanvas from './GameCanvas.jsx';

/** Intro -> Countdown -> Spiel (Vollbild) */
export default function GameRunner({ game, target, storyText, stage, onFinish, onCancel }) {
  const [phase, setPhase] = useState('intro');
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (count === 0) { setPhase('play'); return; }
    const id = setTimeout(() => setCount((c) => c - 1), 750);
    return () => clearTimeout(id);
  }, [phase, count]);

  // Direkt in <body> rendern: Animationen der Eltern-Elemente (transform)
  // würden sonst das Vollbild (position: fixed) auf ihre Größe beschränken.
  return createPortal(
    <div className={'game-screen ' + (phase === 'play' ? 'playing' : '')}>
      {phase === 'intro' && (
        <div className="card game-intro portal-in">
          {stage && <p className="stage-label">{stage}</p>}
          <div className="big-emoji float-emoji">{game.emoji}</div>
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
        <div className="countdown-wrap">
          <div className="countdown-ring" key={'r' + count} />
          <div className="countdown" key={count}>{count}</div>
        </div>
      )}
      {phase === 'play' && (
        <div className="play-in">
          <GameCanvas game={game} target={target} story={!!stage} onEnd={onFinish} onQuit={onCancel} />
        </div>
      )}
    </div>,
    document.body
  );
}
