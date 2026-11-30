// A Órbita: fechada é uma Pista (um traço por conta); aberta vira Maré (um tubo de água por conta).
// A passagem é uma coreografia no tempo: p vai de 0 (pista) a 1 (maré). O Nib não é desenhado aqui:
// o único Nib da página mergulha, e este arquivo só diz a ele onde (window.nookDive).
import { brandPaths, cursorMark } from './brand-marks';

export const ACCOUNTS = [
  { id: 'claude', name: 'Claude', color: '#d97757', left: 62, now: .5, renew: '20:20', out: '18:25' },
  { id: 'cursor', name: 'Cursor', color: '#b9bcc8', left: 41, now: .8, renew: 'dia 6', out: 'qui.' },
  { id: 'codex', name: 'Codex', color: '#9fb4d8', left: 12, now: .4, renew: 'sex.', out: 'qui.' },
];

const OPEN_SECONDS = 1.25, CLOSE_SECONDS = .6, DIVE_FROM = .18, SPLASH_AT = .62;
const clamp = v => Math.max(0, Math.min(1, v));
const span = (v, a, b) => clamp((v - a) / (b - a));
const inOut = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const out = v => 1 - Math.pow(1 - v, 3);
const back = v => 1 + 2.5 * Math.pow(v - 1, 3) + 1.5 * Math.pow(v - 1, 2);
const mix = (a, b, t) => a + (b - a) * t;
const fits = account => account.left >= 35;
const tone = left => left > 45 ? '#94d5b5' : left > 18 ? '#e6c18b' : '#ec9caa';
const mood = left => left > 18 ? 'idle' : left > 0 ? 'worried' : 'sleeping';
export const label = account => fits(account) ? account.renew : 'acaba ' + account.out;

