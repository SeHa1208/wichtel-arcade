import { MoteField, StarSky, Particles, magicSky, shakeOffset, glow, flash, vignette, TAU, makeLayer } from './fx.js';
import { drawShade, drawMagicCircle } from './draw.js';
import { face, faceDeck, ghostFace } from './faces.js';

// Runen als Linienzüge in 0..1-Koordinaten (ein Strich, Richtung egal)
function circlePts(n = 28) {
  return Array.from({ length: n + 1 }, (_, i) => [0.5 + 0.42 * Math.cos((i / n) * TAU - Math.PI / 2), 0.5 + 0.42 * Math.sin((i / n) * TAU - Math.PI / 2)]);
}
function starPts() {
  return Array.from({ length: 6 }, (_, i) => {
    const a = -Math.PI / 2 + ((i * 2) % 5) * (TAU / 5);
    return [0.5 + 0.44 * Math.cos(a), 0.53 + 0.44 * Math.sin(a)];
  });
}
function spiralPts() {
  return Array.from({ length: 40 }, (_, i) => {
    const k = i / 39, a = k * TAU * 1.6, r = 0.44 - k * 0.38;
    return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)];
  });
}
function infinityPts() {
  return Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * TAU, d = 1 + Math.sin(a) ** 2;
    return [0.5 + (0.45 * Math.cos(a)) / d, 0.5 + (0.45 * Math.sin(a) * Math.cos(a)) / d * 1.3];
  });
}

const RUNES = {
  Haken: [[0.15, 0.5], [0.4, 0.78], [0.88, 0.2]],
  Blitz: [[0.32, 0.06], [0.66, 0.42], [0.36, 0.56], [0.7, 0.94]],
  Dreieck: [[0.5, 0.08], [0.92, 0.86], [0.08, 0.86], [0.5, 0.08]],
  Welle: [[0.05, 0.28], [0.28, 0.78], [0.5, 0.32], [0.72, 0.78], [0.95, 0.28]],
  Kreis: circlePts(),
  Raute: [[0.5, 0.05], [0.88, 0.5], [0.5, 0.95], [0.12, 0.5], [0.5, 0.05]],
  Zett: [[0.15, 0.18], [0.85, 0.18], [0.15, 0.82], [0.85, 0.82]],
  Stern: starPts(),
  Spirale: spiralPts(),
  Schleife: infinityPts(),
};
const EASY = ['Haken', 'Blitz', 'Dreieck', 'Welle'];
const ALL = Object.keys(RUNES);

function resample(pts, n) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(l);
    total += l;
  }
  const out = [];
  for (let k = 0; k < n; k++) {
    let d = (k / (n - 1)) * total, i = 0;
    while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
    const f = segs[i] ? d / segs[i] : 0;
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]);
  }
  return out;
}

function minDist(p, set) {
  let m = Infinity;
  for (const q of set) {
    const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    if (d < m) m = d;
  }
  return Math.sqrt(m);
}

