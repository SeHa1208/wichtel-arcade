import { MoteField, Particles, shakeOffset, vignette, hash, glow, makeLayer, compact } from './fx.js';
import { drawBook, drawCandle, drawStar } from './draw.js';

const BH = 30; // Buchhöhe
const COLORS = ['#7b2d26', '#1f4e79', '#2d6a4f', '#5a2a82', '#8a5a1e', '#9d2b52', '#24505c'];

export default {
  id: 'stacker',
  title: 'Bücherturm',
  emoji: '📚',
  howto: 'Das Zauberbuch schwebt hin und her – tippe, um es fallen zu lassen. Was übersteht, fällt ab. Drei perfekte Würfe in Folge lassen das Buch wieder wachsen!',
  story: 'Das Codewort steht in einem Buch ganz oben im Regal. Baue einen Turm aus mindestens {target} Zauberbüchern!',
  target: 14,

  create(api) {
    let W = api.w, H = api.h, ground = H - 60;
    const motes = new MoteField(25, W, H, ['#ffd27a', '#ffe9a8']);
    const fx = new Particles();
    const baseW = Math.min(W * 0.55, 230);
    const stack = [{ x: W / 2, w: baseW, c: COLORS[0], pop: 0 }];
    let cur = null, dir = 1, speed = 170, cam = 0, camT = 0, debris = [], score = 0, over = false, t = 0, shake = 0, combo = 0;
    const candles = Array.from({ length: 10 }, (_, i) => ({ x: hash(i) * W, y: hash(i + 20) * 1600, h: 30 + hash(i + 40) * 30, seed: i * 1.7 }));
    // Bücherregal-Kachel (4 Regalbretter) einmal vorzeichnen, danach nur noch kopieren
    const TILE = 480;
    let shelves;
    const buildShelves = () => {
      shelves = makeLayer(W, TILE, (c, w) => {
        for (let row = 0; row < 4; row++) {
          const y = row * 120;
          c.fillStyle = 'rgba(20,10,8,0.55)';
          c.fillRect(0, y + 100, w, 10);
          for (let x = 0, i = 0; x < w; i++) {
            const bw = 10 + hash(i + row * 31) * 14;
            const bh = 55 + hash(i * 3 + 1 + row * 7) * 40;
            c.fillStyle = `rgba(${60 + hash(i) * 80},${30 + hash(i + 2) * 40},${40 + hash(i + 5) * 60},0.18)`;
            c.fillRect(x, y + 100 - bh, bw - 2, bh);
            x += bw;
          }
        }
      });
    };
    buildShelves();
    api.setScore(0);
    api.setHud('');

    const screenY = (level) => ground - (level + 1) * BH + cam;

    function newBlock() {
      const top = stack[stack.length - 1];
      dir = Math.random() < 0.5 ? 1 : -1;
      speed = 170 + stack.length * 11;
      cur = { x: dir > 0 ? top.w / 2 - 10 : W - top.w / 2 + 10, w: top.w, c: COLORS[stack.length % COLORS.length], born: t };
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
      const yMid = screenY(level) + BH / 2;
      if (ad < 6) {
        cur.x = top.x;
        combo++;
        if (combo >= 3) cur.w = Math.min(baseW, cur.w + 10);
        fx.text(cur.x, yMid - 34, combo >= 3 ? `Perfekt! ×${combo}` : 'Perfekt!', '#ffd84d', 26);
        fx.burst(cur.x, yMid, ['#ffd84d', '#fff', '#ffb3f0'], 22, 240);
        fx.ring(cur.x, yMid, '#ffe9a8', cur.w * 0.7, 0.5, 5);
        api.hitStop(0.07);
        navigator.vibrate?.(30);
      } else {
        combo = 0;
        const newW = cur.w - ad;
        const newX = top.x + diff / 2;
        const sign = Math.sign(diff);
        debris.push({
          x: newX + sign * (newW / 2 + ad / 2), y: level * BH, w: ad,
          vy: 120, vx: sign * 110, rot: 0, vr: sign * 4, c: cur.c,
        });
        fx.burst(newX + sign * newW / 2, yMid, ['#f3e6c4', '#c9b48a'], 8, 120, { glow: false, gravity: 400 });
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
      resize(w, h) { W = w; H = h; ground = h - 60; motes.resize(w, h); buildShelves(); },
      pointer(x, y, type) { if (type === 'down') drop(); },
      update(dt) {
        t += dt;
        motes.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        cam += (camT - cam) * Math.min(1, dt * 5);
        for (const b of stack) b.pop = Math.max(0, b.pop - dt * 4);
        for (const d of debris) {
          d.vy -= 1500 * dt;
          d.y += d.vy * dt;
          d.x += d.vx * dt;
          d.rot += d.vr * dt;
        }
        compact(debris, (d) => d.y > -H - cam);
        if (cur && !over) {
          cur.x += dir * speed * dt;
          if (cur.x + cur.w / 2 > W + 20) { cur.x = W + 20 - cur.w / 2; dir = -1; }
          if (cur.x - cur.w / 2 < -20) { cur.x = -20 + cur.w / 2; dir = 1; }
          if (Math.random() < dt * 20) fx.trail(cur.x + (Math.random() - 0.5) * cur.w, screenY(stack.length) + BH, '#ffe9a8', { vy: 30, life: 0.4, size: 1.8, gravity: 40 });
        }
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        // Bibliothek: warmer Hintergrund, der nach oben in Nacht übergeht
        const k = Math.min(1, cam / 1400);
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `rgb(${Math.round(40 - 25 * k)},${Math.round(22 - 12 * k)},${Math.round(40 + 10 * k)})`);
        g.addColorStop(1, '#3a2418');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Regale im Hintergrund (Parallaxe, vorgezeichnete Kachel)
        const off = Math.round((cam * 0.4) % TILE);
        for (let y = -TILE + off; y < H; y += TILE) ctx.drawImage(shelves, 0, y, W, TILE);
        // schwebende Kerzen
        for (const c of candles) {
          const cy = ((c.y + cam * 0.6) % 1600) - 200 + Math.sin(t + c.seed) * 6;
          if (cy > -60 && cy < H + 40) drawCandle(ctx, c.x, cy, c.h, t, c.seed);
        }
        motes.draw(ctx);
        // Boden
        const gy = ground + cam;
        if (gy < H + 50) {
          ctx.fillStyle = '#2a1810';
          ctx.fillRect(0, gy, W, H);
          ctx.fillStyle = '#4a2c1a';
          ctx.fillRect(0, gy, W, 6);
        }
        // Turm
        stack.forEach((b, i) => {
          const y = screenY(i);
          if (y > H + BH || y < -BH) return;
          const s = 1 + b.pop * 0.15;
          ctx.save();
          ctx.translate(b.x, y + BH / 2);
          ctx.scale(s, 1 / s);
          drawBook(ctx, -b.w / 2, -BH / 2, b.w, BH, b.c);
          ctx.restore();
          if (b.pop > 0) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            glow(ctx, b.x, y + BH / 2, b.w * 0.7, [255, 220, 140], b.pop * 0.5);
            ctx.restore();
          }
        });
        // Schwebendes Buch mit Fallhilfe und magischem Schimmer
        if (cur) {
          const y = screenY(stack.length) + Math.sin((t - cur.born) * 6) * 2;
          const lg = ctx.createLinearGradient(0, y + BH, 0, y + BH + 300);
          lg.addColorStop(0, 'rgba(255,230,160,0.18)');
          lg.addColorStop(1, 'rgba(255,230,160,0)');
          ctx.fillStyle = lg;
          ctx.fillRect(cur.x - cur.w / 2, y + BH, cur.w, 300);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          glow(ctx, cur.x, y + BH / 2, cur.w * 0.65, [200, 160, 255], 0.35);
          ctx.restore();
          drawBook(ctx, cur.x - cur.w / 2, y, cur.w, BH, cur.c);
          drawStar(ctx, cur.x, y - 12, 6, t * 2, '#ffe9a8');
        }
        for (const d of debris) {
          ctx.save();
          ctx.translate(d.x, ground - d.y - BH / 2 + cam);
          ctx.rotate(d.rot);
          drawBook(ctx, -d.w / 2, -BH / 2, d.w, BH, d.c);
          ctx.restore();
        }
        fx.draw(ctx);
        vignette(ctx, W, H, 0.55, '15,5,0');
        ctx.restore();
      },
    };
  },
};
