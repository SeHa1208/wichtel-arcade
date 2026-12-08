import { useEffect, useRef } from 'react';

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
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      frame(ctx, dt, w, h);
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

/** Sanfter Schneefall im Hintergrund */
export function SnowBackground() {
  const ref = useCanvasLoop((size) => {
    const [w, h] = size();
    const flakes = Array.from({ length: 60 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.5,
      vy: 15 + Math.random() * 35, ph: Math.random() * 6,
    }));
    return (ctx, dt, W, H) => {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.ph += dt;
        f.x += Math.sin(f.ph) * 10 * dt;
        if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
    };
  });
  return <canvas ref={ref} className="bg-canvas" />;
}

/** Konfetti-Regen für Erfolge */
export function Confetti() {
  const ref = useCanvasLoop((size) => {
    const [w] = size();
    const colors = ['#ffd84d', '#e63946', '#2a9d8f', '#3a86ff', '#ff006e', '#ffffff'];
    const make = (initial) => ({
      x: Math.random() * w,
      y: initial ? -Math.random() * 600 : -20,
      vx: (Math.random() - 0.5) * 60,
      vy: 120 + Math.random() * 160,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10,
      s: 6 + Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)],
    });
    const pieces = Array.from({ length: 140 }, () => make(true));
    return (ctx, dt, W, H) => {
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
  return <canvas ref={ref} className="fx-canvas" />;
}
