import { MoteField, StarSky, Particles, magicSky, shakeOffset, glow, flash, vignette, rand, TAU, makeLayer, compact } from './fx.js';
import { drawDarkMage, drawMagicCircle } from './draw.js';
import { mageFace } from './faces.js';

const DIRS = {
  up: { ang: -Math.PI / 2, color: [110, 195, 255], css: '#6ec3ff' },
  right: { ang: 0, color: [255, 170, 70], css: '#ffaa46' },
  down: { ang: Math.PI / 2, color: [110, 255, 160], css: '#6eff9f' },
  left: { ang: Math.PI, color: [255, 110, 200], css: '#ff6ec8' },
};
const KEYS = Object.keys(DIRS);

export default {
  id: 'duel',
  title: 'Zauber-Duell',
  emoji: '⚔️',
  howto: 'Der dunkle Magier wirft Zauberkugeln mit Pfeilen. Wische in Pfeilrichtung, um die vorderste Kugel zurückzuschleudern. Falsche Richtung oder zu langsam kostet ein Leben.',
  story: 'Das letzte Siegel wird von einem dunklen Magier bewacht. Schleudere mindestens {target} seiner Zauber zurück und brich den Bann!',
  target: 18,

  create(api) {
    let W = api.w, H = api.h;
    const motes = new MoteField(25, W, H, ['#d6b8ff', '#ffb3f0']);
    const sky = new StarSky(60, W, H, 0.5);
    const fx = new Particles();
    let orbs = [], back = [], t = 0, score = 0, lives = 3, over = false, shake = 0, red = 0, combo = 0;
    let nextCast = 1.2, casting = 0, mageHit = 0, shieldPulse = 0, swipe = null;
    const hearts = () => '💜'.repeat(lives) + '🖤'.repeat(3 - lives);
    // Himmel + Arena-Boden einmal vorzeichnen
    let bg;
    const buildBg = () => {
      bg = makeLayer(W, H, (c, w, h) => {
        magicSky(c, w, h, '#0a0418', '#2a0f3a');
        const fg = c.createLinearGradient(0, h * 0.55, 0, h);
        fg.addColorStop(0, 'rgba(40,20,60,0)');
        fg.addColorStop(1, 'rgba(60,30,90,0.6)');
        c.fillStyle = fg;
        c.fillRect(0, h * 0.55, w, h * 0.45);
      });
    };
    buildBg();
    api.setScore(0);
    api.setHud(hearts());

    const mage = () => ({ x: W / 2, y: H * 0.17 });
    const player = () => ({ x: W / 2, y: H * 0.86 });

    function cast() {
      const m = mage();
      const dir = KEYS[Math.floor(Math.random() * KEYS.length)];
      const T = Math.max(1.0, 2.3 - t * 0.03);
      orbs.push({ dir, p: 0, T, sx: m.x + 30 * 0.9, sy: m.y - 30, curve: rand(-1, 1) * W * 0.25, spin: Math.random() * TAU });
      casting = 1;
      fx.ring(m.x + 27, m.y - 32, DIRS[dir].css, 50, 0.4, 4);
    }

    const orbPos = (o) => {
      const pl = player();
      const k = o.p;
      return [o.sx + (pl.x - o.sx) * k + Math.sin(k * Math.PI) * o.curve, o.sy + (pl.y - 40 - o.sy) * k];
    };

    function hurt(x, y, msg) {
      lives--;
      combo = 0;
      shake = 0.45;
      red = 0.7;
      fx.burst(x, y, ['#ff5a6e', '#ffd0d8', '#7b3fe4'], 26, 280);
      fx.ring(player().x, player().y - 20, '#ff5a6e', 110, 0.5, 6);
      fx.text(player().x, player().y - 90, msg, '#ff8a99', 26);
      api.setHud(hearts());
      api.hitStop(0.12);
      navigator.vibrate?.(160);
      if (lives <= 0) { over = true; api.end(score); }
    }

    function onSwipe(dir) {
      if (over || !orbs.length) return;
      // vorderste Kugel = die am weitesten geflogene
      let o = orbs[0];
      for (const q of orbs) if (q.p > o.p) o = q;
      const [x, y] = orbPos(o);
      orbs = orbs.filter((q) => q !== o);
      if (dir === o.dir) {
        combo++;
        shieldPulse = 1;
        back.push({ x, y, dir: o.dir, p: 0, sx: x, sy: y });
        fx.burst(x, y, [DIRS[o.dir].css, '#ffffff'], 18, 240);
        fx.ring(x, y, DIRS[o.dir].css, 70, 0.4, 5);
        if (combo >= 3) fx.text(x, y - 40, `Serie ×${combo}`, '#ffd84d', 22);
        api.hitStop(0.05);
        navigator.vibrate?.(25);
      } else {
        hurt(x, y, 'Falsche Richtung!');
      }
    }

    function drawOrb(ctx, x, y, dir, scale, spin) {
      const d = DIRS[dir];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, x, y, 46 * scale, d.color, 0.7);
      ctx.restore();
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = d.css;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24, spin, spin + Math.PI * 1.2);
      ctx.stroke();
      ctx.rotate(d.ang);
      ctx.fillStyle = '#1a0b2e';
      ctx.beginPath();
      ctx.moveTo(13, 0); ctx.lineTo(-2, -11); ctx.lineTo(-2, -5); ctx.lineTo(-12, -5);
      ctx.lineTo(-12, 5); ctx.lineTo(-2, 5); ctx.lineTo(-2, 11);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    return {
      debug: () => {
        let f = null;
        for (const o of orbs) if (!f || o.p > f.p) f = o;
        return f && { dir: f.dir, p: f.p };
      },
      resize(w, h) { W = w; H = h; motes.resize(w, h); sky.resize(w, h); buildBg(); },
      pointer(x, y, type) {
        if (type === 'down') swipe = { x, y, done: false };
        else if (type === 'move' && swipe && !swipe.done) {
          const dx = x - swipe.x, dy = y - swipe.y;
          if (Math.hypot(dx, dy) > 40) {
            swipe.done = true;
            onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
          }
        } else if (type === 'up' && swipe) {
          if (!swipe.done) {
            const dx = x - swipe.x, dy = y - swipe.y;
            if (Math.hypot(dx, dy) > 20) onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
          }
          swipe = null;
        }
      },
      update(dt) {
        t += dt;
        motes.update(dt);
        fx.update(dt);
        shake = Math.max(0, shake - dt);
        red = Math.max(0, red - dt * 2);
        casting = Math.max(0, casting - dt * 2.5);
        mageHit = Math.max(0, mageHit - dt * 2);
        shieldPulse = Math.max(0, shieldPulse - dt * 3);
        if (!over) {
          nextCast -= dt;
          if (nextCast <= 0) {
            cast();
            const T = Math.max(1.0, 2.3 - t * 0.03);
            nextCast = T * rand(0.55, 0.95);
          }
        }
        for (const o of orbs) {
          o.p += dt / o.T;
          o.spin += dt * 6;
          const [x, y] = orbPos(o);
          if (Math.random() < 0.6) fx.trail(x, y, DIRS[o.dir].css, { life: 0.35, size: 2.2 });
          if (o.p >= 1 && !o.gone) {
            o.gone = true;
            if (!over) hurt(x, y, 'Getroffen!');
          }
        }
        compact(orbs, (o) => !o.gone);
        const m = mage();
        for (const b of back) {
          b.p += dt / 0.35;
          const x = b.sx + (m.x - b.sx) * b.p, y = b.sy + (m.y + 10 - b.sy) * b.p;
          fx.trail(x, y, DIRS[b.dir].css, { life: 0.3, size: 3 });
          if (b.p >= 1 && !b.done) {
            b.done = true;
            score++;
            api.setScore(score);
            mageHit = 1;
            shake = Math.max(shake, 0.15);
            fx.burst(m.x, m.y + 10, [DIRS[b.dir].css, '#ffffff', '#b388ff'], 24, 260);
            fx.ring(m.x, m.y + 10, '#ffffff', 90, 0.45, 5);
            fx.text(m.x + 50, m.y - 10, '+1', '#ffffff', 26);
          }
        }
        compact(back, (b) => !b.done);
      },
      draw(ctx) {
        ctx.save();
        shakeOffset(ctx, shake * 40);
        ctx.drawImage(bg, 0, 0, W, H);
        sky.draw(ctx, t);
        motes.draw(ctx);
        const m = mage();
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glow(ctx, m.x, m.y + 30, 160, [120, 40, 200], 0.3 + casting * 0.3);
        ctx.restore();
        drawDarkMage(ctx, m.x, m.y + Math.sin(t * 2) * 6, 0.9, t, mageHit, casting, mageFace());
        // Spieler-Schild
        const pl = player();
        drawMagicCircle(ctx, pl.x, pl.y, 70 + shieldPulse * 12, t, `rgba(255,215,130,${0.4 + shieldPulse * 0.5})`);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glow(ctx, pl.x, pl.y - 20, 110, [255, 210, 120], 0.2 + shieldPulse * 0.5);
        ctx.restore();
        // Kugeln (vorderste hervorheben)
        let front = null;
        for (const o of orbs) if (!front || o.p > front.p) front = o;
        for (const o of orbs) {
          const [x, y] = orbPos(o);
          drawOrb(ctx, x, y, o.dir, 0.6 + o.p * 0.75, o.spin);
          if (o === front) {
            ctx.strokeStyle = `rgba(255,255,255,${0.5 + 0.3 * Math.sin(t * 12)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, 32 * (0.6 + o.p * 0.75), 0, TAU);
            ctx.stroke();
          }
        }
        for (const b of back) {
          const x = b.sx + (m.x - b.sx) * b.p, y = b.sy + (m.y + 10 - b.sy) * b.p;
          drawOrb(ctx, x, y, b.dir, 1.2 - b.p * 0.6, t * 10);
        }
        fx.draw(ctx);
        vignette(ctx, W, H, 0.55);
        flash(ctx, W, H, '#ff2040', red * 0.3);
        ctx.restore();
      },
    };
  },
};
