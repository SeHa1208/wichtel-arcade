import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PHOTOS from '../gallery.json';
import { ASSET_BASE } from '../lib/assets.js';

const BASE = ASSET_BASE + 'gallery/';
const DURATION = 5500; // ms pro Bild
const FADE = 1000; // ms Überblendung
const KB_VARIANTS = 4; // verschiedene Zoom-/Schwenk-Bewegungen

function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let slideKey = 0;
const makeSlide = (idx) => ({ key: ++slideKey, idx, variant: Math.floor(Math.random() * KB_VARIANTS), leaving: false });

export default function Gallery() {
  const photos = useMemo(() => shuffled(PHOTOS), []);
  const n = photos.length;
  const [idx, setIdx] = useState(0);
  const [slides, setSlides] = useState(() => [makeSlide(0)]);
  const [playing, setPlaying] = useState(true);
  const [full, setFull] = useState(false);
  const [step, setStep] = useState(0); // zählt Wechsel, startet Timer + Fortschritt neu
  const touch = useRef(null);
  const idxRef = useRef(0);

  const go = (dir) => {
    const next = (idxRef.current + dir + n) % n;
    idxRef.current = next;
    setIdx(next);
    setSlides((s) => [...s.filter((x) => !x.leaving).map((x) => ({ ...x, leaving: true })), makeSlide(next)]);
    setStep((v) => v + 1);
  };

  // automatisch weiter
  useEffect(() => {
    if (!playing) return undefined;
    const id = setTimeout(() => go(1), DURATION);
    return () => clearTimeout(id);
  }, [playing, step]); // eslint-disable-line react-hooks/exhaustive-deps

  // ausgeblendete Bilder entfernen
  useEffect(() => {
    if (!slides.some((s) => s.leaving)) return undefined;
    const id = setTimeout(() => setSlides((s) => s.filter((x) => !x.leaving)), FADE + 50);
    return () => clearTimeout(id);
  }, [slides]);

  // nächstes Bild vorladen
  useEffect(() => {
    const img = new Image();
    img.src = BASE + photos[(idx + 1) % n].src;
  }, [idx, photos, n]);

  // Tastatur, Scrollsperre im Vollbild
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') setFull(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.classList.toggle('gallery-full-open', full);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('gallery-full-open');
    };
  }, [full]); // eslint-disable-line react-hooks/exhaustive-deps

  const onDown = (e) => { touch.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      const r = e.currentTarget.getBoundingClientRect();
      go(e.clientX - r.left < r.width / 3 ? -1 : 1);
    }
  };

  const stage = (
    <div className={'g-stage' + (full ? ' full' : '')}>
      <div className="g-frame" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (touch.current = null)}>
        {slides.map((s) => {
          const src = BASE + photos[s.idx].src;
          return (
            <div key={s.key} className={'g-slide ' + (s.leaving ? 'leaving' : 'entering')}>
              <img className="g-blur" src={src} alt="" aria-hidden="true" />
              <img className={'g-photo kb' + s.variant} src={src} alt="" draggable="false" />
            </div>
          );
        })}
        <div className="g-sparkles" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
        </div>
        <div className="g-progress">
          <span key={step} className={playing ? 'run' : ''} style={{ animationDuration: DURATION + 'ms' }} />
        </div>
        <div className="g-counter">{idx + 1} / {n}</div>
      </div>
      <div className="g-controls">
        <button className="g-btn" onClick={() => go(-1)} aria-label="Zurück">‹</button>
        <button className="g-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Abspielen'}>
          {playing ? '❚❚' : '▶'}
        </button>
        <button className="g-btn" onClick={() => go(1)} aria-label="Weiter">›</button>
        <button className="g-btn" onClick={() => setFull((f) => !f)} aria-label="Vollbild">{full ? '✕' : '⛶'}</button>
      </div>
    </div>
  );

  return (
    <div className="screen screen-in">
      <div className="card g-head">
        <h2>🖼 Galerie der Zauberer</h2>
        <p className="muted">Wischen oder tippen zum Blättern.</p>
      </div>
      {full ? createPortal(stage, document.body) : stage}
    </div>
  );
}
