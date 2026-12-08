// Gemeinsame Effekte: Sternenhimmel, magische Partikel, Leuchten, Schockwellen.

export const TAU = Math.PI * 2;
export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOutBack = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);

// ------------------------------------------------------------
// Qualität & Performance
// ------------------------------------------------------------

/**
 * Globale Qualitätsstufe. GameCanvas senkt sie automatisch, wenn das Gerät
 * die Bildrate nicht schafft (2 = hoch, 1 = mittel, 0 = sparsam).
 */
export const quality = {
  level: 2,
  particles: 1, // Faktor für Partikelmengen
  dpr: 2, // maximale Pixeldichte des Canvas
};
const LEVELS = [
  { particles: 0.35, dpr: 1 },
  { particles: 0.65, dpr: 1.5 },
  { particles: 1, dpr: 2 },
];
export function setQuality(level) {
  quality.level = Math.max(0, Math.min(2, level));
  Object.assign(quality, LEVELS[quality.level]);
}

const hasDOM = typeof document !== 'undefined';
export function makeCanvas(w, h) {
  const c = hasDOM ? document.createElement('canvas') : { width: 0, height: 0, getContext: () => null };
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

/** Kleiner Cache mit Obergrenze */
function cache(limit = 256) {
  const m = new Map();
  return (key, make) => {
    let v = m.get(key);
    if (!v) {
      if (m.size >= limit) m.delete(m.keys().next().value);
      v = make();
      m.set(key, v);
    }
    return v;
  };
}

const glowCache = cache();
const haloCache = cache();
const coreCache = cache();
const vignetteCache = cache(8);

/** Vorgezeichnete, eingefärbte Sprites (64x64): einmal erzeugen, danach nur noch kopieren. */
function tinted(color, drawMask) {
  const c = makeCanvas(64, 64);
  const g = c.getContext('2d');
  if (!g) return c;
  drawMask(g);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, 64, 64);
  return c;
}
const haloSprite = (color) => haloCache(color, () => tinted(color, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
}));
const coreSprite = (color) => coreCache(color, () => tinted(color, (g) => {
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(32, 32, 30, 0, TAU);
  g.fill();
}));

/** Weicher Lichtschein. color = [r,g,b] – als gecachtes Sprite statt Gradient pro Frame */
export function glow(ctx, x, y, r, color, alpha = 1) {
  if (r <= 0 || alpha <= 0) return;
  const key = color.join(',');
  const sprite = glowCache(key, () => {
    const c = makeCanvas(128, 128);
    const g = c.getContext('2d');
    if (!g) return c;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${key},1)`);
    gr.addColorStop(0.4, `rgba(${key},0.35)`);
    gr.addColorStop(1, `rgba(${key},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return c;
  });
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * Math.min(1, alpha);
  ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = prev;
}

/** Leuchtender Punkt (Halo + Kern) aus gecachten Sprites */
export function dot(ctx, x, y, r, color, alpha = 1, halo = 2.6, haloAlpha = 0.3) {
  if (halo > 0) {
    const R = r * halo;
    ctx.globalAlpha = alpha * haloAlpha;
    ctx.drawImage(haloSprite(color), x - R, y - R, R * 2, R * 2);
  }
  ctx.globalAlpha = alpha;
  ctx.drawImage(coreSprite(color), x - r, y - r, r * 2, r * 2);
}

/**
 * Statische Ebene einmal vorzeichnen (z. B. Himmel, Wald, Schloss).
 * Wird beim Start und bei Größenänderung neu erzeugt, danach nur noch kopiert.
 */
export function makeLayer(w, h, draw) {
  const d = quality.dpr;
  const c = makeCanvas(w * d, h * d);
  const g = c.getContext('2d');
  if (g) {
    g.setTransform(d, 0, 0, d, 0, 0);
    draw(g, w, h);
  }
  return c;
}

/** Entfernt tote Elemente ohne neues Array (vermeidet Speicherbereinigungs-Ruckler) */
export function compact(arr, keep) {
  let j = 0;
  for (let i = 0; i < arr.length; i++) if (keep(arr[i])) arr[j++] = arr[i];
  arr.length = j;
  return arr;
}

