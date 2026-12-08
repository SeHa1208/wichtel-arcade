import { SnowField, Particles, shakeOffset } from './fx.js';
import { snowyBlock, drawTree, drawStar } from './draw.js';

const BH = 34; // Blockhöhe
const COLORS = ['#e63946', '#2a9d8f', '#8e44ad', '#f4a261', '#3a86ff', '#ff006e', '#1f9d55'];

export default {
  id: 'stacker',
  title: 'Geschenke-Turm',
  emoji: '🗼',
  howto: 'Das Geschenk schwebt hin und her – tippe, um es fallen zu lassen. Was übersteht, fällt ab. Staple so hoch du kannst!',
  story: 'Die Wichtel brauchen einen riesigen Geschenke-Turm unter dem Baum. Staple mindestens {target} Geschenke!',
  target: 10,

  create(api) {
    let W = api.w, H = api.h, ground = H - 60;
    const snow = new SnowField(40, W, H, 0.7);
    const fx = new Particles();
    const baseW = Math.min(W * 0.55, 240);
    const stack = [{ x: W / 2, w: baseW, c: COLORS[0], pop: 0 }];
    let cur = null, dir = 1, speed = 170, cam = 0, camT = 0, debris = [], score = 0, over = false, t = 0, shake = 0, combo = 0;
    api.setScore(0);
    api.setHud('');

    const screenY = (level) => ground - (level + 1) * BH + cam;

    function newBlock() {
      const top = stack[stack.length - 1];
      dir = Math.random() < 0.5 ? 1 : -1;
      speed = 170 + stack.length * 11;
      cur = { x: dir > 0 ? top.w / 2 - 10 : W - top.w / 2 + 10, w: top.w, c: COLORS[stack.length % COLORS.length] };
    }
    newBlock();

    function drop() {
      if (over || !cur) return;
      const level = stack.length;
      const top = stack[level - 1];
      const diff = cur.x - top.x;
      const ad = Math.abs(diff);
      if (ad >= cur.w) {
        debris.push({ x: cur.x, y: level * BH, w: cur.w, vy: 0, vx: dir * 60, rot: 0, vr: dir * 2, c: cur.c });
        cur = null;
        over = true;
        shake = 0.35;
        navigator.vibrate?.(150);
        api.end(score);
        return;
      }
      if (ad < 6) {
        cur.x = top.x;
        combo++;
        if (combo >= 3) cur.w = Math.min(baseW, cur.w + 8);
        fx.text(cur.x, screenY(level) - 10, combo >= 3 ? 'Perfekt! ×' + combo : 'Perfekt!', '#ffd84d', 24);
        fx.burst(cur.x, screenY(level) + BH / 2, ['#ffd84d', '#fff'], 18, 200);
      } else {
        combo = 0;
        const newW = cur.w - ad;
        const newX = top.x + diff / 2;
        const sign = Math.sign(diff);
        debris.push({
          x: newX + sign * (newW / 2 + ad / 2), y: level * BH, w: ad,
          vy: 0, vx: sign * 90, rot: 0, vr: sign * 3, c: cur.c,
        });
        cur.x = newX;
        cur.w = newW;
      }
      stack.push({ x: cur.x, w: cur.w, c: cur.c, pop: 1 });
      score = stack.length - 1;
      api.setScore(score);
      camT = Math.max(0, stack.length * BH - H * 0.5);
      newBlock();
    }

    return {
      resize(w, h) { W = w; H = h; ground = h - 60; snow.resize(w, h); },
      pointer(x, y, type) { if (type === 'down') drop(); },
      update(dt) {
        t += dt;
        snow.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        cam += (camT - cam) * Math.min(1, dt * 5);
        for (const b of stack) b.pop = Math.max(0, b.pop - dt * 5);
        for (const d of debris) {
          d.vy -= 1500 * dt;
          d.y += d.vy * dt;
          d.x += d.vx * dt;
          d.rot += d.vr * dt;
        }
        debris = debris.filter((d) => d.y > -H - cam);
        if (cur && !over) {
          cur.x += dir * speed * dt;
          if (cur.x + cur.w / 2 > W + 20) { cur.x = W + 20 - cur.w / 2; dir = -1; }
          if (cur.x - cur.w / 2 < -20) { cur.x = -20 + cur.w / 2; dir = 1; }
        }
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        // Himmel wird mit der Höhe dunkler und sternenreicher
        const k = Math.min(1, cam / 1500);
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `rgb(${Math.round(30 - 20 * k)},${Math.round(60 - 40 * k)},${Math.round(110 - 60 * k)})`);
        g.addColorStop(1, '#3d6aa8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) {
          const sx = (Math.sin(i * 91.7) * 0.5 + 0.5) * W;
          const sy = ((Math.cos(i * 37.3) * 0.5 + 0.5) * H * 2 + cam * 0.3) % (H * 1.2) - H * 0.1;
          ctx.globalAlpha = 0.3 + 0.7 * k * (0.5 + 0.5 * Math.sin(t * 2 + i));
          ctx.fillStyle = '#fff';
          ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1;
        // Boden + Weihnachtsbaum
        const gy = ground + cam;
        if (gy < H + 200) {
          drawTree(ctx, W * 0.13, gy, 150, '#1b5e3a');
          drawStar(ctx, W * 0.13, gy - 165, 12, 0);
          ctx.fillStyle = '#eef5ff';
          ctx.fillRect(0, gy, W, H);
        }
        // Turm
        stack.forEach((b, i) => {
          const y = screenY(i);
          if (y > H + BH || y < -BH) return;
          const s = 1 + b.pop * 0.12;
          ctx.save();
          ctx.translate(b.x, y + BH / 2);
          ctx.scale(s, 1 / s);
          snowyBlock(ctx, -b.w / 2, -BH / 2, b.w, BH, b.c);
          ctx.restore();
        });
        // Schwebender Block + Fallhilfe
        if (cur) {
          const y = screenY(stack.length);
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(cur.x - cur.w / 2, y + BH, cur.w, 400);
          snowyBlock(ctx, cur.x - cur.w / 2, y, cur.w, BH, cur.c);
        }
        for (const d of debris) {
          ctx.save();
          ctx.translate(d.x, ground - d.y - BH / 2 + cam);
          ctx.rotate(d.rot);
          snowyBlock(ctx, -d.w / 2, -BH / 2, d.w, BH, d.c);
          ctx.restore();
        }
        snow.draw(ctx);
        fx.draw(ctx);
        ctx.restore();
      },
    };
  },
};
