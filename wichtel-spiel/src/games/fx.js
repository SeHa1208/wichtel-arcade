// Gemeinsame Effekte: Sternenhimmel, magische Partikel, Leuchten, Schockwellen.

export const TAU = Math.PI * 2;
export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOutBack = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);

/** Weicher Lichtschein. color = [r,g,b] */
export function glow(ctx, x, y, r, color, alpha = 1) {
  if (r <= 0 || alpha <= 0) return;
  const [cr, cg, cb] = color;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${cr},${cg},${cb},${alpha})`);
  g.addColorStop(0.4, `rgba(${cr},${cg},${cb},${alpha * 0.35})`);
  g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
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
      if (p.y < -5) Object.assign(p, this.make(false));
    }
  }
  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.m) {
      const a = 0.35 + 0.35 * Math.sin(p.ph * 1.7);
      ctx.globalAlpha = a * 0.35;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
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

export class Particles {
  constructor() {
    this.p = [];
    this.t = [];
    this.rings = [];
  }
  burst(x, y, colors, n = 14, speed = 220, { gravity = 300, glow: glowy = true, life = 0.7, size = 3 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const s = speed * rand(0.3, 1);
      this.p.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.2,
        life: life * rand(0.6, 1.2), max: life, r: size * rand(0.5, 1.3), g: gravity, glow: glowy,
        c: Array.isArray(colors) ? colors[i % colors.length] : colors,
      });
    }
  }
  /** einzelnes Leuchtspur-Partikel */
  trail(x, y, color, { vx = 0, vy = 0, life = 0.5, size = 2.5, gravity = -20 } = {}) {
    this.p.push({ x, y, vx: vx + rand(-15, 15), vy: vy + rand(-15, 15), life, max: life, r: size, g: gravity, glow: true, c: color });
  }
  /** Schockwelle */
  ring(x, y, color = '#ffe9a8', maxR = 60, life = 0.45, width = 4) {
    this.rings.push({ x, y, color, maxR, life, max: life, width });
  }
  text(x, y, str, color = '#fff', size = 26) {
    this.t.push({ x, y, str, color, size, life: 1, age: 0 });
  }
  update(dt) {
    for (const p of this.p) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.g * dt;
      p.vx *= 1 - dt * 1.5;
      p.life -= dt;
    }
    this.p = this.p.filter((p) => p.life > 0);
    for (const r of this.rings) r.life -= dt;
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const t of this.t) {
      t.age += dt;
      t.y -= 45 * dt;
      t.life -= dt * 0.9;
    }
    this.t = this.t.filter((t) => t.life > 0);
  }
  draw(ctx) {
    ctx.save();
    for (const p of this.p) {
      const a = Math.min(1, (p.life / p.max) * 1.6);
      ctx.globalCompositeOperation = p.glow ? 'lighter' : 'source-over';
      ctx.fillStyle = p.c;
      if (p.glow) {
        ctx.globalAlpha = a * 0.3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.6, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, TAU);
      ctx.fill();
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

/** Dunkler Rand */
export function vignette(ctx, w, h, strength = 0.55, color = '10,0,25') {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(1, `rgba(${color},${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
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
