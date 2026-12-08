// Gezeichnete Figuren für die Zauberwelt – reine Vektorgrafik.
import { TAU, glow } from './fx.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

export function drawStar(ctx, x, y, r, rot = 0, color = '#ffd84d', inner = 0.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * inner : r;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Kristall / Edelstein */
export function drawCrystal(ctx, x, y, s, rot = 0, color = '#c77dff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -s); ctx.lineTo(s * 0.6, -s * 0.2); ctx.lineTo(0, s); ctx.lineTo(-s * 0.6, -s * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, -s); ctx.lineTo(s * 0.18, -s * 0.2); ctx.lineTo(0, s * 0.5); ctx.lineTo(-s * 0.3, -s * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Gifttrank mit Totenkopf */
export function drawPoison(ctx, x, y, s, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#2b1a3a';
  ctx.fillRect(-s * 0.18, -s * 0.95, s * 0.36, s * 0.35);
  ctx.fillStyle = '#7a4a2a';
  ctx.fillRect(-s * 0.22, -s * 1.1, s * 0.44, s * 0.18);
  ctx.fillStyle = '#3ddc84';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.62, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(0, s * 0.1, s * 0.62, 0.1, Math.PI - 0.1);
  ctx.fill();
  // Totenkopf
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.arc(0, -s * 0.05, s * 0.26, 0, TAU);
  ctx.fill();
  ctx.fillRect(-s * 0.13, s * 0.1, s * 0.26, s * 0.14);
  ctx.fillStyle = '#1b5e3a';
  ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.06, s * 0.07, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.1, -s * 0.06, s * 0.07, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Hexenkessel, (x,y) = Mitte der Öffnung */
export function drawCauldron(ctx, x, y, w, liquid, t, squash = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + squash * 0.1, 1 - squash * 0.12);
  // Feuer
  for (let i = 0; i < 5; i++) {
    const fx = (i - 2) * w * 0.14;
    const fh = 14 + Math.sin(t * 14 + i * 2) * 5;
    ctx.fillStyle = i % 2 ? '#ff9f1c' : '#ff5e3a';
    ctx.beginPath();
    ctx.moveTo(fx - 8, w * 0.62);
    ctx.quadraticCurveTo(fx, w * 0.62 - fh * 2, fx + 8, w * 0.62);
    ctx.fill();
  }
  glow(ctx, 0, w * 0.6, w * 0.6, [255, 140, 40], 0.35);
  // Beine
  ctx.fillStyle = '#1a1424';
  ctx.fillRect(-w * 0.36, w * 0.38, 8, 16);
  ctx.fillRect(w * 0.36 - 8, w * 0.38, 8, 16);
  // Körper
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, '#2a2236');
  g.addColorStop(0.4, '#4a3f5c');
  g.addColorStop(1, '#1a1424');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, w * 0.18, w * 0.5, w * 0.38, 0, 0, TAU);
  ctx.fill();
  // Trank-Oberfläche
  const [lr, lg, lb] = liquid;
  glow(ctx, 0, -2, w * 0.7, liquid, 0.35);
  ctx.fillStyle = `rgb(${lr},${lg},${lb})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.43, 9, 0, 0, TAU);
  ctx.fill();
  // Blasen
  ctx.fillStyle = `rgba(255,255,255,0.5)`;
  for (let i = 0; i < 4; i++) {
    const bx = Math.sin(t * 1.7 + i * 2.3) * w * 0.3;
    const br = 2 + ((t * 2 + i * 0.37) % 1) * 4;
    ctx.beginPath();
    ctx.arc(bx, -1, br, 0, TAU);
    ctx.fill();
  }
  // Rand
  ctx.strokeStyle = '#5c5070';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.47, 11, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** Zauberbuch (Seitenansicht liegend) */
export function drawBook(ctx, x, y, w, h, color) {
  rr(ctx, x, y, w, h, 4);
  ctx.fillStyle = color;
  ctx.fill();
  // Seiten
  ctx.fillStyle = '#f3e6c4';
  ctx.fillRect(x + 6, y + h - 7, w - 12, 4);
  // Schatten unten
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x, y + h * 0.62, w, h * 0.12);
  // Goldbänder
  ctx.fillStyle = '#e8c15a';
  if (w > 30) {
    ctx.fillRect(x + 8, y + 3, 4, h - 10);
    ctx.fillRect(x + w - 12, y + 3, 4, h - 10);
  }
  if (w > 60) {
    ctx.fillStyle = 'rgba(232,193,90,0.8)';
    ctx.fillRect(x + w / 2 - w * 0.18, y + h * 0.3, w * 0.36, 3);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.3 + 1.5, 3.5, 0, TAU);
    ctx.fill();
  }
}

/** Schwebende Kerze, (x,y) = Flamme */
export function drawCandle(ctx, x, y, h, t, seed = 0) {
  const fl = Math.sin(t * 9 + seed) * 1.5;
  glow(ctx, x, y, 34, [255, 190, 90], 0.45 + 0.1 * Math.sin(t * 7 + seed));
  ctx.fillStyle = '#f1e7d0';
  ctx.fillRect(x - 5, y + 5, 10, h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x + 1, y + 5, 4, h);
  ctx.fillStyle = '#ffb23e';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 4);
  ctx.quadraticCurveTo(x + fl, y - 14, x + 4, y + 4);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 1.8, 4, 0, 0, TAU);
  ctx.fill();
}

/** Irrlicht */
export function drawWisp(ctx, x, y, r, color, t, seed = 0, face = null) {
  const pulse = 1 + 0.15 * Math.sin(t * 6 + seed);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, r * 4 * pulse, color, 0.5);
  glow(ctx, x, y, r * 1.6, color, 0.9);
  if (face) {
    ctx.globalCompositeOperation = 'source-over';
    const fr = r * 2.8 * (1 + 0.05 * Math.sin(t * 6 + seed));
    ctx.drawImage(face, x - fr, y - fr, fr * 2, fr * 2);
    ctx.strokeStyle = `rgba(${color[0]},${color[1]},${color[2]},0.9)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, fr, 0, TAU);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.5 * pulse, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Laterne, (x,y) = Mitte */
