// Gezeichnete Figuren – alles Vektor, keine Bilddateien nötig.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

export function drawPresent(ctx, x, y, s, color, ribbon = '#ffd84d', rot = 0, bow = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  rr(ctx, -s / 2, -s / 2, s, s, s * 0.12);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(-s / 2, s * 0.25, s, s * 0.25);
  ctx.fillStyle = ribbon;
  ctx.fillRect(-s * 0.08, -s / 2, s * 0.16, s);
  ctx.fillRect(-s / 2, -s * 0.08, s, s * 0.16);
  if (bow) {
    ctx.beginPath();
    ctx.ellipse(-s * 0.15, -s / 2 - s * 0.06, s * 0.16, s * 0.09, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(s * 0.15, -s / 2 - s * 0.06, s * 0.16, s * 0.09, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCoal(ctx, x, y, s, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  const pts = [[-0.5, -0.2], [-0.2, -0.5], [0.3, -0.45], [0.55, -0.05], [0.35, 0.45], [-0.15, 0.5], [-0.5, 0.25]];
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * s, py * s) : ctx.moveTo(px * s, py * s)));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#555';
  ctx.beginPath();
  ctx.arc(-s * 0.15, -s * 0.15, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStar(ctx, x, y, r, rot = 0, color = '#ffd84d') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Schlitten, (x,y) = Mitte der Ladefläche oben */
export function drawSled(ctx, x, y, w, squash = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + squash * 0.08, 1 - squash * 0.12);
  // Geschenke-Sack
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(-w * 0.12, -4, w * 0.28, 16, 0, Math.PI, 0);
  ctx.fill();
  // Kufen
  ctx.strokeStyle = '#ffd84d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 42);
  ctx.lineTo(w * 0.45, 42);
  ctx.quadraticCurveTo(w * 0.62, 42, w * 0.6, 26);
  ctx.moveTo(-w * 0.3, 30);
  ctx.lineTo(-w * 0.3, 42);
  ctx.moveTo(w * 0.25, 30);
  ctx.lineTo(w * 0.25, 42);
  ctx.stroke();
  // Körper
  ctx.fillStyle = '#d62828';
  rr(ctx, -w / 2, -2, w, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd84d';
  ctx.fillRect(-w / 2 + 6, 10, w - 12, 5);
  ctx.restore();
}

/** Rentier, (x,y) = Körpermitte; Füße liegen ca. 22px darunter */
export function drawReindeer(ctx, x, y, s, t, rot = 0, running = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  const leg = running ? Math.sin(t * 18) * 0.6 : 0.35;
  ctx.strokeStyle = '#5a3a1e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [lx, a] of [[-16, leg], [-8, -leg], [12, -leg], [20, leg]]) {
    ctx.beginPath();
    ctx.moveTo(lx, 6);
    ctx.lineTo(lx + Math.sin(a) * 12, 6 + Math.cos(a) * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8955a';
  ctx.beginPath();
  ctx.ellipse(2, 5, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e6d0';
  ctx.beginPath();
  ctx.arc(-28, -5, 5, 0, Math.PI * 2);
  ctx.fill();
  // Hals & Kopf
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.lineTo(30, -28);
  ctx.lineTo(40, -20);
  ctx.lineTo(28, 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(39, -26, 12, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Geweih
  ctx.strokeStyle = '#d9b38c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, -32); ctx.lineTo(28, -48);
  ctx.moveTo(31, -41); ctx.lineTo(22, -44);
  ctx.moveTo(38, -33); ctx.lineTo(41, -50);
  ctx.moveTo(40, -42); ctx.lineTo(48, -46);
  ctx.stroke();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(41, -29, 2, 0, Math.PI * 2);
  ctx.fill();
  // leuchtende Nase
  const glow = 0.6 + 0.4 * Math.sin(t * 6);
  ctx.fillStyle = `rgba(255,60,60,${0.4 * glow})`;
  ctx.beginPath();
  ctx.arc(50, -23, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff2d2d';
  ctx.beginPath();
  ctx.arc(50, -23, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Schneemann, (x,y) = unten Mitte, Höhe ca. 90*s */
export function drawSnowman(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#f4f8ff';
  ctx.strokeStyle = '#b8c8e0';
  ctx.lineWidth = 2;
  for (const [cy, r] of [[-18, 18], [-44, 13], [-65, 10]]) {
    ctx.beginPath();
    ctx.arc(0, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#222';
  for (const by of [-48, -40]) {
    ctx.beginPath();
    ctx.arc(0, by, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(-3.5, -68, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3.5, -68, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath();
  ctx.moveTo(0, -65); ctx.lineTo(9, -63); ctx.lineTo(0, -61);
  ctx.fill();
  // Schal
  ctx.fillStyle = '#d62828';
  ctx.fillRect(-11, -57, 22, 4);
  ctx.fillRect(4, -57, 4, 10);
  // Hut
  ctx.fillStyle = '#1d1d1d';
  ctx.fillRect(-11, -76, 22, 3);
  ctx.fillRect(-7, -88, 14, 12);
  ctx.restore();
}

/** Wichtel-Kopf, (x,y) = Gesichtsmitte */
export function drawElf(ctx, x, y, s, dizzy = false, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Ohren
  ctx.fillStyle = '#f2c3a0';
  ctx.beginPath();
  ctx.moveTo(-16, -2); ctx.lineTo(-28, -10); ctx.lineTo(-15, 6);
  ctx.moveTo(16, -2); ctx.lineTo(28, -10); ctx.lineTo(15, 6);
  ctx.fill();
  // Gesicht
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  // Mütze
  ctx.fillStyle = '#1f9d55';
  ctx.beginPath();
  ctx.moveTo(-19, -6);
  ctx.quadraticCurveTo(-6, -40, 14, -50);
  ctx.quadraticCurveTo(6, -30, 19, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(-20, -10, 40, 7);
  ctx.beginPath();
  ctx.arc(14, -50, 5, 0, Math.PI * 2);
  ctx.fill();
  // Augen
  ctx.strokeStyle = '#222';
  ctx.fillStyle = '#222';
  ctx.lineWidth = 2;
  if (dizzy) {
    for (const ex of [-7, 7]) {
      ctx.beginPath();
      ctx.moveTo(ex - 3, -1); ctx.lineTo(ex + 3, 5);
      ctx.moveTo(ex + 3, -1); ctx.lineTo(ex - 3, 5);
      ctx.stroke();
    }
    // kreisende Sterne
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + (i * Math.PI * 2) / 3;
      drawStar(ctx, Math.cos(a) * 22, -22 + Math.sin(a) * 6, 4);
    }
  } else {
    ctx.beginPath(); ctx.arc(-7, 2, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7, 2, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Wangen & Mund
  ctx.fillStyle = 'rgba(255,90,90,0.4)';
  ctx.beginPath(); ctx.arc(-11, 8, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(11, 8, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  if (dizzy) {
    ctx.arc(0, 12, 3, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.arc(0, 8, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

/** Rentier-Kopf von vorne (für die Schneeball-Schlacht) */
export function drawDeerHead(ctx, x, y, s, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#d9b38c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14); ctx.lineTo(-18, -40); ctx.moveTo(-14, -30); ctx.lineTo(-26, -34);
  ctx.moveTo(8, -14); ctx.lineTo(18, -40); ctx.moveTo(14, -30); ctx.lineTo(26, -34);
  ctx.stroke();
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath(); ctx.ellipse(-20, -8, 9, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20, -8, 9, 5, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8955a';
  ctx.beginPath(); ctx.ellipse(0, 10, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(-6, -4, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -4, 2.5, 0, Math.PI * 2); ctx.fill();
  const glow = 0.6 + 0.4 * Math.sin(t * 6);
  ctx.fillStyle = `rgba(255,60,60,${0.45 * glow})`;
  ctx.beginPath(); ctx.arc(0, 8, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff2d2d';
  ctx.beginPath(); ctx.arc(0, 8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawTree(ctx, x, y, h, color = '#1b5e3a') {
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(x - h * 0.05, y - h * 0.12, h * 0.1, h * 0.12);
  for (let i = 0; i < 3; i++) {
    const top = y - h * (0.35 + i * 0.25) - h * 0.15;
    const base = y - h * 0.1 - i * h * 0.22;
    const half = h * (0.32 - i * 0.07);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, top); ctx.lineTo(x + half, base); ctx.lineTo(x - half, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(x, top); ctx.lineTo(x + half * 0.35, top + (base - top) * 0.35); ctx.lineTo(x - half * 0.35, top + (base - top) * 0.35);
    ctx.closePath();
    ctx.fill();
  }
}

export function snowyBlock(ctx, x, y, w, h, color, ribbon = '#ffd84d') {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(x, y + h * 0.65, w, h * 0.35);
  ctx.fillStyle = ribbon;
  if (w > 14) ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
}
