import { MoteField, StarSky, Particles, magicSky, moon, shakeOffset, glow, flash, vignette, hash, rand, castleSilhouette, TAU, makeLayer, compact } from './fx.js';

// Kachelbreiten für die mitlaufenden Kulissen (nahtlos wiederholbar)
const CASTLE_SEG = 70, CASTLE_N = 12, CASTLE_W = CASTLE_SEG * CASTLE_N, CASTLE_H = 320, CASTLE_BASE = 230;
const PINE_SEG = 46, PINE_N = 12, PINE_W = PINE_SEG * PINE_N, PINE_H = 150;
import { drawBroomRider, drawBat, drawPine } from './draw.js';
import { face, faceDeck } from './faces.js';
// Im Story-Modus fliegt immer dieselbe Person (face19 = Index 18), im Arcade zufällig.
const STORY_FACE = 18;

export default {
  id: 'broom',
  title: 'Besenflug',
  emoji: '🧹',
  howto: 'Finger halten = steigen, loslassen = sinken. Flieg durch die goldenen Ringe (mittig = Perfekt +2) und weiche Fledermäusen und den Baumwipfeln aus.',
  story: 'Der nächste Teil des Siegels schwebt hoch über dem Schloss. Flieg mit dem Besen durch die Ringe und sammle mindestens {target} Punkte!',
  target: 22,

  create(api) {
    let W = api.w, H = api.h;
    const motes = new MoteField(25, W, H);
    const sky = new StarSky(80, W, H, 0.8);
    const fx = new Particles();
    const p = { x: W * 0.28, y: H * 0.45, vy: 0, inv: 0, face: api.story ? STORY_FACE : faceDeck()() };
    let hold = false, rings = [], bats = [], t = 0, dist = 0, speed = 230, score = 0, lives = 3, over = false;
    let nextRing = 0.8, nextBat = 3, shake = 0, red = 0, combo = 0;
    const floor = () => H - 70;
    const hearts = () => '💜'.repeat(lives) + '🖤'.repeat(3 - lives);

    // Vorgezeichnete Ebenen: Himmel+Mond (fest), Schloss- und Baumreihe (Kacheln)
    let bg, castle, pines;
    const buildLayers = () => {
      bg = makeLayer(W, H, (c, w, h) => {
        magicSky(c, w, h, '#0a0620', '#2e1a5e');
        moon(c, w * 0.75, h * 0.18, 40);
      });
      castle = makeLayer(CASTLE_W, CASTLE_H, (c) => castleSilhouette(c, CASTLE_W, CASTLE_BASE, '#1b1040', 0));
      pines = makeLayer(PINE_W, PINE_H, (c) => {
        // Bäume über die Kachelränder hinaus wiederholen -> keine sichtbare Naht
        for (let i = -1; i <= PINE_N; i++) {
          const k = (i + PINE_N) % PINE_N;
          drawPine(c, i * PINE_SEG, PINE_H, 90 + hash(k) * 40, '#0a0618');
        }
      });
    };
    buildLayers();
    const tiled = (ctx, img, tileW, tileH, offset, y) => {
      let x = -(((offset % tileW) + tileW) % tileW);
      for (; x < W; x += tileW) ctx.drawImage(img, Math.round(x), y, tileW, tileH);
    };
    api.setScore(0);
    api.setHud(hearts());

    function hurt(x, y) {
      if (p.inv > 0 || over) return;
      lives--;
      combo = 0;
      p.inv = 1.4;
      shake = 0.4;
      red = 0.6;
      fx.burst(x, y, ['#ff5a6e', '#ffd0d8', '#5a2a82'], 22, 260);
      fx.text(p.x, p.y - 50, 'Autsch!', '#ff8a99', 28);
      api.setHud(hearts());
      api.hitStop(0.12);
      navigator.vibrate?.(140);
      if (lives <= 0) { over = true; api.end(score); }
    }

    function drawRingHalf(ctx, r, front) {
      const pulse = r.hit ? 1 + (1 - r.hitT) * 0.6 : 1;
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.scale(pulse, pulse);
      ctx.globalCompositeOperation = 'lighter';
      const col = r.hit ? '255,240,150' : r.missed ? '120,100,160' : '255,200,80';
      ctx.strokeStyle = `rgba(${col},${r.hit ? r.hitT : 0.95})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      // vordere Hälfte = rechte Seite der Ellipse
      if (front) ctx.ellipse(0, 0, 13, r.ry, 0, -Math.PI / 2, Math.PI / 2);
      else ctx.ellipse(0, 0, 13, r.ry, 0, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(255,255,255,${r.hit ? r.hitT * 0.8 : 0.6})`;
      ctx.stroke();
      ctx.restore();
    }

    return {
      debug: () => ({ face: p.face, y: p.y, vy: p.vy, x: p.x, rings: rings.filter((r) => !r.passed).map((r) => ({ x: r.x, y: r.y })), bats: bats.map((b) => ({ x: b.x, y: b.y })) }),
      resize(w, h) { W = w; H = h; p.x = w * 0.28; motes.resize(w, h); sky.resize(w, h); buildLayers(); },
      pointer(x, y, type) {
        if (type === 'down') hold = true;
        if (type === 'up') hold = false;
      },
      update(dt) {
        t += dt;
        motes.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        red = Math.max(0, red - dt * 2);
        p.inv = Math.max(0, p.inv - dt);
        if (over) {
          p.vy += 900 * dt;
          p.y += p.vy * dt;
          return;
        }
        speed = 230 + t * 6;
        dist += speed * dt;
        // Flugphysik
        p.vy += (hold ? -1500 : 1000) * dt;
        p.vy = Math.max(-380, Math.min(420, p.vy));
        p.y += p.vy * dt;
        if (p.y < 40) { p.y = 40; p.vy = 0; }
        if (p.y > floor() - 10) { p.y = floor() - 10; p.vy = -420; hurt(p.x, p.y + 20); }
        // Funkenspur
        fx.trail(p.x - 55, p.y + 14, hold ? '#ffd27a' : '#c9a7ff', { vx: -speed * 0.6, life: 0.5, size: 2.4, gravity: 0 });

        // Ringe
        nextRing -= dt;
        if (nextRing <= 0) {
          const last = rings[rings.length - 1];
          let y = rand(H * 0.18, H * 0.68);
          if (last && Math.abs(y - last.y) > H * 0.35) y = last.y + Math.sign(y - last.y) * H * 0.35;
          rings.push({ x: W + 40, y, ry: Math.max(34, 46 - t * 0.25), passed: false, hit: false, hitT: 1, missed: false });
          nextRing = rand(1.0, 1.6) * Math.max(0.65, 1 - t * 0.008);
        }
        for (const r of rings) {
          r.x -= speed * dt;
          if (r.hit) r.hitT = Math.max(0, r.hitT - dt * 2.5);
          if (!r.passed && r.x < p.x) {
            r.passed = true;
            const off = Math.abs(p.y - r.y);
            if (off < r.ry - 6) {
              r.hit = true;
              combo++;
              const perfect = off < 12;
              const pts = perfect ? 2 : 1;
              score += pts;
              api.setScore(score);
              fx.burst(r.x, r.y, ['#ffd27a', '#ffffff', '#ffb3f0'], perfect ? 26 : 14, 240);
              fx.ring(r.x, r.y, '#ffe9a8', perfect ? 90 : 60, 0.5, perfect ? 6 : 4);
              fx.text(r.x + 10, r.y - r.ry - 20, perfect ? (combo >= 3 ? `Perfekt! ×${combo}` : 'Perfekt! +2') : '+1', perfect ? '#ffd84d' : '#fff', perfect ? 26 : 22);
              if (perfect) api.hitStop(0.05);
            } else {
              r.missed = true;
              combo = 0;
            }
          }
        }
        compact(rings, (r) => r.x > -60);

        // Fledermäuse
        nextBat -= dt;
        if (nextBat <= 0 && t > 2.5) {
          bats.push({ x: W + 40, y0: rand(H * 0.15, H * 0.7), amp: rand(20, 60), ph: Math.random() * TAU, sp: rand(1.1, 1.5) });
          nextBat = rand(1.6, 3.2) * Math.max(0.5, 1 - t * 0.012);
        }
        for (const b of bats) {
          b.x -= speed * b.sp * dt;
          b.y = b.y0 + Math.sin(t * 3 + b.ph) * b.amp;
          if (!b.hitDone && Math.abs(b.x - p.x) < 26 && Math.abs(b.y - (p.y - 8)) < 24) {
            b.hitDone = true;
            hurt(b.x, b.y);
          }
        }
        compact(bats, (b) => b.x > -60);
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        ctx.drawImage(bg, 0, 0, W, H);
        sky.draw(ctx, t);
        // Wolken
        ctx.fillStyle = 'rgba(180,160,230,0.08)';
        for (let i = 0; i < 5; i++) {
          const cx = ((i * 260 - dist * 0.05) % (W + 300) + W + 300) % (W + 300) - 150;
          ctx.beginPath();
          ctx.ellipse(cx, H * (0.2 + hash(i) * 0.3), 120, 18, 0, 0, TAU);
          ctx.fill();
        }
        tiled(ctx, castle, CASTLE_W, CASTLE_H, dist * 0.15, H - 90 - CASTLE_BASE);
        // Baumwipfel (Boden-Grenze)
        tiled(ctx, pines, PINE_W, PINE_H, dist * 0.9, H + 10 - PINE_H);
        motes.draw(ctx);
        for (const r of rings) drawRingHalf(ctx, r, false);
        for (const b of bats) drawBat(ctx, b.x, b.y, 1.1, t);
        if (p.inv > 0) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          glow(ctx, p.x, p.y, 50, [255, 90, 120], 0.3);
          ctx.restore();
        }
        drawBroomRider(ctx, p.x, p.y, over ? t * 6 : p.vy / 1400, t, p.inv > 0, face(p.face));
        for (const r of rings) drawRingHalf(ctx, r, true);
        fx.draw(ctx);
        vignette(ctx, W, H, 0.5);
        flash(ctx, W, H, '#ff2040', red * 0.3);
        ctx.restore();
      },
    };
  },
};