/** Aufsteigende, funkelnde Lichtpunkte */
export class MoteField {
  constructor(n, w, h, colors = ['#ffe9a8', '#d6b8ff', '#9fdcff']) {
    this.n = n;
    this.colors = colors;
    this.resize(w, h);
  }
  resize(w, h) {
    this.w = w;
    this.h = h;
    this.m = Array.from({ length: this.n }, () => this.make(true));
  }
  make(anywhere) {
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : this.h + 5,
      r: rand(0.8, 2.2),
      vy: -rand(8, 26),
      ph: Math.random() * TAU,
      c: this.colors[Math.floor(Math.random() * this.colors.length)],
    };
  }
  update(dt) {
    for (const p of this.m) {
      p.y += p.vy * dt;
      p.ph += dt * 2;
      p.x += Math.sin(p.ph * 0.6) * 10 * dt;
      if (p.y < -5) { p.y = this.h + 5; p.x = Math.random() * this.w; }
    }
  }
  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // bei niedriger Qualität nur einen Teil zeichnen
    const n = Math.ceil(this.m.length * (quality.level === 0 ? 0.5 : 1));
    for (let i = 0; i < n; i++) {
      const p = this.m[i];
      dot(ctx, p.x, p.y, p.r, p.c, 0.35 + 0.35 * Math.sin(p.ph * 1.7), 3, 0.35);
    }
    ctx.restore();
  }
}

/** Funkelnde Sterne für den Himmel (fest stehend) */
export class StarSky {
  constructor(n, w, h, maxY = 0.7) {
    this.n = n;
    this.maxY = maxY;
    this.resize(w, h);
  }
  resize(w, h) {
    this.s = Array.from({ length: this.n }, () => ({
      x: Math.random() * w, y: Math.random() * h * this.maxY, r: rand(0.5, 1.6), ph: Math.random() * TAU,
    }));
  }
  draw(ctx, t, offsetY = 0) {
    ctx.fillStyle = '#fff';
    for (const s of this.s) {
      ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + s.ph));
      ctx.fillRect(s.x, s.y + offsetY, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  }
}

const MAX_PARTICLES = 700;

export class Particles {
  constructor() {
    this.p = [];
    this.pool = []; // wiederverwendbare Partikel-Objekte
    this.t = [];
    this.rings = [];
  }
  _spawn() {
    if (this.p.length >= MAX_PARTICLES * quality.particles) return null;
    const o = this.pool.pop() || {};
    this.p.push(o);
    return o;
  }
  burst(x, y, colors, n = 14, speed = 220, { gravity = 300, glow: glowy = true, life = 0.7, size = 3 } = {}) {
    const count = Math.max(1, Math.round(n * quality.particles));
    for (let i = 0; i < count; i++) {
      const o = this._spawn();
      if (!o) return;
      const a = Math.random() * TAU;
      const s = speed * rand(0.3, 1);
      o.x = x; o.y = y;
      o.vx = Math.cos(a) * s; o.vy = Math.sin(a) * s - speed * 0.2;
      o.life = life * rand(0.6, 1.2); o.max = life;
      o.r = size * rand(0.5, 1.3); o.g = gravity; o.glow = glowy;
      o.c = Array.isArray(colors) ? colors[i % colors.length] : colors;
    }
  }
  /** einzelnes Leuchtspur-Partikel */
  trail(x, y, color, { vx = 0, vy = 0, life = 0.5, size = 2.5, gravity = -20 } = {}) {
    if (quality.particles < 1 && Math.random() > quality.particles) return;
    const o = this._spawn();
    if (!o) return;
    o.x = x; o.y = y;
    o.vx = vx + rand(-15, 15); o.vy = vy + rand(-15, 15);
    o.life = life; o.max = life; o.r = size; o.g = gravity; o.glow = true; o.c = color;
  }
  /** Schockwelle */
  ring(x, y, color = '#ffe9a8', maxR = 60, life = 0.45, width = 4) {
    this.rings.push({ x, y, color, maxR, life, max: life, width });
  }
  text(x, y, str, color = '#fff', size = 26) {
    this.t.push({ x, y, str, color, size, life: 1, age: 0 });
  }
  update(dt) {
    const ps = this.p;
    let j = 0;
    const drag = 1 - dt * 1.5;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
      p.vx *= drag;
      p.life -= dt;
      if (p.life > 0) ps[j++] = p;
      else this.pool.push(p);
    }
    ps.length = j;
    for (const r of this.rings) r.life -= dt;
    compact(this.rings, (r) => r.life > 0);
    for (const t of this.t) {
      t.age += dt;
      t.y -= 45 * dt;
      t.life -= dt * 0.9;
    }
    compact(this.t, (t) => t.life > 0);
  }
  draw(ctx) {
    ctx.save();
    let mode = '';
    for (const p of this.p) {
      const a = Math.min(1, (p.life / p.max) * 1.6);
      const m = p.glow ? 'lighter' : 'source-over';
      if (m !== mode) { ctx.globalCompositeOperation = m; mode = m; }
      dot(ctx, p.x, p.y, p.r * (0.4 + 0.6 * a), p.c, a, p.glow ? 2.6 / (0.4 + 0.6 * a) : 0, 0.3);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const r of this.rings) {
      const k = 1 - r.life / r.max;
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width * (1 - k) + 0.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.maxR * (0.2 + 0.8 * Math.sqrt(k)), 0, TAU);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of this.t) {
      const sc = t.age < 0.15 ? 1.6 - (t.age / 0.15) * 0.6 : 1;
      ctx.globalAlpha = Math.min(1, t.life * 1.5);
      ctx.font = `700 ${Math.round(t.size * sc)}px Fredoka, system-ui, sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(20,0,40,0.6)';
      ctx.strokeText(t.str, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.str, t.x, t.y);
    }
    ctx.restore();
  }
}

export function magicSky(ctx, w, h, top = '#0d0826', bottom = '#3b1e6e') {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 4, [210, 200, 255], 0.35);
  ctx.fillStyle = '#f3efff';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,150,200,0.35)';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.22, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.3, r * 0.15, 0, TAU); ctx.fill();
}

/** Dunkler Rand – einmal pro Größe vorgezeichnet */
export function vignette(ctx, w, h, strength = 0.55, color = '10,0,25') {
  const key = `${Math.round(w)}x${Math.round(h)}|${strength}|${color}`;
  const layer = vignetteCache(key, () => {
    // halbe Auflösung reicht für einen weichen Verlauf
    const c = makeCanvas(w / 2, h / 2);
    const g = c.getContext('2d');
    if (!g) return c;
    g.scale(0.5, 0.5);
    const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    gr.addColorStop(0, `rgba(${color},0)`);
    gr.addColorStop(1, `rgba(${color},${strength})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    return c;
  });
  ctx.drawImage(layer, 0, 0, w, h);
}

