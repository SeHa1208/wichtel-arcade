import { useMemo, useState } from 'react';
import { GAMES } from '../games/index.js';
import { STORY, RECIPIENT, codewordParts } from '../config.js';
import GameRunner from './GameRunner.jsx';
import LetterTiles, { LockedTiles } from './LetterTiles.jsx';
import { Confetti } from './Effects.jsx';

const KEY = 'wichtel_story_progress';
const fill = (s, target) => s.replace('{target}', target);

export default function Story() {
  const parts = useMemo(() => codewordParts(GAMES.length), []);
  const [progress, setProgress] = useState(() => Math.min(GAMES.length, Number(localStorage.getItem(KEY) || 0)));
  const [screen, setScreen] = useState(() => (progress >= GAMES.length ? 'final' : 'map'));
  const [current, setCurrent] = useState(0);
  const [lastScore, setLastScore] = useState(0);
  const [justFinishedAll, setJustFinishedAll] = useState(false);

  const game = GAMES[current];

  function start(i) {
    setCurrent(i);
    setScreen('play');
  }

  function finish(score) {
    setLastScore(score);
    if (score >= game.target) {
      if (current === progress) {
        const np = progress + 1;
        setProgress(np);
        localStorage.setItem(KEY, String(np));
        setJustFinishedAll(np === GAMES.length);
      } else {
        setJustFinishedAll(false);
      }
      setScreen('reveal');
    } else {
      setScreen('fail');
    }
  }

  function reset() {
    if (!confirm('Story-Fortschritt wirklich zurücksetzen?')) return;
    localStorage.removeItem(KEY);
    setProgress(0);
    setScreen('map');
  }

  const codewordRow = (size = 'sm') => (
    <div className="codeword-row">
      {parts.map((p, i) => (
        <span key={i} className="codeword-part">
          {i < progress ? <LetterTiles text={p} size={size} /> : <LockedTiles length={Array.from(p).length} size={size} />}
        </span>
      ))}
    </div>
  );

  if (screen === 'play') {
    return (
      <GameRunner
        game={game}
        target={game.target}
        storyText={fill(game.story, game.target)}
        onFinish={finish}
        onCancel={() => setScreen('map')}
      />
    );
  }

  if (screen === 'reveal') {
    return (
      <div className="screen center">
        <Confetti />
        <div className="card pop-in">
          <div className="big-emoji bounce">🎉</div>
          <h2>Prüfung geschafft!</h2>
          <p className="muted">{lastScore} Punkte – die Wichtel sind beeindruckt.</p>
          <p className="label">Teil {current + 1} von {GAMES.length} des Codeworts:</p>
          <div className="reveal-box">
            <LetterTiles text={parts[current]} size="lg" reveal delay={0.4} />
          </div>
          <p className="label">Bisher entschlüsselt:</p>
          {codewordRow('sm')}
          <button
            className="btn primary"
            onClick={() => setScreen(justFinishedAll ? 'final' : 'map')}
          >
            {justFinishedAll ? 'Zum großen Finale ✨' : 'Weiter'}
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'fail') {
    return (
      <div className="screen center">
        <div className="card pop-in">
          <div className="big-emoji wiggle">😅</div>
          <h2>Knapp daneben!</h2>
          <p>Du hattest <b>{lastScore}</b> Punkte, die Wichtel wollen aber <b>{game.target}</b> sehen.</p>
          <button className="btn primary" onClick={() => start(current)}>Nochmal versuchen</button>
          <button className="btn ghost" onClick={() => setScreen('map')}>Zurück zur Übersicht</button>
        </div>
      </div>
    );
  }

  if (screen === 'final') {
    return (
      <div className="screen center">
        <Confetti />
        <div className="card final pop-in">
          <div className="gift-anim">
            <div className="gift-lid" />
            <div className="gift-box" />
          </div>
          <h2>{STORY.finalTitle}</h2>
          <p className="label">Das Codewort lautet:</p>
          <div className="reveal-box">
            <LetterTiles text={parts.join('')} size="lg" reveal delay={0.6} />
          </div>
          <p className="final-text">{STORY.finalText}</p>
          <button className="btn ghost" onClick={() => setScreen('map')}>Zur Übersicht</button>
        </div>
      </div>
    );
  }

  // Übersicht
  return (
    <div className="screen">
      <div className="card intro-card">
        <h2>📜 {STORY.title}</h2>
        <p>
          {RECIPIENT ? <><b>Psst, {RECIPIENT}!</b> </> : <b>Psst! </b>}
          {STORY.intro}
        </p>
        <p className="label">Dein Codewort:</p>
        {codewordRow('sm')}
      </div>

      <div className="stations">
        {GAMES.map((g, i) => {
          const done = i < progress;
          const open = i === progress;
          return (
            <button
              key={g.id}
              className={'station' + (done ? ' done' : '') + (open ? ' open' : '') + (!done && !open ? ' locked' : '')}
              disabled={!done && !open}
              onClick={() => start(i)}
            >
              <span className="station-num">{i + 1}</span>
              <span className="station-emoji">{done || open ? g.emoji : '🔒'}</span>
              <span className="station-text">
                <span className="station-title">{done || open ? g.title : 'Noch verschlossen'}</span>
                <span className="station-sub">
                  {done ? 'Geschafft ✅ (nochmal spielen)' : open ? `Ziel: ${g.target} Punkte` : 'Schaffe erst die vorige Prüfung'}
                </span>
              </span>
              {open && <span className="station-go">▶</span>}
            </button>
          );
        })}
      </div>

      {progress >= GAMES.length && (
        <button className="btn primary" onClick={() => setScreen('final')}>🎁 Zum Finale</button>
      )}
      <button className="link-btn" onClick={reset}>Fortschritt zurücksetzen</button>
    </div>
  );
}
