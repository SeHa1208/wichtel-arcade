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

function heartPts(n = 40) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI + (i / n) * TAU; // Start/Ende unten an der Spitze
    const x = 16 * Math.sin(a) ** 3;
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
    return [0.5 + x / 36, 0.46 - y / 36];
  });
}
// glatte Kurve durch Stützpunkte (Catmull-Rom), damit lustige Formen rund aussehen
function smooth(pts, steps = 6) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export const RUNES = {
  // leicht
  Haken: [[0.15, 0.5], [0.4, 0.78], [0.88, 0.2]],
  Blitz: [[0.32, 0.06], [0.66, 0.42], [0.36, 0.56], [0.7, 0.94]],
  Dreieck: [[0.5, 0.08], [0.92, 0.86], [0.08, 0.86], [0.5, 0.08]],
  Welle: [[0.05, 0.28], [0.28, 0.78], [0.5, 0.32], [0.72, 0.78], [0.95, 0.28]],
  Zett: [[0.15, 0.18], [0.85, 0.18], [0.15, 0.82], [0.85, 0.82]],
  // mittel
  Kreis: circlePts(),
  Raute: [[0.5, 0.05], [0.88, 0.5], [0.5, 0.95], [0.12, 0.5], [0.5, 0.05]],
  Treppe: [[0.1, 0.9], [0.1, 0.7], [0.3, 0.7], [0.3, 0.5], [0.5, 0.5], [0.5, 0.3], [0.7, 0.3], [0.7, 0.1], [0.9, 0.1]],
  Krone: [[0.1, 0.85], [0.1, 0.3], [0.3, 0.6], [0.5, 0.18], [0.7, 0.6], [0.9, 0.3], [0.9, 0.85], [0.1, 0.85]],
  Herz: heartPts(),
  Schnurrbart: smooth([[0.14, 0.3], [0.05, 0.45], [0.16, 0.6], [0.32, 0.6], [0.5, 0.45], [0.68, 0.6], [0.84, 0.6], [0.95, 0.45], [0.86, 0.3]]),
  // schwer
  Stern: starPts(),
  Spirale: spiralPts(),
  Schleife: infinityPts(),
  'Haus vom Nikolaus': [[0.2, 0.92], [0.8, 0.92], [0.2, 0.45], [0.5, 0.08], [0.8, 0.45], [0.2, 0.92], [0.2, 0.45], [0.8, 0.45], [0.8, 0.92]],
  Brezel: smooth([[0.28, 0.92], [0.36, 0.6], [0.58, 0.3], [0.78, 0.22], [0.9, 0.4], [0.74, 0.6], [0.5, 0.64], [0.26, 0.6], [0.1, 0.4], [0.22, 0.22], [0.42, 0.3], [0.64, 0.6], [0.72, 0.92]]),
  Fisch: smooth([[0.92, 0.25], [0.62, 0.6], [0.4, 0.72], [0.18, 0.62], [0.08, 0.5], [0.18, 0.38], [0.4, 0.28], [0.62, 0.4], [0.92, 0.75]]),
  Gespenst: [[0.2, 0.9], [0.2, 0.42], [0.32, 0.17], [0.5, 0.1], [0.68, 0.17], [0.8, 0.42], [0.8, 0.9], [0.7, 0.8], [0.6, 0.9], [0.5, 0.8], [0.4, 0.9], [0.3, 0.8], [0.2, 0.9]],
  Würstchen: smooth([[0.12, 0.62], [0.2, 0.42], [0.42, 0.34], [0.68, 0.36], [0.86, 0.48], [0.9, 0.62], [0.78, 0.7], [0.58, 0.58], [0.4, 0.56], [0.24, 0.66], [0.12, 0.62]]),
};
const EASY = ['Haken', 'Blitz', 'Dreieck', 'Welle', 'Zett'];
const MEDIUM = [...EASY, 'Kreis', 'Raute', 'Treppe', 'Krone', 'Herz', 'Schnurrbart'];
const ALL = Object.keys(RUNES);
const FUN_TEXT = {
  Schnurrbart: '👨 Stilvoll!',
  'Haus vom Nikolaus': '🏠 Das-ist-das-Haus!',
  Brezel: '🥨 Brezel-Bann!',
  Fisch: '🐟 Blubb!',
  Gespenst: '👻 Buh zurück!',
  Würstchen: '🌭 Mahlzeit!',
  Herz: '💜 Liebeszauber!',
};
const RUNE_EMOJI = { Schnurrbart: '👨', 'Haus vom Nikolaus': '🏠', Brezel: '🥨', Fisch: '🐟', Gespenst: '👻', Würstchen: '🌭', Herz: '💜' };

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