export default {
  id: 'runes',
  title: 'Runen',
  emoji: '🪄',
  howto: 'Fahre die leuchtende Rune in einem Zug mit dem Finger nach, um das Schattenwesen zu bannen. Erreicht es den Zauberkreis, verlierst du ein Leben.',
  story: 'Schattenwesen bewachen das Siegel. Zeichne die Bannrunen und vertreibe mindestens {target} von ihnen!',
  target: 6,

  create(api) {
    let W = api.w, H = api.h;
    const motes = new MoteField(25, W, H);
    const sky = new StarSky(60, W, H, 0.4);
    const fx = new Particles();
    let t = 0, score = 0, lives = 3, over = false, shake = 0, red = 0, gold = 0;
    let stroke = [], drawing = false, runeName = null, runePts = null, runeFlash = 0, failFlash = 0, bolt = null;
    let shade = null, lastRune = null;
    const nextFace = faceDeck();
    const hearts = () => '💜'.repeat(lives) + '🖤'.repeat(3 - lives);
    let bg;
    const buildBg = () => { bg = makeLayer(W, H, (c, w, h) => magicSky(c, w, h, '#0b0620', '#24123f')); };
    buildBg();
    api.setScore(0);
    api.setHud(hearts());

    const box = () => {
      const S = Math.min(W * 0.78, H * 0.42);
      return { S, cx: W / 2, cy: H * 0.64 };
    };
    const toScreen = ([x, y]) => {
      const { S, cx, cy } = box();
      return [cx + (x - 0.5) * S, cy + (y - 0.5) * S];
    };
    const lineY = () => box().cy - box().S * 0.62;

    function nextRune() {
      const pool = score < 3 ? EASY : ALL;
      let n;
      do { n = pool[Math.floor(Math.random() * pool.length)]; } while (n === lastRune && pool.length > 1);
      lastRune = n;
      runeName = n;
      runePts = resample(RUNES[n], 64);
      runeFlash = 1;
    }
    function newShade() {
      const dur = Math.max(4.5, 10 - score * 0.6);
      shade = { x: W / 2, y: 40, y0: 40, p: 0, dur, dissolve: 0, face: nextFace() };
    }
    nextRune();
    newShade();

    function evaluate() {
      if (stroke.length < 6 || !shade || shade.dissolve > 0) { stroke = []; return; }
      const { S } = box();
      const pts = runePts.map(toScreen);
      const tol = S * 0.13;
      const cov = pts.filter((q) => minDist(q, stroke) < tol).length / pts.length;
      const prec = stroke.filter((q) => minDist(q, pts) < tol * 1.3).length / stroke.length;
      const acc = Math.round(((cov + prec) / 2) * 100);
      if (cov >= 0.75 && prec >= 0.72) {
        score++;
        api.setScore(score);
        gold = 1;
        const { cx, cy } = box();
        bolt = { x0: cx, y0: cy, x1: shade.x, y1: shade.y, life: 0.35 };
        for (const q of stroke) if (Math.random() < 0.3) fx.trail(q[0], q[1], '#ffe9a8', { life: 0.6, size: 2.5, gravity: -60 });
        fx.text(cx, cy - S * 0.55, acc >= 90 ? `Meisterhaft! ${acc}%` : `Gebannt! ${acc}%`, '#ffd84d', 26);
        api.hitStop(0.08);
        navigator.vibrate?.(40);
        shade.dissolve = 0.001;
      } else {
        failFlash = 1;
        shake = 0.25;
        fx.text(W / 2, box().cy, `Ungenau (${acc}%)`, '#ff8a99', 24);
        for (const q of stroke) if (Math.random() < 0.25) fx.trail(q[0], q[1], '#ff5a6e', { life: 0.4, size: 2, gravity: 200 });
      }
      stroke = [];
    }

    return {
      debug: () => ({ rune: runePts && runePts.map(toScreen), busy: !shade || shade.dissolve > 0 }),
      resize(w, h) { W = w; H = h; motes.resize(w, h); sky.resize(w, h); buildBg(); },
      pointer(x, y, type) {
        if (over) return;
        if (type === 'down') { drawing = true; stroke = [[x, y]]; }
        else if (type === 'move' && drawing) {
          const last = stroke[stroke.length - 1];
          if (Math.hypot(x - last[0], y - last[1]) > 4) {
            stroke.push([x, y]);
            if (Math.random() < 0.5) fx.trail(x, y, '#ffd27a', { life: 0.35, size: 2 });
          }
        } else if (type === 'up' && drawing) { drawing = false; evaluate(); }
      },
      update(dt) {
        t += dt;
        motes.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        red = Math.max(0, red - dt * 2);
        gold = Math.max(0, gold - dt * 2);
        runeFlash = Math.max(0, runeFlash - dt * 2);
        failFlash = Math.max(0, failFlash - dt * 3);
        if (bolt) { bolt.life -= dt; if (bolt.life <= 0) bolt = null; }
        if (!shade) return;
        if (shade.dissolve > 0) {
          shade.dissolve += dt * 2.5;
          if (Math.random() < 0.8) fx.burst(shade.x + (Math.random() - 0.5) * 50, shade.y, ['#2a1446', '#7b3fe4', '#000'], 2, 90, { glow: false, gravity: -60 });
          if (shade.dissolve >= 1) {
            fx.ring(shade.x, shade.y, '#b388ff', 100, 0.6, 6);
            nextRune();
            newShade();
          }
          return;
        }
        if (over) return;
        shade.p += dt / shade.dur;
        shade.y = shade.y0 + (lineY() - shade.y0) * shade.p;
        shade.x = W / 2 + Math.sin(t * 1.5) * W * 0.18;
        if (shade.p >= 1) {
          lives--;
          shake = 0.45;
          red = 0.7;
          api.setHud(hearts());
          api.hitStop(0.12);
          navigator.vibrate?.(160);
          fx.burst(shade.x, shade.y, ['#2a1446', '#7b3fe4', '#ff5a6e'], 30, 300, { glow: false });
          fx.text(W / 2, lineY() + 20, 'Der Schatten trifft dich!', '#ff8a99', 22);
          stroke = [];
          drawing = false;
          if (lives <= 0) { over = true; shade = null; api.end(score); return; }
          nextRune();
          newShade();
        }
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        ctx.drawImage(bg, 0, 0, W, H);
        sky.draw(ctx, t);
        motes.draw(ctx);
        const { S, cx, cy } = box();
        // Grenzlinie
        const ly = lineY();
        ctx.strokeStyle = 'rgba(255,90,120,0.25)';
        ctx.setLineDash([6, 8]);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke();
        ctx.setLineDash([]);
        // Zauberkreis
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glow(ctx, cx, cy, S * 0.8, gold > 0 ? [255, 220, 120] : [140, 90, 255], 0.25 + gold * 0.4);
        ctx.restore();
        drawMagicCircle(ctx, cx, cy, S * 0.6, t, failFlash > 0 ? `rgba(255,90,120,${0.4 + failFlash * 0.5})` : 'rgba(255,215,130,0.45)');
        // Runen-Vorlage
        if (runePts) {
          const pts = runePts.map(toScreen);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = `rgba(160,120,255,${0.25 + 0.1 * Math.sin(t * 4) + runeFlash * 0.4})`;
          ctx.lineWidth = 18;
          ctx.beginPath();
          pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
          ctx.strokeStyle = 'rgba(220,200,255,0.55)';
          ctx.lineWidth = 3;
          ctx.setLineDash([2, 10]);
          ctx.stroke();
          ctx.setLineDash([]);
          // Startpunkt
          const [sx, sy] = pts[0];
          glow(ctx, sx, sy, 22 + Math.sin(t * 6) * 4, [255, 230, 150], 0.8);
          ctx.restore();
          ctx.fillStyle = 'rgba(230,215,255,0.6)';
          ctx.font = '600 15px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Rune: ${runeName}`, cx, cy + S * 0.72);
        }
        // eigener Strich
        if (stroke.length > 1) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = 'rgba(255,200,90,0.35)';
          ctx.lineWidth = 16;
          ctx.beginPath();
          stroke.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
          ctx.strokeStyle = '#fff3c4';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        }
        if (shade) drawShade(ctx, shade.x, shade.y + Math.sin(t * 3) * 5, 1 + shade.p * 0.3, t, Math.min(1, shade.dissolve), ghostFace(face(shade.face)));
        // Zauberblitz
        if (bolt) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(255,240,180,${bolt.life / 0.35})`;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(bolt.x0, bolt.y0);
          for (let i = 1; i < 8; i++) {
            const k = i / 8;
            ctx.lineTo(bolt.x0 + (bolt.x1 - bolt.x0) * k + (Math.random() - 0.5) * 30, bolt.y0 + (bolt.y1 - bolt.y0) * k);
          }
          ctx.lineTo(bolt.x1, bolt.y1);
          ctx.stroke();
          glow(ctx, bolt.x1, bolt.y1, 70, [255, 230, 150], bolt.life / 0.35);
          ctx.restore();
        }
        fx.draw(ctx);
        vignette(ctx, W, H, 0.55);
        flash(ctx, W, H, '#ff2040', red * 0.3);
        ctx.restore();
      },
    };
  },
};
