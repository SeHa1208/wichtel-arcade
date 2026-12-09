import { MoteField, Particles, shakeOffset, glow, flash, hash, rand, clamp, TAU, makeLayer, compact } from './fx.js';
import { drawWisp, drawLantern, drawPine } from './draw.js';
import { face, faceDeck } from './faces.js';

const DURATION = 40;
const GOOD = [120, 255, 200];
const BAD = [255, 70, 90];
const CAPTURE_TIME = 0.55;
const DARK = 'rgba(2,4,12,0.62)';

// Lichtloch-Sprites (je Radius einmal erzeugt)
const holes = new Map();
function holeSprite(lr) {
  let c = holes.get(lr);
  if (!c) {
    c = makeLayer(256, 256, (g) => {
      const gr = g.createRadialGradient(128, 128, (128 * 0.4) / 3, 128, 128, 128);
      gr.addColorStop(0, 'rgba(2,4,12,0)');
      gr.addColorStop(1, DARK);
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    });
    holes.set(lr, c);
  }
  return c;
}

export default {
  id: 'wisps',
  title: 'Irrlichter',
  emoji: '👻',
  howto: 'Halte den Finger aufs Display – dein Zauberstab leuchtet. Halte grüne Irrlichter im Lichtkegel, bis sie gefangen sind. Rote Spukgeister nicht einfangen (−2)! 40 Sekunden.',
  story: 'Im Verbotenen Hain verstecken Irrlichter den nächsten Hinweis. Fang mindestens {target} von ihnen mit deiner Laterne!',
  target: 16,

  create(api) {
    let W = api.w, H = api.h;
    const motes = new MoteField(20, W, H, ['#9fffd8', '#d6b8ff']);
    const fx = new Particles();
    const light = { x: W / 2, y: H * 0.55, on: false, r: 75 };
    let wisps = [], flying = [], time = DURATION, score = 0, over = false, t = 0, shake = 0, red = 0, lastSec = DURATION, lantern = 0, fog = 0;
    // Wald-Hintergrund einmal vorzeichnen
    let bg;
    const buildBg = () => {
      bg = makeLayer(W, H, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#0a1424');
        g.addColorStop(1, '#13263a');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let layer = 0; layer < 3; layer++) {
          const col = ['#10233a', '#0b1a2c', '#06111e'][layer];
          const base = h * (0.55 + layer * 0.17);
          for (let i = 0; i < 8; i++) {
            const x = (i + hash(i + layer * 13) * 0.8) * (w / 7) - 20;
            drawPine(c, x, base + 40, 140 + layer * 60 + hash(i * 7 + layer) * 60, col);
          }
        }
      });
    };
    buildBg();
    api.setScore(0);
    api.setHud(`⏱ ${DURATION}s`);

    function spawn(bad = false) {
      const edge = Math.floor(Math.random() * 4);
      const x = edge === 0 ? -20 : edge === 1 ? W + 20 : rand(0, W);
      const y = edge === 2 ? -20 : edge === 3 ? H * 0.8 : rand(80, H * 0.75);
      wisps.push({ x, y, vx: 0, vy: 0, tx: rand(40, W - 40), ty: rand(90, H * 0.78), retarget: rand(1, 2.5), bad, cap: 0, seed: Math.random() * 10, face: bad ? -1 : nextFace() });
    }
    const nextFace = faceDeck();
    for (let i = 0; i < 3; i++) spawn(false);

    const lanternPos = () => [W - 46, H - 70];

    return {
      debug: () => ({ wisps: wisps.map((w) => ({ x: w.x, y: w.y, bad: w.bad })) }),
      resize(w, h) { W = w; H = h; motes.resize(w, h); buildBg(); },
      pointer(x, y, type) {
        if (type === 'down') light.on = true;
        if (type === 'up') light.on = false;
        if (type !== 'up') { light.x = x; light.y = y - 30; } // etwas über dem Finger, damit man es sieht
      },
      update(dt) {
        t += dt;
        fog += dt;
        motes.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        red = Math.max(0, red - dt * 2);
        lantern = Math.max(0, lantern - dt * 0.5);
        if (!over) {
          time -= dt;
          const sec = Math.max(0, Math.ceil(time));
          if (sec !== lastSec) { lastSec = sec; api.setHud(`⏱ ${sec}s`); }
          if (time <= 0) { over = true; api.end(score); }
          const good = wisps.filter((w) => !w.bad).length;
          const bad = wisps.length - good;
          if (good < 3 + Math.min(2, Math.floor(t / 12))) spawn(false);
          if (t > 6 && bad < 1 + Math.floor(t / 20)) spawn(true);
        }
        const speedMul = 1 + t * 0.02;
        for (const w of wisps) {
          w.retarget -= dt;
          if (w.retarget <= 0) { w.tx = rand(40, W - 40); w.ty = rand(90, H * 0.78); w.retarget = rand(0.8, 2.2) / speedMul; }
          let ax = (w.tx - w.x) * 1.5, ay = (w.ty - w.y) * 1.5;
          const dx = w.x - light.x, dy = w.y - light.y;
          const d = Math.hypot(dx, dy) || 1;
          const inLight = light.on && d < light.r;
          // gute Irrlichter fliehen leicht vor dem Licht, böse werden angezogen
          if (light.on && d < light.r * 2.2) {
            const f = (w.bad ? -260 : 340) * (1 - d / (light.r * 2.2));
            ax += (dx / d) * f; ay += (dy / d) * f;
          }
          w.vx += ax * dt; w.vy += ay * dt;
          w.vx *= 1 - dt * 2.2; w.vy *= 1 - dt * 2.2;
          const sp = Math.hypot(w.vx, w.vy), max = 210 * speedMul;
          if (sp > max) { w.vx *= max / sp; w.vy *= max / sp; }
          w.x = clamp(w.x + w.vx * dt + Math.sin(t * 3 + w.seed) * 20 * dt, -30, W + 30);
          w.y = clamp(w.y + w.vy * dt + Math.cos(t * 2.3 + w.seed) * 20 * dt, -30, H);
          if (Math.random() < 0.5) {
            // Funken hinter dem Irrlicht ausstoßen, damit sie das Gesicht nicht verdecken
            const back = w.bad ? 0 : 24 / (sp || 1);
            fx.trail(w.x - w.vx * back, w.y - w.vy * back, w.bad ? '#ff5a6e' : '#8affd0', { life: 0.45, size: 2 });
          }
          if (!over && inLight) {
            w.cap += dt / CAPTURE_TIME;
            if (w.cap >= 1) {
              w.dead = true;
              flying.push({ sx: w.x, sy: w.y, p: 0, bad: w.bad, face: w.face });
              api.hitStop(0.05);
              if (w.bad) {
                score = Math.max(0, score - 2);
                shake = 0.35;
                red = 0.6;
                fx.burst(w.x, w.y, ['#ff5a6e', '#ffb3bd', '#400010'], 26, 280);
                fx.ring(w.x, w.y, '#ff5a6e', 90, 0.5, 6);
                fx.text(w.x, w.y - 40, 'Spukgeist! −2', '#ff8a99', 26);
                navigator.vibrate?.(140);
                api.setScore(score);
              } else {
                fx.burst(w.x, w.y, ['#8affd0', '#ffffff', '#c9fff0'], 18, 200);
                fx.ring(w.x, w.y, '#8affd0', 60);
              }
            }
          } else {
            w.cap = Math.max(0, w.cap - dt * 1.2);
          }
        }
        compact(wisps, (w) => !w.dead);
        const [lx, ly] = lanternPos();
        for (const f of flying) {
          f.p += dt / 0.6;
          if (f.p >= 1 && !f.done) {
            f.done = true;
            if (!f.bad) {
              score++;
              lantern = Math.min(1, lantern + 0.4);
              fx.text(lx - 10, ly - 50, '+1', '#8affd0', 26);
              fx.ring(lx, ly, '#8affd0', 50);
              api.setScore(score);
            }
          }
        }
        flying = flying.filter((f) => !f.done && !(f.bad && f.p > 0.01));
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        // Wald (vorgezeichnet)
        ctx.drawImage(bg, 0, 0, W, H);
        // Nebelschwaden
        ctx.fillStyle = 'rgba(160,200,230,0.06)';
        for (let i = 0; i < 4; i++) {
          const fx0 = ((fog * (12 + i * 6) + i * 200) % (W + 400)) - 200;
          ctx.beginPath();
          ctx.ellipse(fx0, H * (0.5 + i * 0.12), 220, 26, 0, 0, TAU);
          ctx.fill();
        }
        motes.draw(ctx);
        // Dunkelheit mit Lichtloch: vorgezeichnetes Loch + einfarbige Flächen drumherum
        const lr = light.on ? light.r : 30;
        const R = lr * 3;
        const hx = light.x, hy = light.y;
        ctx.drawImage(holeSprite(lr), hx - R, hy - R, R * 2, R * 2);
        ctx.fillStyle = DARK;
        ctx.fillRect(0, 0, W, Math.max(0, hy - R));
        ctx.fillRect(0, hy + R, W, Math.max(0, H - hy - R));
        ctx.fillRect(0, hy - R, Math.max(0, hx - R), R * 2);
        ctx.fillRect(hx + R, hy - R, Math.max(0, W - hx - R), R * 2);
        // Lichtkegel
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (light.on) {
          glow(ctx, light.x, light.y, light.r * 1.3, [255, 240, 190], 0.35);
          ctx.strokeStyle = `rgba(255,240,190,${0.35 + 0.15 * Math.sin(t * 8)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(light.x, light.y, light.r, 0, TAU);
          ctx.stroke();
        }
        ctx.restore();
        // Irrlichter
        for (const w of wisps) {
          drawWisp(ctx, w.x, w.y, w.bad ? 9 : 8, w.bad ? BAD : GOOD, t, w.seed, w.bad ? null : face(w.face));
          if (w.cap > 0) {
            ctx.strokeStyle = w.bad ? '#ff5a6e' : '#8affd0';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.bad ? 18 : 27, -Math.PI / 2, -Math.PI / 2 + TAU * w.cap);
            ctx.stroke();
          }
        }
        // Flug in die Laterne
        const [lx, ly] = lanternPos();
        for (const f of flying) {
          const p = f.p;
          const x = f.sx + (lx - f.sx) * p;
          const y = f.sy + (ly - f.sy) * p - Math.sin(p * Math.PI) * 80;
          drawWisp(ctx, x, y, 7 * (1 - p * 0.5), GOOD, t, 0, f.face >= 0 ? face(f.face) : null);
        }
        drawLantern(ctx, lx, ly, 1.1 + lantern * 0.15, score, t);
        fx.draw(ctx);
        flash(ctx, W, H, '#ff2040', red * 0.3);
        ctx.restore();
      },
    };
  },
};