/** mittlerer Abstand zweier gleich langer Punktfolgen (Reihenfolge zählt) */
function pathDist(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]);
  return s / a.length;
}
const pathLen = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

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
  howto: 'Fahre die leuchtende Rune in einem Zug und vom Startpunkt aus genau nach, um das Schattenwesen zu bannen. Erreicht es den Zauberkreis, verlierst du ein Leben. Mit der Zeit werden die Schatten schneller, die Runen kniffliger – und irgendwann verblassen sie!',
  story: 'Schattenwesen bewachen das Siegel. Zeichne die Bannrunen und vertreibe mindestens {target} von ihnen!',
  target: 9,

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

    // Schwierigkeit wächst mit jedem gebannten Schatten
    const level = () => Math.min(score, 16);
    const FADE_FROM = 10; // ab hier verblasst die Vorlage nach kurzer Zeit
    let runeAge = 0, fadeHintShown = false;

    function nextRune() {
      const pool = score < 3 ? EASY : score < 7 ? MEDIUM : ALL;
      let n;
      do { n = pool[Math.floor(Math.random() * pool.length)]; } while (n === lastRune && pool.length > 1);
      lastRune = n;
      runeName = n;
      runePts = resample(RUNES[n], 64);
      runeFlash = 1;
      runeAge = 0;
      if (score >= FADE_FROM && !fadeHintShown) {
        fadeHintShown = true;
        fx.text(W / 2, H * 0.3, 'Die Runen verblassen!', '#c9a8ff', 26);
      }
    }
    function newShade() {
      const dur = Math.max(2.6, 8.5 - score * 0.45);
      shade = { x: W / 2, y: 40, y0: 40, p: 0, dur, dissolve: 0, face: nextFace() };
    }
    nextRune();
    newShade();

    function evaluate() {
      if (stroke.length < 6 || !shade || shade.dissolve > 0) { stroke = []; return; }
      const { S } = box();
      const pts = runePts.map(toScreen);
      // Toleranz wird mit der Zeit enger
      const tol = S * Math.max(0.07, 0.105 - level() * 0.0022);
      const cov = pts.filter((q) => minDist(q, stroke) < tol).length / pts.length;
      const prec = stroke.filter((q) => minDist(q, pts) < tol * 1.2).length / stroke.length;
      // Reihenfolge zählt: der Strich muss der Rune vom einen zum anderen Ende folgen
      const rs = resample(stroke, 64);
      const order = Math.min(pathDist(rs, pts), pathDist(rs, [...pts].reverse())) / S;
      const orderMax = Math.max(0.075, 0.12 - level() * 0.003);
      const lenRatio = pathLen(stroke) / pathLen(pts);
      const orderScore = Math.max(0, 1 - order / (orderMax * 1.6));
      const acc = Math.round(((cov + prec + orderScore) / 3) * 100);
      if (cov >= 0.85 && prec >= 0.82 && order <= orderMax && lenRatio > 0.8 && lenRatio < 1.35) {
        score++;
        api.setScore(score);
        gold = 1;
        const { cx, cy } = box();
        bolt = { x0: cx, y0: cy, x1: shade.x, y1: shade.y, life: 0.35 };
        for (const q of stroke) if (Math.random() < 0.3) fx.trail(q[0], q[1], '#ffe9a8', { life: 0.6, size: 2.5, gravity: -60 });
        const fun = FUN_TEXT[runeName];
        fx.text(cx, cy - S * 0.55, fun ? `${fun} ${acc}%` : acc >= 90 ? `Meisterhaft! ${acc}%` : `Gebannt! ${acc}%`, '#ffd84d', 26);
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
        runeAge += dt;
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
        shade.x = W / 2 + Math.sin(t * (1.5 + level() * 0.08)) * W * (0.18 + level() * 0.008);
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
          // ab FADE_FROM verblasst die Vorlage – je weiter, desto schneller und stärker
          let vis = 1;
          if (score >= FADE_FROM) {
            const hold = Math.max(0.9, 2.2 - (score - FADE_FROM) * 0.15);
            const minVis = Math.max(0.06, 0.25 - (score - FADE_FROM) * 0.03);
            vis = runeAge < hold ? 1 : Math.max(minVis, 1 - (runeAge - hold) / 0.6);
          }
          ctx.save();
          ctx.globalAlpha = vis;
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
          ctx.globalAlpha = 1; // Startpunkt bleibt immer sichtbar
          glow(ctx, sx, sy, 22 + Math.sin(t * 6) * 4, [255, 230, 150], 0.8);
          ctx.restore();
          ctx.fillStyle = 'rgba(230,215,255,0.7)';
          ctx.font = '600 15px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Rune: ${runeName}${RUNE_EMOJI[runeName] ? ' ' + RUNE_EMOJI[runeName] : ''}`, cx, cy + S * 0.72);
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
