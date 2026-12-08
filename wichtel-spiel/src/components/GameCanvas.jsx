import { useEffect, useRef, useState } from 'react';

/**
 * Führt ein Spielobjekt aus (siehe src/games/*.js):
 * game.create(api) -> { update(dt), draw(ctx), pointer?(x, y, type), resize?(w, h) }
 */
export default function GameCanvas({ game, target, onEnd, onQuit }) {
  const canvasRef = useRef(null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  const [score, setScore] = useState(0);
  const [hud, setHud] = useState('');
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    const measure = () => {
      // clientWidth/Height ignorieren CSS-Transforms (z. B. die Einblend-Animation)
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

    const pos = (e) => {
      // Umrechnung auch dann korrekt, wenn das Canvas gerade skaliert dargestellt wird
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) * w) / (r.width || w), ((e.clientY - r.top) * h) / (r.height || h)];
    };
    const down = (e) => { e.preventDefault(); inst.pointer?.(...pos(e), 'down'); };
    const move = (e) => { inst.pointer?.(...pos(e), 'move'); };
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
    const loop = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (freeze > 0) freeze -= dt;
      else inst.update(dt);
      inst.draw(ctx);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(endTimer);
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
      {ended && <div className="game-over-flash">Ende!</div>}
    </div>
  );
}
