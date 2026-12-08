import { MoteField, StarSky, Particles, magicSky, moon, shakeOffset, castleSilhouette, glow, flash, vignette, rand, makeLayer, compact } from './fx.js';
import { drawStar, drawCrystal, drawPoison, drawCauldron } from './draw.js';
import { face, faceDeck } from './faces.js';

const STAR_COLORS = [[255, 216, 77], [255, 160, 220], [140, 220, 255]];

export default {
  id: 'catcher',
  title: 'Sternenkessel',
  emoji: '✨',
  howto: 'Zieh den Kessel mit dem Finger hin und her und fang Sternschnuppen (+1) und fliegende Köpfe (+3). Gifttränke kosten ein Leben! Jede 5er-Serie gibt Bonuspunkte.',
  story: 'Für den Entsiegelungstrank brauchst du Sternenstaub. Fang mindestens {target} Punkte in deinem Kessel!',
  target: 15,

  create(api) {
    let W = api.w, H = api.h;
    const motes = new MoteField(30, W, H);
    const sky = new StarSky(70, W, H);
    const fx = new Particles();
    const pot = { x: W / 2, tx: W / 2, squash: 0, liquid: [120, 220, 255], target: [120, 220, 255] };
    let items = [], t = 0, spawn = 0.6, score = 0, lives = 3, over = false, shake = 0, red = 0, combo = 0;
    const hearts = () => '💜'.repeat(lives) + '🖤'.repeat(3 - lives);
    // statischer Hintergrund (Himmel, Schloss, Boden) – einmal vorgezeichnet
    let bg;
    const buildBg = () => {
      bg = makeLayer(W, H, (c, w, h) => {
        magicSky(c, w, h);
        castleSilhouette(c, w, h - 30, '#1a0d38');
        c.fillStyle = '#0d0620';
        c.fillRect(0, h - 34, w, 40);
      });
    };
    buildBg();
    api.setScore(0);
    api.setHud(hearts());

    const nextFace = faceDeck();
    function add() {
      const badChance = 0.16 + Math.min(t * 0.005, 0.22);
      const r = Math.random();
      const type = r < badChance ? 'poison' : r > 0.92 ? 'crystal' : 'star';
      const ci = Math.floor(Math.random() * STAR_COLORS.length);
      items.push({
        type, ci, face: type === 'crystal' ? nextFace() : -1,
        x: rand(30, W - 30), y: -40,
        vx: type === 'star' ? rand(-30, 30) : 0,
        vy: (150 + t * 5) * rand(0.85, 1.25),
        rot: Math.random() * 6, vr: rand(-2, 2),
      });
    }

    return {
      resize(w, h) { W = w; H = h; motes.resize(w, h); sky.resize(w, h); buildBg(); },
      pointer(x) { pot.tx = Math.max(55, Math.min(W - 55, x)); },
      update(dt) {
        t += dt;
        motes.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        red = Math.max(0, red - dt * 2);
        pot.squash = Math.max(0, pot.squash - dt * 4);
        const prev = pot.x;
        pot.x += (pot.tx - pot.x) * Math.min(1, dt * 15);
        for (let k = 0; k < 3; k++) pot.liquid[k] += (pot.target[k] - pot.liquid[k]) * Math.min(1, dt * 4);
        // Dampf
        if (Math.random() < dt * 12) fx.trail(pot.x + rand(-30, 30), H - 95, 'rgba(255,255,255,0.5)', { vy: -40, life: 0.8, size: 4, gravity: -30 });
        for (const it of items) {
          it.x += it.vx * dt;
          it.y += it.vy * dt;
          it.rot += it.vr * dt;
          if (it.type === 'star' && Math.random() < 0.7) {
            const [r, g, b] = STAR_COLORS[it.ci];
            fx.trail(it.x, it.y, `rgb(${r},${g},${b})`, { life: 0.35, size: 2 });
          }
        }
        if (!over) {
          spawn -= dt;
          if (spawn <= 0) { add(); spawn = Math.max(0.32, 0.85 - t * 0.01); }
          const sy = H - 95;
          for (const it of items) {
            if (it.dead || it.y < sy - 14 || it.y > sy + 26 || Math.abs(it.x - pot.x) > 58) continue;
            it.dead = true;
            if (it.type === 'poison') {
              lives--;
              combo = 0;
              shake = 0.35;
              red = 0.5;
              pot.target = [80, 200, 90];
              fx.burst(it.x, it.y, ['#3ddc84', '#1b5e3a', '#b6ffcf'], 22, 260);
              fx.ring(it.x, it.y, '#3ddc84', 80);
              fx.text(it.x, it.y - 40, 'Gift!', '#7dffb0', 30);
              api.setHud(hearts());
              api.hitStop(0.12);
              navigator.vibrate?.(120);
              if (lives <= 0) { over = true; api.end(score); }
            } else {
              combo++;
              let pts = it.type === 'crystal' ? 3 : 1;
              const col = it.type === 'crystal' ? [199, 125, 255] : STAR_COLORS[it.ci];
              pot.target = [...col];
              pot.squash = 1;
              const css = `rgb(${col.join(',')})`;
              fx.burst(it.x, it.y, [css, '#ffffff'], it.type === 'crystal' ? 26 : 14, 200);
              fx.ring(it.x, sy, css, 55);
              if (combo % 5 === 0) {
                pts += 2;
                fx.text(pot.x, sy - 80, `Serie ×${combo}! +2`, '#ffd84d', 28);
                fx.ring(pot.x, sy, '#ffd84d', 120, 0.6, 6);
                api.hitStop(0.06);
              }
              score += pts;
              fx.text(it.x, it.y - 30, '+' + pts, css);
              api.setScore(score);
            }
          }
          // verpasste Sterne brechen die Serie
          for (const it of items) {
            if (!it.dead && !it.missed && it.type !== 'poison' && it.y > sy + 30) { it.missed = true; combo = 0; }
          }
        }
        compact(items, (i) => !i.dead && i.y < H + 50);
        pot.lean = (pot.x - prev) / Math.max(dt, 0.001);
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        ctx.drawImage(bg, 0, 0, W, H);
        sky.draw(ctx, t);
        moon(ctx, W * 0.8, H * 0.13, 24);
        motes.draw(ctx);
        for (const it of items) {
          if (it.type === 'poison') drawPoison(ctx, it.x, it.y, 22, it.rot * 0.4);
          else if (it.type === 'crystal') {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            glow(ctx, it.x, it.y, 60, [199, 125, 255], 0.65);
            ctx.restore();
            const img = face(it.face);
            if (img) {
              ctx.save();
              ctx.translate(it.x, it.y);
              ctx.rotate(Math.sin(it.rot * 1.5) * 0.35);
              ctx.drawImage(img, -30, -30, 60, 60);
              ctx.strokeStyle = '#c77dff';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(0, 0, 30, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            } else drawCrystal(ctx, it.x, it.y, 18, Math.sin(it.rot) * 0.3);
          } else {
            const c = STAR_COLORS[it.ci];
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            glow(ctx, it.x, it.y, 30, c, 0.7);
            ctx.restore();
            drawStar(ctx, it.x, it.y, 13, it.rot, `rgb(${c.join(',')})`);
          }
        }
        const tilt = Math.max(-0.15, Math.min(0.15, (pot.lean || 0) / 4000));
        ctx.save();
        ctx.translate(pot.x, H - 95);
        ctx.rotate(tilt);
        drawCauldron(ctx, 0, 0, 110, pot.liquid.map(Math.round), t, pot.squash);
        ctx.restore();
        fx.draw(ctx);
        vignette(ctx, W, H, 0.5);
        flash(ctx, W, H, '#3ddc84', red * 0.35);
        ctx.restore();
      },
    };
  },
};
