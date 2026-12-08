import { useEffect, useRef, useState } from 'react';
import { quality, setQuality } from '../games/fx.js';

const QUALITY_KEY = 'arcanum_quality';
const showFps = typeof location !== 'undefined' && /[?&]fps\b/.test(location.search);
// ?q=0|1|2 erzwingt eine Qualitätsstufe (zum Testen), sonst automatisch
const forcedQ = typeof location !== 'undefined' ? location.search.match(/[?&]q=([012])\b/) : null;

/**
 * Führt ein Spielobjekt aus (siehe src/games/*.js):
 * game.create(api) -> { update(dt), draw(ctx), pointer?(x, y, type), resize?(w, h) }
 *
 * Performance:
 * - geglättete Frame-Zeit (dt) -> gleichmäßige Bewegung auch bei unruhigem Timing
 * - automatische Qualitätsstufe: schafft das Gerät keine ~50 fps, werden
 *   Pixeldichte und Partikelmenge gesenkt (wird pro Gerät gemerkt)
 * - Seitenhintergrund pausiert, solange ein Spiel läuft
 * - Bildraten-Anzeige mit ?fps in der Adresse
 */
export default function GameCanvas({ game, target, onEnd, onQuit }) {
  const canvasRef = useRef(null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  const [score, setScore] = useState(0);
  const [hud, setHud] = useState('');
  const [ended, setEnded] = useState(false);
  const [fpsText, setFpsText] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem(QUALITY_KEY);
    setQuality(forcedQ ? Number(forcedQ[1]) : stored !== null ? Number(stored) : 2);
    document.body.classList.add('game-open');

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    let w = 0, h = 0, rect = null;
    const measure = () => {
      // clientWidth/Height ignorieren CSS-Transforms (z. B. die Einblend-Animation)
      const dpr = Math.min(window.devicePixelRatio || 1, quality.dpr);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rect = null;
    };
    measure();

    let finished = false;
    let endTimer;
    let freeze = 0; // Hit-Stop: Spiel friert kurz ein, wirkt wuchtiger
    const api = {
      w, h,
      setScore,
      setHud,
      hitStop(sec) { freeze = Math.max(freeze, sec); },
      end(final) {
        if (finished) return;
        finished = true;
        setEnded(true);
        // Kurz die Abschluss-Animation zeigen
        endTimer = setTimeout(() => onEndRef.current(final), 1300);
      },
    };
    const inst = game.create(api);

    const onResize = () => {
      const pw = w, ph = h;
      measure();
      if (w !== pw || h !== ph) inst.resize?.(w, h);
    };
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(canvas);

    // Position zwischenspeichern statt bei jedem Event neu zu messen (vermeidet Layout-Arbeit)
    const pos = (e) => {
      if (!rect) rect = canvas.getBoundingClientRect();
      return [((e.clientX - rect.left) * w) / (rect.width || w), ((e.clientY - rect.top) * h) / (rect.height || h)];
    };
    const down = (e) => { e.preventDefault(); rect = null; inst.pointer?.(...pos(e), 'down'); };
    const move = (e) => {
      // Zwischenpositionen nutzen (feinere Linien beim Runen-Zeichnen)
      const list = e.getCoalescedEvents?.() || [];
      if (list.length > 1) for (const ce of list) inst.pointer?.(...pos(ce), 'move');
      else inst.pointer?.(...pos(e), 'move');
    };
    const up = (e) => { inst.pointer?.(...pos(e), 'up'); };
    const key = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        inst.pointer?.(w / 2, h / 2, 'down');
      }
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key);

    let raf;
    let last = performance.now();
    let smooth = 1 / 60;
    // Messung für die automatische Qualitätsstufe
    let elapsed = 0, sampleTime = 0, sampleFrames = 0, fpsTime = 0, fpsFrames = 0;

    const loop = (now) => {
      const raw = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      // Glätten: einzelne Timing-Ausreißer erzeugen sonst sichtbares Ruckeln
      smooth += (raw - smooth) * 0.2;
      const dt = Math.min(0.05, smooth);

      if (freeze > 0) freeze -= dt;
      else inst.update(dt);
      inst.draw(ctx);

      elapsed += raw;
      if (elapsed > 1.5) {
        sampleTime += raw;
        sampleFrames++;
        if (sampleTime >= 2) {
          const fps = sampleFrames / sampleTime;
          if (!forcedQ && fps < 48 && quality.level > 0) {
            setQuality(quality.level - 1);
            localStorage.setItem(QUALITY_KEY, String(quality.level));
            measure();
          }
          sampleTime = 0;
          sampleFrames = 0;
        }
      }
      if (showFps) {
        fpsTime += raw;
        fpsFrames++;
        if (fpsTime >= 0.5) {
          setFpsText(`${Math.round(fpsFrames / fpsTime)} fps · Q${quality.level}`);
          fpsTime = 0;
          fpsFrames = 0;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(endTimer);
      document.body.classList.remove('game-open');
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      window.removeEventListener('keydown', key);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
    };
  }, [game]);

  const reached = target != null && score >= target;

  return (
    <div className="game-wrap">
      <canvas ref={canvasRef} className="game-canvas" />
      <div className="hud">
        <div className={'hud-score' + (reached ? ' reached' : '')}>
          <span key={score} className="hud-num">{score}</span>
          {target != null && <span className="hud-target"> / {target}</span>}
        </div>
        <div className="hud-extra">{hud}</div>
        <button className="hud-quit" onClick={onQuit} aria-label="Beenden">✕</button>
      </div>
      {showFps && <div className="fps-meter">{fpsText}</div>}
      {ended && <div className="game-over-flash">Ende!</div>}
    </div>
  );
}
