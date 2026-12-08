import { SnowField, Particles, nightSky, moon, shakeOffset, hash } from './fx.js';
import { drawReindeer, drawSnowman, drawTree } from './draw.js';

const GRAVITY = 2400;

export default {
  id: 'runner',
  title: 'Rentier-Sprung',
  emoji: '🦌',
  howto: 'Tippe, um zu springen – in der Luft nochmal tippen für einen Doppelsprung. Weiche Schneemännern und Eisblöcken aus!',
  story: 'Rudi das Rentier muss rechtzeitig zur Wichtel-Werkstatt. Hilf ihm, über {target} Hindernisse zu springen!',
  target: 12,

  create(api) {
    let W = api.w, H = api.h, ground = H * 0.78;
    const snow = new SnowField(50, W, H, 1.4);
    const fx = new Particles();
    const deer = { x: W * 0.22, y: 0, vy: 0, jumps: 0, rot: 0 }; // y = Höhe über Boden
    let obs = [], t = 0, speed = 320, next = 1.3, score = 0, over = false, dist = 0, shake = 0;
    api.setScore(0);
    api.setHud('');

    function jump() {
      if (over || deer.jumps >= 2) return;
      deer.vy = deer.jumps === 0 ? 840 : 740;
      deer.jumps++;
      fx.burst(deer.x, ground - deer.y, ['#fff', '#dfefff'], 8, 120);
    }

    function spawn() {
      const big = Math.random() < Math.min(0.15 + t * 0.012, 0.5);
      if (Math.random() < 0.6) {
        const s = big ? 0.85 : 0.65;
        obs.push({ type: 'snowman', x: W + 60, s, hw: 15 * s, h: 78 * s });
      } else {
        const w = big ? 58 : 40;
        obs.push({ type: 'ice', x: W + 60, w, hw: w / 2 - 3, h: big ? 52 : 36 });
      }
    }

    function layer(ctx, offset, spacing, fn) {
      const first = Math.floor(offset / spacing) - 1;
      for (let i = first; (i * spacing - offset) < W + spacing; i++) fn(i * spacing - offset, i);
    }

    return {
      resize(w, h) { W = w; H = h; ground = h * 0.78; deer.x = w * 0.22; snow.resize(w, h); },
      pointer(x, y, type) { if (type === 'down') jump(); },
      update(dt) {
        snow.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        if (over) {
          deer.vy -= GRAVITY * dt;
          deer.y += deer.vy * dt;
          deer.rot += dt * 9;
          return;
        }
        t += dt;
        speed = 320 + t * 9;
        dist += speed * dt;

        deer.vy -= GRAVITY * dt;
        deer.y += deer.vy * dt;
        if (deer.y <= 0) {
          if (deer.jumps > 0) fx.burst(deer.x, ground, ['#fff', '#e6f0ff'], 6, 90);
          deer.y = 0; deer.vy = 0; deer.jumps = 0;
        }
        deer.rot = deer.y > 0 ? -Math.max(-0.35, Math.min(0.35, deer.vy / 2400)) : 0;

        next -= dt;
        if (next <= 0) {
          spawn();
          next = (0.8 + Math.random() * 0.9) * Math.max(0.55, 1 - t * 0.012);
        }

        const feet = ground - deer.y;
        const box = { l: deer.x - 22, r: deer.x + 36, t: feet - 42, b: feet - 3 };
        for (const o of obs) {
          o.x -= speed * dt;
          if (!o.passed && o.x + o.hw < deer.x - 22) {
            o.passed = true;
            score++;
            api.setScore(score);
            fx.text(deer.x + 10, feet - 75, '+1', '#ffd84d', 22);
          }
          const ob = { l: o.x - o.hw, r: o.x + o.hw, t: ground - o.h };
          if (!over && box.r > ob.l && box.l < ob.r && box.b > ob.t) {
            over = true;
            deer.vy = 650;
            shake = 0.4;
            fx.burst(o.x, ground - o.h / 2, ['#fff', '#cfe3ff', '#9fc4ff'], 24, 260);
            fx.text(deer.x, feet - 80, 'Autsch!', '#ff6b6b', 30);
            navigator.vibrate?.(150);
            api.end(score);
          }
        }
        obs = obs.filter((o) => o.x > -100);
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        nightSky(ctx, W, H, '#0a1633', '#3b5f99');
        moon(ctx, W * 0.82, H * 0.16, 24);
        // Berge (langsam)
        layer(ctx, dist * 0.08, 220, (x, i) => {
          const h = 90 + hash(i) * 80;
          ctx.fillStyle = '#2a4673';
          ctx.beginPath();
          ctx.moveTo(x - 150, ground); ctx.lineTo(x, ground - h - 60); ctx.lineTo(x + 150, ground);
          ctx.fill();
          ctx.fillStyle = '#dce8ff';
          ctx.beginPath();
          ctx.moveTo(x, ground - h - 60); ctx.lineTo(x + 32, ground - h - 25); ctx.lineTo(x - 32, ground - h - 25);
          ctx.fill();
        });
        // Bäume (mittel)
        layer(ctx, dist * 0.4, 130, (x, i) => {
          if (hash(i + 7) < 0.3) return;
          drawTree(ctx, x, ground + 4, 60 + hash(i + 3) * 50, '#174d34');
        });
        // Boden
        ctx.fillStyle = '#eef5ff';
        ctx.fillRect(0, ground, W, H - ground);
        ctx.fillStyle = '#cfdff5';
        layer(ctx, dist, 60, (x) => ctx.fillRect(x, ground + 18, 26, 3));
        // Hindernisse
        for (const o of obs) {
          if (o.type === 'snowman') drawSnowman(ctx, o.x, ground, o.s);
          else {
            ctx.fillStyle = 'rgba(170,220,255,0.9)';
            ctx.strokeStyle = '#7fb8e6';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(o.x - o.w / 2, ground - o.h, o.w, o.h, 6) : ctx.rect(o.x - o.w / 2, ground - o.h, o.w, o.h);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.fillRect(o.x - o.w / 2 + 6, ground - o.h + 6, 6, o.h - 16);
          }
        }
        drawReindeer(ctx, deer.x, ground - deer.y - 22, 1, t, deer.rot, deer.y === 0 && !over);
        snow.draw(ctx);
        fx.draw(ctx);
        ctx.restore();
      },
    };
  },
};
