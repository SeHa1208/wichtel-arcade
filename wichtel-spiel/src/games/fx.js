// Gemeinsame Effekte: Schneefall, Partikel, schwebende Texte, Himmel.

export class SnowField {
  constructor(n, w, h, speed = 1) {
    this.n = n;
    this.speed = speed;
    this.resize(w, h);
  }
  resize(w, h) {
    this.w = w;
    this.h = h;
    this.f = Array.from({ length: this.n }, () => this.make(true));
  }
  make(anywhere) {
    return {
      x: Math.random() * this.w,
      y: anywhere ? Math.random() * this.h : -5,
      r: 1 + Math.random() * 2.5,
      vy: 20 + Math.random() * 40,
      ph: Math.random() * 6,
    };
  }
  update(dt) {
    for (const p of this.f) {
      p.y += p.vy * dt * this.speed;
      p.ph += dt;
      p.x += Math.sin(p.ph) * 12 * dt;
      if (p.y > this.h + 5) Object.assign(p, this.make(false));
    }
  }
  draw(ctx) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    for (const p of this.f) {
      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

export class Particles {
  constructor() {
    this.p = [];
    this.t = [];
  }
  burst(x, y, colors, n = 14, speed = 220) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random() * 0.7);
      this.p.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 80,
        life: 0.5 + Math.random() * 0.5,
        r: 2 + Math.random() * 3,
        c: Array.isArray(colors) ? colors[i % colors.length] : colors,
      });
    }
  }
  text(x, y, str, color = '#fff', size = 26) {
    this.t.push({ x, y, str, color, size, life: 1 });
  }
  update(dt) {
    for (const p of this.p) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
    }
    this.p = this.p.filter((p) => p.life > 0);
    for (const t of this.t) {
      t.y -= 50 * dt;
      t.life -= dt * 0.9;
    }
    this.t = this.t.filter((t) => t.life > 0);
  }
  draw(ctx) {
    for (const p of this.p) {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of this.t) {
      ctx.globalAlpha = Math.min(1, t.life * 1.5);
      ctx.font = `700 ${t.size}px Fredoka, system-ui, sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.strokeText(t.str, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.str, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}

export function nightSky(ctx, w, h, top = '#0b1a3a', bottom = '#2c4f86') {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 3);
  g.addColorStop(0, 'rgba(255,250,220,0.35)');
  g.addColorStop(1, 'rgba(255,250,220,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function shakeOffset(ctx, amount) {
  if (amount > 0) ctx.translate((Math.random() - 0.5) * amount, (Math.random() - 0.5) * amount);
}

// Deterministische Pseudo-Zufallszahl 0..1 für wiederholbare Kulissen
export function hash(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