/** Bildschirm-Blitz, z. B. rot bei Schaden */
export function flash(ctx, w, h, color, alpha) {
  if (alpha <= 0) return;
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}

export function shakeOffset(ctx, amount) {
  if (amount > 0) ctx.translate((Math.random() - 0.5) * amount, (Math.random() - 0.5) * amount);
}

export function hash(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Schloss-/Turm-Silhouette am unteren Rand */
export function castleSilhouette(ctx, w, baseY, color = '#140a2e', scroll = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  const seg = 70;
  const first = Math.floor(scroll / seg) - 1;
  for (let i = first; i * seg - scroll < w + seg; i++) {
    const x = i * seg - scroll;
    const r = hash(i);
    if (r > 0.72) {
      // Turm mit Spitzdach
      const th = 70 + hash(i + 9) * 70;
      ctx.lineTo(x + 18, baseY - 30);
      ctx.lineTo(x + 18, baseY - th);
      ctx.lineTo(x + 32, baseY - th - 38);
      ctx.lineTo(x + 46, baseY - th);
      ctx.lineTo(x + 46, baseY - 30);
    } else {
      const hh = 22 + r * 30;
      ctx.lineTo(x, baseY - hh);
      for (let k = 0; k < 4; k++) {
        ctx.lineTo(x + k * 17.5, baseY - hh - 7);
        ctx.lineTo(x + k * 17.5 + 9, baseY - hh - 7);
        ctx.lineTo(x + k * 17.5 + 9, baseY - hh);
        ctx.lineTo(x + (k + 1) * 17.5, baseY - hh);
      }
    }
  }
  ctx.lineTo(w, baseY + 400);
  ctx.lineTo(0, baseY + 400);
  ctx.closePath();
  ctx.fill();
  // erleuchtete Fenster
  ctx.fillStyle = 'rgba(255,210,120,0.8)';
  for (let i = first; i * seg - scroll < w + seg; i++) {
    if (hash(i + 3) > 0.55) ctx.fillRect(i * seg - scroll + 28, baseY - 18 - hash(i + 5) * 20, 4, 6);
  }
}
