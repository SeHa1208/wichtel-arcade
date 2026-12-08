import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

function useCanvasLoop(setup) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w, h, raf;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const frame = setup(() => [w, h]);
    let last = performance.now();
    let paused = false;
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Während ein Spiel im Vollbild läuft, ist der Hintergrund verdeckt: nicht zeichnen
      if (document.body.classList.contains('game-open')) {
        if (!paused) { ctx.clearRect(0, 0, w, h); paused = true; }
      } else {
        paused = false;
        ctx.clearRect(0, 0, w, h);
        frame(ctx, dt, w, h);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);
  return ref;
}

/** Funkelnde Sterne und aufsteigende magische Lichter im Hintergrund */
export function MagicBackground() {
  const ref = useCanvasLoop((size) => {
    const [w, h] = size();
    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.4, ph: Math.random() * 6,
    }));
    const colors = ['255,233,168', '214,184,255', '159,220,255'];
    const motes = Array.from({ length: 35 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2,
      vy: 8 + Math.random() * 22, ph: Math.random() * 6, c: colors[Math.floor(Math.random() * 3)],
    }));
    let t = 0;
    return (ctx, dt, W, H) => {
      t += dt;
      ctx.fillStyle = '#fff';
      for (const s of stars) {
        ctx.globalAlpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.5 + s.ph));
        ctx.fillRect(s.x * W, s.y * H, s.r, s.r);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const m of motes) {
        m.y -= m.vy * dt;
        m.ph += dt;
        m.x += Math.sin(m.ph) * 8 * dt;
        if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
        const a = 0.3 + 0.3 * Math.sin(m.ph * 2);
        ctx.globalAlpha = a * 0.3;
        ctx.fillStyle = `rgb(${m.c})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };
  });
  return <canvas ref={ref} className="bg-canvas" />;
}

/** Konfetti-Regen für Erfolge; delay in Sekunden */
export function Confetti({ delay = 0 }) {
  const ref = useCanvasLoop((size) => {
    const [w] = size();
    const colors = ['#ffd84d', '#ffe9a8', '#c77dff', '#9fdcff', '#ff9ee6', '#ffffff'];
    const make = (initial) => ({
      x: Math.random() * w,
      y: initial ? -Math.random() * 600 : -20,
      vx: (Math.random() - 0.5) * 60,
      vy: 120 + Math.random() * 160,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10,
      s: 6 + Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)],
    });
    const pieces = Array.from({ length: 140 }, () => make(true));
    let elapsed = 0;
    return (ctx, dt, W, H) => {
      elapsed += dt;
      if (elapsed < delay) return;
      for (const p of pieces) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > H + 20) Object.assign(p, make(false), { x: Math.random() * W });
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
    };
  });
  return createPortal(<canvas ref={ref} className="fx-canvas" />, document.body);
}
