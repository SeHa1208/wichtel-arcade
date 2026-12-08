import { SnowField, Particles, shakeOffset, hash } from './fx.js';
import { drawElf, drawDeerHead, drawTree } from './draw.js';

const DURATION = 30;

export default {
  id: 'snowball',
  title: 'Schneeball-Schlacht',
  emoji: '❄️',
  howto: 'Tippe auf die Wichtel, um sie mit Schneebällen abzuwerfen. Aber triff nicht Rudi das Rentier – das gibt Minuspunkte! Du hast 30 Sekunden.',
  story: 'Freche Wichtel haben sich hinter Schneehügeln versteckt und wollen das Codewort nicht rausrücken. Triff mindestens {target}!',
  target: 15,

  create(api) {
    let W = api.w, H = api.h;
    const snow = new SnowField(40, W, H, 0.8);
    const fx = new Particles();
    let holes = [], balls = [], time = DURATION, score = 0, over = false, spawn = 0.4, t = 0, shake = 0, lastSec = DURATION;

    function layout() {
      holes = [];
      const rows = 3, cols = 3;
      for (let r = 0; r < rows; r++) {
        const y = H * (0.36 + r * 0.2);
        const s = Math.min(W / 380, 1.3) * (0.8 + r * 0.14);
        for (let c = 0; c < cols; c++) {
          const x = W * ((c + 0.5) / cols) + (r % 2 ? W * 0.04 : -W * 0.04);
          holes.push({ x, y, s, target: null });
        }
      }
    }
    layout();
    api.setScore(0);
    api.setHud(`⏱ ${DURATION}s`);

    function spawnTarget() {
      const free = holes.filter((h) => !h.target);
      if (!free.length) return;
      const h = free[Math.floor(Math.random() * free.length)];
      h.target = {
        type: Math.random() < 0.18 ? 'deer' : 'elf',
        up: 0,
        phase: 'rise',
        stay: Math.max(0.6, 1.5 - t * 0.025) * (0.8 + Math.random() * 0.4),
        timer: 0,
      };
    }

    const headY = (h) => h.y + 80 * h.s - h.target.up * 90 * h.s;

    function throwAt(x, y) {
      if (over) return;
      balls.push({ sx: W / 2, sy: H + 20, tx: x, ty: y, p: 0 });
    }

    function impact(b) {
      fx.burst(b.tx, b.ty, ['#fff', '#e3f0ff', '#cfe3ff'], 12, 160);
      for (const h of holes) {
        const tg = h.target;
        if (!tg || tg.phase === 'hit' || tg.up < 0.45) continue;
        const dx = b.tx - h.x, dy = b.ty - headY(h);
        if (Math.hypot(dx, dy) > 30 * h.s + 12) continue;
        tg.phase = 'hit';
        tg.timer = 0;
        if (tg.type === 'elf') {
          score++;
          fx.text(h.x, headY(h) - 50 * h.s, '+1', '#fff', 26);
        } else {
          score = Math.max(0, score - 3);
          shake = 0.3;
          navigator.vibrate?.(120);
          fx.text(h.x, headY(h) - 50 * h.s, 'Nicht Rudi! −3', '#ff6b6b', 24);
        }
        api.setScore(score);
        return;
      }
    }

    return {
      resize(w, h) { W = w; H = h; snow.resize(w, h); layout(); },
      pointer(x, y, type) { if (type === 'down') throwAt(x, y); },
      update(dt) {
        snow.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        if (!over) {
          t += dt;
          time -= dt;
          const sec = Math.max(0, Math.ceil(time));
          if (sec !== lastSec) { lastSec = sec; api.setHud(`⏱ ${sec}s`); }
          if (time <= 0) { over = true; api.end(score); }
          spawn -= dt;
          if (spawn <= 0) { spawnTarget(); spawn = Math.max(0.28, 0.75 - t * 0.016); }
        }
        for (const h of holes) {
          const tg = h.target;
          if (!tg) continue;
          tg.timer += dt;
          if (tg.phase === 'rise') {
            tg.up = Math.min(1, tg.up + dt * 6);
            if (tg.up >= 1) { tg.phase = 'stay'; tg.timer = 0; }
          } else if (tg.phase === 'stay') {
            if (tg.timer > tg.stay || over) tg.phase = 'fall';
          } else if (tg.phase === 'hit') {
            if (tg.timer > 0.45) tg.phase = 'fall';
          } else if (tg.phase === 'fall') {
            tg.up -= dt * 5;
            if (tg.up <= 0) h.target = null;
          }
        }
        for (const b of balls) {
          b.p += dt / 0.28;
          if (b.p >= 1 && !b.done) { b.done = true; impact(b); }
        }
        balls = balls.filter((b) => !b.done);
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#16285a');
        g.addColorStop(0.3, '#4a6fb0');
        g.addColorStop(0.31, '#dfeaf8');
        g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 9; i++) drawTree(ctx, (i + 0.5) * (W / 9) + (hash(i) - 0.5) * 20, H * 0.31, 50 + hash(i + 2) * 30, '#1d5a3c');

        for (const h of holes) {
          const tg = h.target;
          if (tg && tg.up > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, W, h.y + 8 * h.s);
            ctx.clip();
            const hy = headY(h);
            const wobble = tg.phase === 'hit' ? Math.sin(tg.timer * 40) * 4 : 0;
            if (tg.type === 'elf') drawElf(ctx, h.x + wobble, hy, h.s, tg.phase === 'hit', t);
            else drawDeerHead(ctx, h.x + wobble, hy, h.s, t);
            ctx.restore();
          }
          // Schneehügel
          ctx.fillStyle = 'rgba(120,150,200,0.25)';
          ctx.beginPath();
          ctx.ellipse(h.x, h.y + 20 * h.s, 52 * h.s, 14 * h.s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(h.x, h.y + 10 * h.s, 50 * h.s, 22 * h.s, 0, Math.PI, 0);
          ctx.lineTo(h.x + 50 * h.s, h.y + 18 * h.s);
          ctx.lineTo(h.x - 50 * h.s, h.y + 18 * h.s);
          ctx.fill();
          ctx.strokeStyle = '#c9d9f0';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(h.x, h.y + 10 * h.s, 50 * h.s, 22 * h.s, 0, Math.PI, 0);
          ctx.stroke();
        }

        for (const b of balls) {
          const x = b.sx + (b.tx - b.sx) * b.p;
          const y = b.sy + (b.ty - b.sy) * b.p - Math.sin(b.p * Math.PI) * 90;
          const r = 16 - 8 * b.p;
          ctx.fillStyle = '#fff';
          ctx.strokeStyle = '#b9cde8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        snow.draw(ctx);
        fx.draw(ctx);
        ctx.restore();
      },
    };
  },
};
