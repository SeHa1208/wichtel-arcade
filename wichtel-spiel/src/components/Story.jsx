import { useMemo, useState } from 'react';
import { GAMES } from '../games/index.js';
import { STORY, RECIPIENT, codewordParts } from '../config.js';
import GameRunner from './GameRunner.jsx';
import LetterTiles, { LockedTiles } from './LetterTiles.jsx';
import { Confetti } from './Effects.jsx';

const KEY = 'wichtel_story_progress';
const fill = (s, target) => s.replace('{target}', target);
const RUNE_GLYPHS = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

function SealSVG() {
  const glyphs = Array.from(RUNE_GLYPHS);
  return (
    <svg viewBox="0 0 200 200" className="seal-svg">
      <defs>
        <radialGradient id="sealFill" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#b3262e" />
          <stop offset="100%" stopColor="#5c0f16" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="92" fill="url(#sealFill)" stroke="#e8c15a" strokeWidth="4" />
      <circle cx="100" cy="100" r="74" fill="none" stroke="#e8c15a" strokeWidth="1.5" opacity="0.7" />
      <g className="seal-ring">
        {glyphs.slice(0, 16).map((g, i) => {
          const a = (i / 16) * Math.PI * 2;
          return (
            <text key={i} x={100 + Math.cos(a) * 83} y={100 + Math.sin(a) * 83 + 4} fontSize="12" fill="#ffd27a" textAnchor="middle"
              transform={`rotate(${(a * 180) / Math.PI + 90} ${100 + Math.cos(a) * 83} ${100 + Math.sin(a) * 83})`}>
              {g}
            </text>
          );
        })}
      </g>
      <polygon points="100,42 117,88 165,88 126,116 141,162 100,134 59,162 74,116 35,88 83,88" fill="none" stroke="#ffd27a" strokeWidth="3" />
      <circle cx="100" cy="104" r="18" fill="#ffd27a" opacity="0.9" />
    </svg>
  );
}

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

  const codewordRow = (size = 'sm', highlight = -1) => (
    <div className="codeword-row">
      {parts.map((p, i) => (
        <span key={i} className={'codeword-part' + (i === highlight ? ' highlight' : '')}>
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
        stage={`Prüfung ${current + 1} von ${GAMES.length}`}
        onFinish={finish}
        onCancel={() => setScreen('map')}
      />
    );
  }

  if (screen === 'reveal') {
    return (
      <div key="reveal" className="screen center screen-in">
        <Confetti />
        <div className="card pop-in">
          <div className="big-emoji bounce">🔓</div>
          <h2>Prüfung bestanden!</h2>
          <p className="muted">{lastScore} Punkte – ein Teil des Siegels bricht.</p>
          <p className="label">Fragment {current + 1} von {GAMES.length} der Zauberformel:</p>
          <div className="reveal-box">
            <LetterTiles text={parts[current]} size="lg" reveal delay={0.4} />
          </div>
          <p className="label">Bisher entschlüsselt:</p>
          {codewordRow('sm', current)}
          <button className="btn primary" onClick={() => setScreen(justFinishedAll ? 'final' : 'map')}>
            {justFinishedAll ? 'Das Siegel brechen ✨' : 'Weiter'}
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'fail') {
    return (
      <div key="fail" className="screen center screen-in">
        <div className="card pop-in">
          <div className="big-emoji wiggle">🌫️</div>
          <h2>Der Zauber ist verflogen …</h2>
          <p>Du hattest <b>{lastScore}</b> Punkte, das Siegel verlangt aber <b>{game.target}</b>.</p>
          <button className="btn primary" onClick={() => start(current)}>Nochmal versuchen</button>
          <button className="btn ghost" onClick={() => setScreen('map')}>Zurück zur Übersicht</button>
        </div>
      </div>
    );
  }

  if (screen === 'final') {
    return (
      <div key="final" className="screen center screen-in">
        <div className="final-flash" />
        <div className="card final pop-in">
          <div className="seal-wrap">
            <div className="seal-half left"><SealSVG /></div>
            <div className="seal-half right"><SealSVG /></div>
            <div className="seal-burst" />
          </div>
          <div className="final-content">
            <h2>{STORY.finalTitle}</h2>
            <p className="label">Die Zauberformel lautet:</p>
            <div className="reveal-box">
              <LetterTiles text={parts.join('')} size={Array.from(parts.join('')).length > 7 ? 'md' : 'lg'} reveal delay={2.6} />
            </div>
            <p className="final-text">{STORY.finalText}</p>
            <button className="btn ghost" onClick={() => setScreen('map')}>Zur Übersicht</button>
          </div>
        </div>
        <Confetti delay={2} />
      </div>
    );
  }

  // Übersicht
  return (
    <div key="map" className="screen screen-in">
      <div className="card intro-card">
        <h2>📜 {STORY.title}</h2>
        <p>
          {RECIPIENT ? <><b>Sei gegrüßt, {RECIPIENT}.</b> </> : null}
          {STORY.intro}
        </p>
        <p className="label">Die Zauberformel:</p>
        {codewordRow('sm')}
        <div className="seal-progress" aria-label={`${progress} von ${GAMES.length} Siegelteilen gebrochen`}>
          {GAMES.map((g, i) => <span key={g.id} className={i < progress ? 'broken' : ''} />)}
        </div>
      </div>

      <div className="stations">
        {GAMES.map((g, i) => {
          const done = i < progress;
          const open = i === progress;
          return (
            <button
              key={g.id}
              className={'station' + (done ? ' done' : '') + (open ? ' open' : '') + (!done && !open ? ' locked' : '')}
              style={{ animationDelay: `${i * 0.07}s` }}
              disabled={!done && !open}
              onClick={() => start(i)}
            >
              <span className="station-num">{i + 1}</span>
              <span className="station-emoji">{done || open ? g.emoji : '🔒'}</span>
              <span className="station-text">
                <span className="station-title">{done || open ? g.title : 'Versiegelt'}</span>
                <span className="station-sub">
                  {done ? 'Bestanden ✦ (nochmal spielen)' : open ? `Ziel: ${g.target} Punkte` : 'Bestehe erst die vorige Prüfung'}
                </span>
              </span>
              {open && <span className="station-go">▶</span>}
            </button>
          );
        })}
      </div>

      {progress >= GAMES.length && (
        <button className="btn primary" onClick={() => setScreen('final')}>✨ Zum Finale</button>
      )}
      <button className="link-btn" onClick={reset}>Fortschritt zurücksetzen</button>
    </div>
  );
}