// `options()` devolve o que a página decide a cada quadro: { open, side, state, pointed }.
export function startTide(canvas, options) {
  const c = canvas.getContext('2d');
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduce-motion');
  const logos = {};
  for (const id of ['claude', 'codex']) logos[id] = new Path2D(brandPaths[id]);
  // O logo do Cursor é escuro: pinta de branco uma vez.
  const cursor = new Image(), white = document.createElement('canvas');
  white.width = white.height = 48;
  cursor.onload = () => { const g = white.getContext('2d'); g.drawImage(cursor, 0, 0, 48, 48); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 48, 48); };
  cursor.src = cursorMark;

  let p = 0, last = 0, splashAt = -9, drops = [], raf = 0, W = 0, H = 0;
  const box = { w: 0, h: 0, S: 1 };
  const n = ACCOUNTS.length;
  const rest = { w: 14 + n * 20, h: 170 }, full = { w: n * 76, h: 214 };

  function frame(ms) {
    raf = requestAnimationFrame(frame);
    const t = ms / 1000, dt = Math.min(.05, t - last || .016);
    last = t;
    const view = canvas.getBoundingClientRect();
    if (!view.width || view.bottom < 0 || view.top > innerHeight) { if (p === 0) { window.nookDive = null; return; } }
    const { open, side, state, pointed } = options();
    const still = calm();
    const before = p;
    p = still ? Number(open) : clamp(p + (open ? dt / OPEN_SECONDS : -dt / CLOSE_SECONDS));

    // Mede tudo em unidades do desenho; S é a escala na tela.
    const S = view.width < 420 ? 1 : 1.25;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(view.width * dpr) || canvas.height !== Math.round(view.height * dpr)) {
      canvas.width = Math.round(view.width * dpr); canvas.height = Math.round(view.height * dpr);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, view.width, view.height);
    c.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    W = view.width / S; H = view.height / S;

    // d é a distância até a beirada: o lado esquerdo sai de graça.
    const X = d => side === 'right' ? W - d : d;
    const column = i => side === 'right' ? n - 1 - i : i;
    const grow = open ? back(span(p, 0, .34)) : inOut(span(p, 0, .6));
    const w = mix(rest.w, full.w, grow), h = mix(rest.h, full.h, grow);
    const cy = H / 2, top = cy - h / 2, bot = cy + h / 2, col = w / n;
    box.w = w; box.h = h; box.S = S;
    const bulge = still ? 0 : open
      ? Math.sin(Math.PI * span(p, 0, .45)) * 15 + Math.sin(p * 34) * 5 * span(p, .3, .45) * (1 - span(p, .45, .9))
      : -Math.sin(Math.PI * p) * 8;
    const worst = ACCOUNTS.reduce((a, b) => b.left < a.left ? b : a);
    const focus = ACCOUNTS.find(account => account.id === pointed) || worst;

    const shape = () => {
      const F = 16, R = Math.min(24, w / 2);
      c.beginPath(); c.moveTo(X(0), top); c.quadraticCurveTo(X(0), top + F, X(Math.min(F, w - R)), top + F); c.lineTo(X(w - R), top + F);
      c.quadraticCurveTo(X(w), top + F, X(w), top + F + R); c.quadraticCurveTo(X(w + bulge * 2), cy, X(w), bot - F - R);
      c.quadraticCurveTo(X(w), bot - F, X(w - R), bot - F); c.lineTo(X(Math.min(F, w - R)), bot - F); c.quadraticCurveTo(X(0), bot - F, X(0), bot); c.closePath();
    };
    const text = (value, d, y, size, color, family = 'Instrument', weight = 500) => {
      c.fillStyle = color; c.font = `${weight} ${size}px ${family}, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(value, X(d), y);
    };
    const logo = (id, d, y, size) => {
      const x = X(d) - size / 2;
      if (id === 'cursor') { c.drawImage(white, x, y - size / 2, size, size); return; }
      c.save(); c.translate(x, y - size / 2); c.scale(size / 24, size / 24); c.fillStyle = id === 'claude' ? '#d97757' : '#fff'; c.fill(logos[id]); c.restore();
    };

    c.save(); c.shadowColor = '#0009'; c.shadowBlur = 30; shape(); c.fillStyle = '#07080a'; c.fill(); c.restore();
    c.save(); shape(); c.clip();

    const morph = inOut(span(p, .14, .56)), since = t - splashAt;
    const slosh = still ? 0 : 2.2 + 13 * (1 - span(p, .5, 1)) * morph + (since > 0 ? 9 * Math.exp(-since * 2.6) : 0);
    let dive = null;

    ACCOUNTS.forEach((account, i) => {
      const k = column(i), ok = fits(account), tint = tone(ok ? 100 : account.left), mine = account === focus;
      // De onde sai: o traço da pista.
      const lx = 17 + k * 20, y0 = cy - rest.h / 2 + 48, y1 = cy + rest.h / 2 - 28;
      const end = ok ? 1 : account.now + (1 - account.now) * clamp(account.left / 40);
      const at = v => y0 + (y1 - y0) * v;
      // Onde chega: o tubo de água.
      const wy0 = cy - full.h / 2 + 88, wy1 = cy + full.h / 2 - 44, level = wy1 - (wy1 - wy0) * account.left / 100;
      const d0 = mix(lx - 3, k * col, morph), dw = mix(6, col, morph), mid = k * col + col / 2;

      c.globalAlpha = 1 - span(p, .1, .3); c.strokeStyle = '#ffffff1c'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(X(lx), y0); c.lineTo(X(lx), y1); c.stroke(); c.globalAlpha = 1;

      const surf = d => mix(at(account.now), level, morph) + (Math.sin(d * .075 + t * 3.1 + i * 2) + .5 * Math.sin(d * .16 - t * 4.3)) * slosh * morph * .75;
      const floor = mix(at(end), bot + 20, morph), rad = mix(3, 0, span(morph, 0, .5));
      c.beginPath(); c.moveTo(X(d0), floor - rad); c.lineTo(X(d0), surf(d0) + rad);
      c.quadraticCurveTo(X(d0), surf(d0), X(d0 + rad), surf(d0 + rad));
      for (let d = d0 + rad; d < d0 + dw - rad; d += 3) c.lineTo(X(d), surf(d));
      c.quadraticCurveTo(X(d0 + dw), surf(d0 + dw), X(d0 + dw), surf(d0 + dw) + rad); c.lineTo(X(d0 + dw), floor - rad);
      c.quadraticCurveTo(X(d0 + dw), floor, X(d0 + dw - rad), floor); c.lineTo(X(d0 + rad), floor); c.quadraticCurveTo(X(d0), floor, X(d0), floor - rad); c.closePath();
      c.globalAlpha = 1 - span(morph, .15, .85); c.fillStyle = tint; c.fill();
      c.globalAlpha = span(morph, 0, .6);
      const fill = c.createLinearGradient(0, level - 10, 0, bot);
      fill.addColorStop(0, account.color + (mine ? 'ee' : '88')); fill.addColorStop(1, account.color + '26');
      c.fillStyle = fill; c.fill();
      if (morph > .5) {
        c.strokeStyle = '#ffffff55'; c.lineWidth = 1.5; c.beginPath();
        for (let d = d0; d <= d0 + dw; d += 3) d === d0 ? c.moveTo(X(d), surf(d)) : c.lineTo(X(d), surf(d));
        c.stroke();
      }
      c.globalAlpha = 1;

      // Bolhas subindo enquanto enche.
      if (!still && p > .3) {
        for (let b = 0; b < 4; b++) {
          const cycle = (t * (.45 + b * .09) + b * .37 + i * .21) % 1;
          const by = bot - 18 - (bot - 18 - surf(d0 + dw / 2) - 8) * cycle, bx = d0 + dw * (.18 + .21 * b) + Math.sin(t * 3 + b) * 3;
          if (by > surf(bx) + 5) { c.globalAlpha = (1 - cycle) * (p < 1 ? .55 : .22); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.arc(X(bx), by, 1.5 + (b % 3), 0, 7); c.stroke(); }
        }
        c.globalAlpha = 1;
      }

      // O ponto do agora vira gota e some.
      c.globalAlpha = 1 - span(p, .12, .36); c.fillStyle = '#f3f1e9'; c.beginPath();
      c.arc(X(mix(lx, mid, morph)), mix(at(account.now), level, morph), 4 + morph * 5, 0, 7); c.fill(); c.globalAlpha = 1;

      // Logo e número chegam um de cada vez.
      const come = span(p, .34 + i * .07, .66 + i * .07), drop = (1 - back(come)) * -30;
      const iconX = mix(lx, mid, morph), iconY = mix(cy - rest.h / 2 + 30, cy - full.h / 2 + 32, morph) + (come > 0 && come < 1 ? drop * .35 : 0);
      // Com o agente em uso, o círculo atrás do primeiro logo respira (ou pisca em amarelo).
      if (i === 0 && state !== 'idle' && p < .3) {
        const wave = still ? .8 : (1 - Math.cos(t * 2 * Math.PI / (state === 'waiting' ? 1.1 : 2.2))) / 2;
        c.globalAlpha = (1 - span(p, 0, .3)) * (.2 + .7 * wave); c.fillStyle = state === 'waiting' ? '#ffd60a' : '#9eb9ee';
        c.beginPath(); c.arc(X(iconX), iconY, 9 + 2 * wave, 0, 7); c.fill(); c.globalAlpha = 1;
      }
      logo(account.id, iconX, iconY, mix(13, 17, morph));
      c.globalAlpha = span(come, 0, .5);
      text(Math.round(account.left * out(span(p, .3 + i * .05, .8 + i * .05))) + '%', mid, cy - full.h / 2 + 58 + drop, 24, '#f3f1e9', 'Bricolage', 800);
      c.globalAlpha = span(p, .72 + i * .05, .92 + i * .05);
      text(label(account), mid, bot - 31 + (1 - out(span(p, .72, 1))) * 8, 11.5, ok ? '#e8e5ee' : '#fff', 'Instrument', ok ? 500 : 700);
      c.globalAlpha = 1;
      if (mine) dive = { d: mid, y: Math.min(surf(mid) - 15, bot - 60), water: surf(mid), color: account.color };
    });

    // O mergulho: gotas e uma onda onde o Nib cai.
    if (open && before < SPLASH_AT && p >= SPLASH_AT && !still) {
      splashAt = t;
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI * (.12 + .76 * i / 13);
        drops.push({ d: dive.d + Math.cos(a) * 10, y: dive.water, vd: Math.cos(a) * (55 + (i % 3) * 30), vy: Math.sin(a) * (150 + (i % 4) * 35), born: t, color: dive.color, r: 1.6 + (i % 3) * .8 });
      }
    }
    drops = drops.filter(drop => t - drop.born < .75);
    for (const drop of drops) {
      const age = t - drop.born;
      c.globalAlpha = clamp(1 - age / .75); c.fillStyle = drop.color; c.beginPath(); c.arc(X(drop.d + drop.vd * age), drop.y + drop.vy * age + 520 * age * age, drop.r, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    const ripple = t - splashAt;
    if (ripple > 0 && ripple < .8) {
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.globalAlpha = .6 * (1 - ripple / .8);
      c.beginPath(); c.ellipse(X(dive.d), dive.water + 2, 8 + ripple * 44, 2 + ripple * 7, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
    }
    c.restore();

    // Avisa o Nib da página para onde mergulhar (em pontos da janela).
    const onScreen = view.bottom > innerHeight * .15 && view.top < innerHeight * .85;
    if (open && p >= DIVE_FROM && onScreen) {
      const bob = ripple > 0 && ripple < 1 ? Math.sin(ripple * 13) * 14 * Math.exp(-ripple * 4) : 0;
      window.nookDive = {
        x: view.left + X(dive.d) * S, y: view.top + (dive.y + bob) * S, size: 44 * S, focus: focus.id,
        mood: state === 'waiting' ? 'waiting' : mood(focus.left),
      };
    } else window.nookDive = null;
  }

  // Que conta está sob o ponteiro, ou `false` quando ele está fora da aba.
  function hit(clientX, clientY, side, open) {
    const view = canvas.getBoundingClientRect();
    const d = (side === 'right' ? view.right - clientX : clientX - view.left) / box.S;
    const y = (clientY - view.top) / box.S - H / 2;
    if (d > box.w + 18 || Math.abs(y) > box.h / 2 + 10) return false;
    if (!open || p < .8) return null;
    const k = Math.min(n - 1, Math.floor(d / (box.w / n)));
    return ACCOUNTS[side === 'right' ? n - 1 - k : k].id;
  }

  raf = requestAnimationFrame(frame);
  return { hit, stop() { cancelAnimationFrame(raf); window.nookDive = null; } };
}
