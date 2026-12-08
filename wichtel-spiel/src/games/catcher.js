import { SnowField, Particles, nightSky, moon, shakeOffset } from './fx.js';
import { drawPresent, drawCoal, drawStar, drawSled } from './draw.js';

const GIFT_COLORS = ['#e63946', '#2a9d8f', '#8e44ad', '#f4a261', '#3a86ff', '#ff006e'];

export default {
  id: 'catcher',
  title: 'Geschenke-Regen',
  emoji: '🎁',
  howto: 'Zieh den Schlitten mit dem Finger hin und her und fang die Geschenke. Kohle kostet ein Leben, Sterne zählen 3 Punkte!',
  story: 'Oh nein! Der Wichtel-Schlitten hat ein Loch, und alle Geschenke fallen vom Himmel. Fang mindestens {target} Punkte auf!',
  target: 15,

  create(api) {
    let W = api.w, H = api.h;
    const snow = new SnowField(70, W, H);
    const fx = new Particles();
    const sled = { x: W / 2, tx: W / 2, squash: 0 };
    let items = [], t = 0, spawn = 0.6, score = 0, lives = 3, over = false, shake = 0;
    const hearts = () => '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
    api.setScore(0);
    api.setHud(hearts());

    function add() {
      const coalChance = 0.16 + Math.min(t * 0.005, 0.22);
      const r = Math.random();
      const type = r < coalChance ? 'coal' : r > 0.95 ? 'star' : 'gift';
      items.push({
        type,
        x: 30 + Math.random() * (W - 60),
        y: -40,
        vy: (150 + t * 5) * (0.85 + Math.random() * 0.4),
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 4,
        color: GIFT_COLORS[Math.floor(Math.random() * GIFT_COLORS.length)],
      });
    }

    return {
      resize(w, h) { W = w; H = h; snow.resize(w, h); },
      pointer(x) { sled.tx = Math.max(55, Math.min(W - 55, x)); },
      update(dt) {
        snow.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        sled.squash = Math.max(0, sled.squash - dt * 4);
        sled.x += (sled.tx - sled.x) * Math.min(1, dt * 15);
        for (const it of items) { it.y += it.vy * dt; it.rot += it.vr * dt; }
        if (!over) {
          t += dt;
          spawn -= dt;
          if (spawn <= 0) { add(); spawn = Math.max(0.32, 0.85 - t * 0.01); }
          const sy = H - 90;
          for (const it of items) {
            if (it.dead || it.y < sy - 10 || it.y > sy + 30 || Math.abs(it.x - sled.x) > 60) continue;
            it.dead = true;
            if (it.type === 'coal') {
              lives--;
              shake = 0.35;
              fx.burst(it.x, it.y, ['#333', '#555', '#222'], 18);
              fx.text(it.x, it.y - 30, 'Kohle!', '#bbb');
              api.setHud(hearts());
              navigator.vibrate?.(120);
              if (lives <= 0) { over = true; api.end(score); }
            } else {
              const pts = it.type === 'star' ? 3 : 1;
              score += pts;
              sled.squash = 1;
              fx.burst(it.x, it.y, it.type === 'star' ? ['#ffd84d', '#fff3b0'] : [it.color, '#ffd84d', '#fff'], 16);
              fx.text(it.x, it.y - 30, '+' + pts, it.type === 'star' ? '#ffd84d' : '#fff');
              api.setScore(score);
            }
          }
        }
        items = items.filter((i) => !i.dead && i.y < H + 50);
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        nightSky(ctx, W, H);
        moon(ctx, W * 0.8, H * 0.14, 26);
        ctx.fillStyle = '#e8f1ff';
        ctx.beginPath();
        ctx.moveTo(0, H - 40);
        ctx.quadraticCurveTo(W * 0.5, H - 65, W, H - 40);
        ctx.lineTo(W, H); ctx.lineTo(0, H);
        ctx.fill();
        snow.draw(ctx);
        for (const it of items) {
          if (it.type === 'coal') drawCoal(ctx, it.x, it.y, 28, it.rot);
          else if (it.type === 'star') drawStar(ctx, it.x, it.y, 18, it.rot);
          else drawPresent(ctx, it.x, it.y, 34, it.color, '#ffd84d', it.rot);
        }
        drawSled(ctx, sled.x, H - 90, 110, sled.squash);
        fx.draw(ctx);
        ctx.restore();
      },
    };
  },
};