export function drawLantern(ctx, x, y, s, level, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  glow(ctx, 0, 0, 40 + level * 30, [140, 255, 200], 0.25 + Math.min(0.5, level * 0.05));
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -30, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#2a1e14';
  ctx.fillRect(-16, -24, 32, 6);
  ctx.fillRect(-16, 20, 32, 6);
  ctx.fillStyle = `rgba(150,255,210,${0.25 + Math.min(0.6, level * 0.06)})`;
  ctx.fillRect(-13, -18, 26, 38);
  ctx.strokeStyle = '#2a1e14';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-13, -18, 26, 38);
  ctx.beginPath();
  ctx.moveTo(0, -18); ctx.lineTo(0, 20);
  ctx.stroke();
  ctx.restore();
}

/** Zauberer auf dem Besen, (x,y) = Körpermitte */
export function drawBroomRider(ctx, x, y, rot, t, blink = false, face = null) {
  if (blink && Math.floor(t * 14) % 2 === 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  // Besenstiel
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, 12); ctx.lineTo(36, 8);
  ctx.stroke();
  // Reisig
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-30, 12); ctx.lineTo(-56, 2); ctx.lineTo(-60, 14); ctx.lineTo(-56, 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a8761e';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-32, 12); ctx.lineTo(-57, 5 + i * 6);
    ctx.stroke();
  }
  // Schal (weht)
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(2, -14);
  for (let i = 1; i <= 4; i++) ctx.lineTo(2 - i * 9, -14 + Math.sin(t * 12 - i) * 4 + i * 1.5);
  ctx.stroke();
  // Umhang/Körper
  ctx.fillStyle = '#4b2a8a';
  ctx.beginPath();
  ctx.moveTo(-12, 10); ctx.lineTo(6, -16); ctx.lineTo(16, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a1f6e';
  ctx.beginPath();
  ctx.moveTo(-12, 10); ctx.lineTo(-24 + Math.sin(t * 10) * 3, 4); ctx.lineTo(-4, -6);
  ctx.closePath();
  ctx.fill();
  // Kopf
  if (face) {
    // großer Kopf (Wackelkopf-Stil), Hut sitzt oben drauf
    ctx.save();
    ctx.rotate(-rot * 0.6); // Gesicht bleibt eher aufrecht
    ctx.drawImage(face, 8 - 24, -30 - 24, 48, 48);
    ctx.strokeStyle = '#2a1650';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, -30, 24, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#4b2a8a';
    ctx.beginPath();
    ctx.ellipse(8, -51, 24, 5, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -52); ctx.lineTo(22, -52); ctx.lineTo(-2, -86);
    ctx.closePath();
    ctx.fill();
    drawStar(ctx, 6, -63, 4.5, 0, '#ffd84d');
    ctx.restore();
  } else {
    ctx.fillStyle = '#f2c3a0';
    ctx.beginPath();
    ctx.arc(8, -20, 7, 0, TAU);
    ctx.fill();
    // Hut
    ctx.fillStyle = '#4b2a8a';
    ctx.beginPath();
    ctx.moveTo(-2, -24); ctx.lineTo(19, -24); ctx.lineTo(0, -46);
    ctx.closePath();
    ctx.fill();
    drawStar(ctx, 6, -31, 3, 0, '#ffd84d');
  }
  ctx.restore();
}

