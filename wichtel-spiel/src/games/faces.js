// Gesichter der Freunde: werden einmal vorgeladen und als runde Bilder gezeichnet.
// Fehlt ein Bild oder lädt es nicht, liefern die Funktionen null und die Spiele
// zeichnen ihre normale Figur.
import { makeCanvas } from './fx.js';
import { ASSET_BASE } from '../lib/assets.js';

const BASE = ASSET_BASE + 'faces/';
const COUNT = 22;
const canLoad = typeof Image !== 'undefined';

function load(name) {
  if (!canLoad) return null;
  const img = new Image();
  img.decoding = 'async';
  img.src = BASE + name + '.webp';
  return img;
}

const faces = Array.from({ length: COUNT }, (_, i) => load('face' + String(i + 1).padStart(2, '0')));
const boss = load('boss'); // Endgegner im Zauber-Duell
const mage = load('mage'); // Ersatz, falls boss.webp (noch) nicht da ist
const ok = (img) => (img && img.complete && img.naturalWidth > 0 ? img : null);

/** Bild des Gesichts i (oder null, solange es nicht geladen ist). */
export const face = (i) => ok(faces[((i % COUNT) + COUNT) % COUNT]);
/** Gesicht des dunklen Magiers. */
export const mageFace = () => ok(boss) || ok(mage);

/** Zufällige Gesichter, möglichst ohne direkte Wiederholung. */
export function faceDeck() {
  let order = [], pos = 0;
  const shuffle = () => {
    order = Array.from({ length: COUNT }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    pos = 0;
  };
  shuffle();
  return () => {
    if (pos >= order.length) shuffle();
    return order[pos++];
  };
}

/** Rundes Gesicht mit Mittelpunkt (x,y) und Radius r zeichnen. */
export function drawFace(ctx, img, x, y, r, ring = null, ringWidth = 2) {
  if (!img) return false;
  ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
  if (ring) {
    ctx.strokeStyle = ring;
    ctx.lineWidth = ringWidth;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  return true;
}

// Geister-Variante: lila eingefärbt, einmal pro Bild vorberechnet
const tinted = new Map();
export function ghostFace(img) {
  if (!img) return null;
  let c = tinted.get(img);
  if (!c) {
    c = makeCanvas(128, 128);
    const g = c.getContext('2d');
    if (!g) return img;
    g.drawImage(img, 0, 0, 128, 128);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(110,40,190,0.16)';
    g.fillRect(0, 0, 128, 128);
    // weicher dunkler Rand, damit das Gesicht im Schatten "schwebt"
    const v = g.createRadialGradient(64, 64, 46, 64, 64, 64);
    v.addColorStop(0, 'rgba(18,8,32,0)');
    v.addColorStop(1, 'rgba(18,8,32,0.6)');
    g.fillStyle = v;
    g.fillRect(0, 0, 128, 128);
    tinted.set(img, c);
  }
  return c;
}