/** Fledermaus */
export function drawBat(ctx, x, y, s, t) {
  const flap = Math.sin(t * 18);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#1b1028';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dir * 14, -14 * flap - 4, dir * 26, -8 * flap);
    ctx.lineTo(dir * 20, 2);
    ctx.lineTo(dir * 14, -1);
    ctx.lineTo(dir * 8, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 9, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-5, -6); ctx.lineTo(-4, -13); ctx.lineTo(-1, -7);
  ctx.moveTo(5, -6); ctx.lineTo(4, -13); ctx.lineTo(1, -7);
  ctx.fill();
  ctx.fillStyle = '#ff4d4d';
  ctx.beginPath(); ctx.arc(-2.5, -2, 1.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(2.5, -2, 1.5, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Schattenwesen */
export function drawShade(ctx, x, y, s, t, dissolve = 0, face = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (face) ctx.scale(1.35, 1.35); // größerer Geist, damit das Gesicht gut zu sehen ist
  ctx.globalAlpha = 1 - dissolve;
  glow(ctx, 0, 0, 70, [120, 40, 200], 0.35);
  ctx.fillStyle = '#120820';
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.bezierCurveTo(-30, -45, 30, -45, 30, 0);
  for (let i = 0; i <= 6; i++) {
    const px = 30 - i * 10;
    const py = 30 + Math.sin(t * 6 + i) * 6 + (i % 2 ? -8 : 0);
    ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,90,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (face) {
    // Gesicht im Schatten, leicht wabernd
    const fr = 24 + Math.sin(t * 4) * 0.8;
    ctx.drawImage(face, -fr, -12 - fr, fr * 2, fr * 2);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(170,90,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -12, fr, 0, TAU);
    ctx.stroke();
    ctx.restore();
    return;
  }
  // Augen
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, -10, -10, 12, [255, 60, 90], 0.9);
  glow(ctx, 10, -10, 12, [255, 60, 90], 0.9);
  ctx.fillStyle = '#ffd0d8';
  ctx.beginPath(); ctx.ellipse(-10, -10, 3.5, 2, 0.3, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, -10, 3.5, 2, -0.3, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Dunkler Magier mit Kapuze, (x,y) = Kopf */
export function drawDarkMage(ctx, x, y, s, t, hit = 0, casting = 0, face = null) {
  ctx.save();
  ctx.translate(x + (hit > 0 ? Math.sin(hit * 60) * 6 : 0), y);
  ctx.scale(s, s);
  // Umhang
  const g = ctx.createLinearGradient(0, -20, 0, 90);
  g.addColorStop(0, '#2a1446');
  g.addColorStop(1, '#0c0618');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(-30, 0, -46, 90);
  for (let i = 0; i <= 6; i++) ctx.lineTo(-46 + i * 15.3, 90 + Math.sin(t * 4 + i) * 4);
  ctx.quadraticCurveTo(30, 0, 0, -30);
  ctx.fill();
  // Kapuze
  ctx.fillStyle = '#1e0f36';
  ctx.save();
  if (face) { ctx.translate(0, -6); ctx.scale(1.75, 1.65); } // größere Kapuze für das Gesicht
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.quadraticCurveTo(-26, -20, -20, 12);
  ctx.quadraticCurveTo(0, 18, 20, 12);
  ctx.quadraticCurveTo(26, -20, 0, -38);
  ctx.fill();
  ctx.restore();
  if (face) {
    // Gesicht in der Kapuze
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -8, 30, 34, 0, 0, TAU);
    ctx.clip();
    ctx.drawImage(face, -35, -43, 70, 70);
    ctx.restore();
    ctx.strokeStyle = '#1e0f36';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -8, 30, 34, 0, 0, TAU);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, -8, 50, [190, 90, 255], 0.15 + casting * 0.3);
    ctx.globalCompositeOperation = 'source-over';
  } else {
    ctx.fillStyle = '#05020b';
    ctx.beginPath();
    ctx.ellipse(0, -2, 13, 14, 0, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    const eye = hit > 0 ? [255, 255, 255] : [190, 90, 255];
    glow(ctx, -5, -4, 9, eye, 0.9);
    glow(ctx, 5, -4, 9, eye, 0.9);
    ctx.globalCompositeOperation = 'source-over';
  }
  // Stab
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -30); ctx.lineTo(36, 80);
  ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 30, -36, 18 + casting * 30, [190, 90, 255], 0.6 + casting * 0.4);
  ctx.globalCompositeOperation = 'source-over';
  drawCrystal(ctx, 30, -36, 8, 0, '#b388ff');
  if (hit > 0) {
    ctx.globalAlpha = Math.min(1, hit * 3);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(0, 20, 50, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Magischer Kreis mit Runen (dekorativ) */
export function drawMagicCircle(ctx, x, y, r, t, color = 'rgba(255,215,130,0.5)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, TAU); ctx.stroke();
  ctx.rotate(t * 0.3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(0, -r * 0.93);
    ctx.beginPath();
    ctx.moveTo(-3, -3); ctx.lineTo(3, 3);
    ctx.moveTo(3, -3); ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.rotate(-t * 0.6);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const a2 = ((i + 2) / 6) * TAU;
    ctx.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
    ctx.lineTo(Math.cos(a2) * r * 0.86, Math.sin(a2) * r * 0.86);
  }
  ctx.globalAlpha = 0.5;
  ctx.stroke();
  ctx.restore();
}

/** Baumsilhouette (Nadelbaum) */
export function drawPine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  for (let i = 1; i <= 4; i++) {
    const yy = y - h + (h * i) / 4.4;
    const half = h * 0.1 + i * h * 0.07;
    ctx.lineTo(x + half, yy);
    ctx.lineTo(x + half * 0.45, yy);
  }
  ctx.lineTo(x + h * 0.04, y);
  ctx.lineTo(x - h * 0.04, y);
  for (let i = 4; i >= 1; i--) {
    const yy = y - h + (h * i) / 4.4;
    const half = h * 0.1 + i * h * 0.07;
    ctx.lineTo(x - half * 0.45, yy);
    ctx.lineTo(x - half, yy);
  }
  ctx.closePath();
  ctx.fill();
}
