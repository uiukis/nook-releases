// A Órbita como os apps a desenham. Fechada: uma Pista por conta, o traço grosso para a janela curta e o fino para a
// longa, cheios conforme quanto resta. Aberta: uma Maré, um tubo por conta, que se divide em dois sob o ponteiro.
// Dá para arrastar a aba como uma gota; ao soltar, ela vai para a lateral mais próxima, na altura em que ficou. Com o agente em ação, a Correnteza anima o traço.
// O Nib não é desenhado aqui: o único Nib da página vem quando é chamado, e este arquivo só diz onde (window.nookDive).
import { brandPaths, cursorMark } from './brand-marks';

export const ACCOUNTS = [
  { id: 'claude', name: 'Claude', color: '#d97757', short: { title: '5 h', left: 62, label: '20:20' }, long: { title: 'Semana', left: 18, label: 'sex.' } },
  { id: 'cursor', name: 'Cursor', color: '#b9bcc8', short: { title: 'Auto', left: 41, label: 'dia 6' }, long: { title: 'API', left: 0, label: 'dia 6' } },
  { id: 'codex', name: 'Codex', color: '#9fb4d8', short: { title: '5 h', left: 12, label: 'acaba 18:25' }, long: { title: 'Semana', left: 54, label: 'sex.' } },
];
export const caption = window => window.left === 0 ? 'volta ' + window.label : window.label;

const CROSS_SECONDS = 1.1, OPEN_SECONDS = 1.25, CLOSE_SECONDS = .6, DIVE_FROM = .18, SPLASH_AT = .62, HOP_SECONDS = .48, FLIGHT_SECONDS = .45;
const TUBE = 86, SPLIT = 52, OPEN_HEIGHT = 232, REST_HEIGHT = 170, NECK = 70;
const STATE = { working: '#4fb4ff', waiting: '#ffd60a', done: '#6fe3a5', error: '#ff6b6b' };
const STATE_SECONDS = { done: 3.4, error: 5 };
const clamp = v => Math.max(0, Math.min(1, v));
const span = (v, a, b) => clamp((v - a) / (b - a));
const inOut = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const out = v => 1 - Math.pow(1 - v, 3);
const back = v => 1 + 2.5 * Math.pow(v - 1, 3) + 1.5 * Math.pow(v - 1, 2);
const mix = (a, b, t) => a + (b - a) * t;
const tone = left => left > 45 ? '#3ee08f' : left > 18 ? '#ffc23d' : '#ff5c6c';
const mood = left => left > 18 ? 'idle' : left > 0 ? 'worried' : 'sleeping';
const level = left => {
  const low = OPEN_HEIGHT / 2 - 46, high = -OPEN_HEIGHT / 2 + 78;
  return left === 0 ? OPEN_HEIGHT / 2 + 14 : low - (low - high) * left / 100;
};

// `options()` devolve o que a página decide a cada quadro: { keep, side, state }; `moved(side)` avisa a troca de lado.
export function startTide(canvas, options, moved) {
  const c = canvas.getContext('2d');
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduce-motion');
  const logos = {};
  for (const id of ['claude', 'codex']) logos[id] = new Path2D(brandPaths[id]);
  // O logo do Cursor é escuro: pinta de branco uma vez.
  const cursor = new Image(), white = document.createElement('canvas');
  white.width = white.height = 48;
  cursor.onload = () => { const g = white.getContext('2d'); g.drawImage(cursor, 0, 0, 48, 48); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 48, 48); };
  cursor.src = cursorMark;

  // Fechada, cada conta tem uma coluna da mesma largura.
  // Em uso, a coluna da conta alarga: vira uma mini maré.
  const CELL = 32, WIDE = 42;
  const n = ACCOUNTS.length;
  let restWidth = 12 + n * CELL;
  let raf = 0, p = 0, last = 0, W = 0, H = 0, S = 1;
  let hover = false, pointed = null, pointedLong = false, widen = ACCOUNTS.map(() => 0);
  let height = .5, press = null, drag = null, flight = null, ripple = null, crossing = null;
  let splashAt = -9, drops = [], nibAt = null, hop = null, aimed = '';
  let seenState = null, stateSince = 0;
  const box = { w: restWidth, h: REST_HEIGHT, cy: 0 };

  const view = () => canvas.getBoundingClientRect();
  const side = () => options().side;
  const column = i => side() === 'right' ? n - 1 - i : i;
  const widths = () => ACCOUNTS.map((_, i) => TUBE + SPLIT * widen[i]);
  // Distância da beirada até cada tubo. As contas se leem da esquerda para a direita nos dois lados.
  const starts = list => {
    const result = []; let at = 0;
    for (let k = 0; k < n; k++) { const i = side() === 'right' ? n - 1 - k : k; result[i] = at; at += list[i]; }
    return result;
  };
  // A altura onde a aba fica, a mesma fechada e aberta.
  const restY = () => Math.max(OPEN_HEIGHT / 2 + 4, Math.min(H - OPEN_HEIGHT / 2 - 4, height * H));

  function frame(ms) {
    raf = requestAnimationFrame(frame);
    const t = ms / 1000, dt = Math.min(.05, t - last || .016);
    last = t;
    const rect = view();
    if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) { if (p === 0) { window.nookDive = null; return; } }
    const { keep, state } = options();
    // Atravessando sozinha: solta como gota, faz um arco e pousa do outro lado.
    if (crossing) {
      const u = clamp((t - crossing.at) / CROSS_SECONDS), travelled = (W - restWidth) * inOut(u);
      const x = crossing.from === 'right' ? W - restWidth - travelled : travelled;
      const home = restY(), where = x + restWidth / 2 < W / 2 ? 'left' : 'right';
      drag = { auto: true, side: where, gap: Math.max(0, where === 'left' ? x : W - x - restWidth),
        cy: Math.max(REST_HEIGHT / 2, home - Math.sin(Math.PI * u) * 90), vx: Math.max(-40, Math.min(40, (x - crossing.last) * .8)), vy: 0 };
      crossing.last = x;
      if (where !== side()) moved(where);
      if (u >= 1) {
        const to = crossing.from === 'right' ? 'left' : 'right';
        if (to !== side()) moved(to);
        flight = { at: t, gap: 0, cy: home }; drag = null; crossing = null;
      }
    }
    const right = side() === 'right';
    const still = calm();
    const { replay } = options();
    if (state + replay !== seenState) { seenState = state + replay; stateSince = t; }
    // Concluído e erro duram pouco, como nos apps; depois o traço volta ao normal.
    const age = t - stateSince;
    const activity = STATE_SECONDS[state] && age > STATE_SECONDS[state] ? 'idle' : state;
    // O agente de demonstração é o primeiro (Claude).
    const working = activity === 'working';
    restWidth = 12 + n * CELL + (working ? WIDE - CELL : 0);

    const open = !drag && !flight && (keep || hover), before = p;
    p = still ? Number(open) : clamp(p + (open ? dt / OPEN_SECONDS : -dt / (drag ? .25 : CLOSE_SECONDS)));
    widen = widen.map((value, i) => still ? Number(open && pointed === i) : value + ((open && pointed === i ? 1 : 0) - value) * .18);

    S = rect.width < 420 ? 1 : 1.2;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, rect.width, rect.height);
    c.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    // Em tela estreita a aba aberta encolhe para caber.
    const widest = n * TUBE + SPLIT;
    if (rect.width / S < widest + 8) S = rect.width / (widest + 8);
    c.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    W = rect.width / S; H = rect.height / S;

    // Onde a aba está: no encaixe, sendo carregada ou voando de volta.
    let gap = 0, cy = restY();
    if (drag) { gap = drag.gap; cy = drag.cy; if (!drag.auto) { drag.vx *= .86; drag.vy *= .86; } }
    else if (flight) {
      const u = still ? 1 : clamp((t - flight.at) / FLIGHT_SECONDS);
      gap = Math.max(0, flight.gap * (1 - back(u))); cy = mix(flight.cy, restY(), inOut(u));
      if (u >= 1) { flight = null; ripple = { at: t, y: restY() }; }
    }

    // d é a distância até a beirada (sem contar o quanto a aba está solta dela).
    const E = d => right ? W - d : d;
    const X = d => E(d + gap);
    const grow = open ? back(span(p, 0, .34)) : inOut(span(p, 0, .6));
    const list = widths(), opened = list.reduce((a, b) => a + b, 0), first = starts(list);
    const w = mix(restWidth, opened, grow), h = mix(REST_HEIGHT, OPEN_HEIGHT, grow);
    const top = cy - h / 2, bottom = cy + h / 2;
    box.w = w; box.h = h; box.cy = cy;
    const bulge = still || drag ? 0 : open
      ? Math.sin(Math.PI * span(p, 0, .45)) * 15 + Math.sin(p * 34) * 5 * span(p, .3, .45) * (1 - span(p, .45, .9))
      : -Math.sin(Math.PI * p) * 8;

    const outline = () => {
      const F = 16, R = Math.min(24, w / 2);
      c.beginPath();
      if (gap >= NECK) { c.roundRect(Math.min(E(gap), E(gap + w)), top + F, w, h - 2 * F, R); return; }
      // Puxada da beirada, a curva estica num pescoço, como uma gota.
      const pull = gap / NECK, end = gap + w, pinch = h / 2 * pull, inner = Math.min(gap + F + (R - F) * pull, end - R);
      const bend = gap * .45, rise = F + h * .34 * pull;
      c.moveTo(E(0), top + pinch); c.quadraticCurveTo(E(bend), top + rise, E(inner), top + F); c.lineTo(E(end - R), top + F);
      c.quadraticCurveTo(E(end), top + F, E(end), top + F + R); c.quadraticCurveTo(E(end + bulge * 2), cy, E(end), bottom - F - R);
      c.quadraticCurveTo(E(end), bottom - F, E(end - R), bottom - F); c.lineTo(E(inner), bottom - F);
      c.quadraticCurveTo(E(bend), bottom - rise, E(0), bottom - pinch); c.closePath();
    };
    const text = (value, x, y, size, color, weight = 600, family = 'Instrument') => {
      c.fillStyle = color; c.font = `${weight} ${size}px ${family}, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(value, x, y);
    };
    const logo = (id, x, y, size) => {
      if (id === 'cursor') { c.drawImage(white, x - size / 2, y - size / 2, size, size); return; }
      c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24); c.fillStyle = id === 'claude' ? '#d97757' : '#fff'; c.fill(logos[id]); c.restore();
    };
    const disc = (x, y, r, color, alpha = 1) => { c.globalAlpha = clamp(alpha); c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); c.globalAlpha = 1; };
    const ring = (x, y, rx, ry, color, alpha, width = 1.5) => {
      c.globalAlpha = clamp(alpha); c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7); c.stroke(); c.globalAlpha = 1;
    };
    const line = (x, a, b, color, width, alpha = 1) => {
      c.globalAlpha = clamp(alpha); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, a); c.lineTo(x, b); c.stroke(); c.globalAlpha = 1;
    };

    c.save();
    // Solta, a gota balança com o puxão.
    if (drag && !still) {
      const pivot = X(w / 2);
      const sx = 1 + Math.min(.18, Math.abs(drag.vx) / 90) - Math.min(.12, Math.abs(drag.vy) / 130);
      const sy = 1 + Math.min(.14, Math.abs(drag.vy) / 110) - Math.min(.1, Math.abs(drag.vx) / 110);
      c.translate(pivot, cy); c.rotate(Math.max(-.14, Math.min(.14, drag.vx / 160))); c.scale(sx, sy); c.translate(-pivot, -cy);
    }
    c.save(); c.shadowColor = '#000a'; c.shadowBlur = drag ? 44 : 30; outline(); c.fillStyle = '#07080a'; c.fill(); c.restore();
    c.save(); outline(); c.clip();

    const morph = inOut(span(p, .14, .56)), since = t - splashAt;
    const slosh = still ? 0 : 2.2 + 13 * (1 - span(p, .5, 1)) * morph + (since > 0 ? 9 * Math.exp(-since * 2.6) : 0);
    const tight = ACCOUNTS.reduce((best, account, i) => Math.min(account.short.left, account.long.left) < Math.min(ACCOUNTS[best].short.left, ACCOUNTS[best].long.left) ? i : best, 0);
    const focus = pointed ?? tight;

    // Mini maré: em uso, a conta é um tubo largo com a mesma água e bolhas da aba aberta, no nível que resta.
    function miniTide(centre, y0, y1, left) {
      const from = centre - 14, to = centre + 14, top = y0 - 4, bottom = y1 + 4, level = mix(bottom, y0, left / 100), time = still ? 0 : t;
      c.save(); c.beginPath(); c.roundRect(from, top, 28, bottom - top + 2, 9); c.fillStyle = '#ffffff14'; c.fill(); c.clip();
      if (left > 0) {
        const surface = x => still ? level : level + Math.sin(x * .22 + time * 3.1) * 2.4 + Math.sin(x * .4 - time * 4.3) * 1.1;
        c.beginPath(); c.moveTo(from, bottom + 8);
        for (let x = from; x <= to; x++) c.lineTo(x, surface(x));
        c.lineTo(to, bottom + 8); c.closePath();
        const fill = c.createLinearGradient(0, level - 4, 0, bottom);
        fill.addColorStop(0, tone(left)); fill.addColorStop(1, tone(left) + '55'); c.fillStyle = fill; c.fill();
        c.beginPath();
        for (let x = from; x <= to; x++) x === from ? c.moveTo(x, surface(x)) : c.lineTo(x, surface(x));
        c.strokeStyle = '#ffffff88'; c.lineWidth = 1.2; c.stroke();
        if (!still) for (let b = 0; b < 3; b++) {
          const u = (time * (.45 + b * .1) + b * .37) % 1, y = bottom - (bottom - level - 5) * u;
          if (y > level + 3) ring(from + 7 + b * 7, y, 1.2 + (b % 2), 1.2 + (b % 2), '#ffffff', .7 * (1 - u), .9);
        }
      }
      c.restore();
    }

    // Correnteza: o traço grosso da primeira conta enquanto o agente faz alguma coisa.
    function current(x, y0, y1, now, resting) {
      const time = still ? 0 : age, color = STATE[activity];
      if (activity === 'waiting') {
        line(x, now, y1, color, 6);
        const k = time % 1.5, jump = still || k >= .9 ? 0 : Math.abs(Math.sin(k / .9 * Math.PI * 2)) * (1 - k / .9 * .5), y = now - jump * 24;
        if (!still && k < 1.2) for (const s of [.45, .9]) { const u = (k - s) / .5; if (u > 0 && u < 1) ring(x, now, 4 + u * 17, 2 + u * 7, color, 1 - u, 2); }
        disc(x, y, 5.5, color); disc(x - 1.5, y - 1.8, 1.4, '#fff');
      } else if (activity === 'done') {
        if (resting > 0) line(x, now, y1, tone(resting), 6);
        const front = mix(y1, y0, still ? 1 : inOut(clamp(time / 1.1)));
        line(x, front, y1, color, 6, time < 2.4 ? 1 : 1 - (time - 2.4) / .8);
        if (!still && time > 1.1 && time < 1.9) {
          const s = (time - 1.1) / .8;
          for (let i = 0; i < 7; i++) { const a = -Math.PI * (.15 + .7 * i / 6); disc(x + Math.cos(a) * 22 * s, y0 + Math.sin(a) * 30 * s + 46 * s * s, 2.2 * (1 - s), color); }
          ring(x, y0, 4 + s * 14, 2 + s * 6, '#fff', 1 - s);
        }
      } else {
        const head = mix(now, y1, still ? 1 : inOut(clamp(time / .7))) + (time > .7 && time < 1.3 ? Math.sin(time * 50) * 2 : 0);
        line(x, head, y1, color, 6);
        if (!still) for (let i = 0; i < 3; i++) { const u = (time * 1.1 + i / 3) % 1; disc(x + (i - 1) * 3, mix(head, y1 + 12, u * u), 1.8 * (1 - u), color, 1 - u); }
        disc(x, head, 4, color);
      }
    }

    ACCOUNTS.forEach((account, i) => {
      const { short, long } = account, tube = list[i], near = first[i], middle = near + tube / 2, mine = i === focus, split = widen[i];
      // De onde sai: os traços da pista, cheios conforme quanto resta.
      // As duas barras juntas, centradas embaixo do logo e do número; a fina à esquerda.
      const tank = working && i === 0, slot = column(i);
      const lx = 6 + [...Array(n).keys()].filter(other => column(other) < slot).reduce((sum, other) => sum + (working && other === 0 ? WIDE : CELL), 0) + (tank ? WIDE : CELL) / 2;
      const thick = lx + (right ? -2.75 : 2.75), thin = lx + (right ? 4.5 : -4.5);
      const y0 = cy - REST_HEIGHT / 2 + 60, y1 = cy + REST_HEIGHT / 2 - 28, filled = left => mix(y1, y0, left / 100);
      const faded = 1 - span(p, .1, .3);
      if (faded > 0) {
        c.save(); c.globalAlpha = faded;
        if (tank) miniTide(X(lx), y0, y1, short.left);
        else {
          line(X(thick), y0, y1, '#ffffff1c', 6, faded);
          if (i === 0 && activity !== 'idle') current(X(thick), y0, y1, filled(short.left), short.left);
          else if (short.left > 0) line(X(thick), filled(short.left), y1, tone(short.left), 6, faded);
          line(X(thin), y0, y1, '#ffffff1c', 2.5, faded);
          line(X(thin), filled(long.left), y1, long.left === 0 ? '#ff5c6c66' : tone(long.left), 2.5, faded);
        }
        // Quanto resta, embaixo do logo. As barras carregam a cor.
        c.globalAlpha = 1 - span(p, .05, .25); text(short.left + '%', X(lx), cy - REST_HEIGHT / 2 + 47, 10, '#fff', 800);
        c.restore();
      }
      // Aonde chega: a água. Dividido, a janela curta fica na metade da esquerda.
      if (morph > 0) {
        const start = mix(tank ? lx - 14 : thick - 3, near, morph), end = mix(tank ? lx + 14 : thick + 3, near + tube, morph), half = (end - start) * split / 2;
        const pour = (window, a, b, alpha, phase) => {
          const base = mix(filled(window.left), cy + level(window.left), morph);
          const surface = d => base + (Math.sin(d * .075 + t * 3.1 + phase * 2) + .5 * Math.sin(d * .16 - t * 4.3)) * slosh * morph * .75;
          c.beginPath(); c.moveTo(X(a), bottom + 24);
          for (let d = a; d < b; d += 3) c.lineTo(X(d), surface(d));
          c.lineTo(X(b), surface(b)); c.lineTo(X(b), bottom + 24); c.closePath();
          const fill = c.createLinearGradient(0, base - 10, 0, bottom + 20);
          fill.addColorStop(0, account.color + alpha); fill.addColorStop(1, account.color + '22');
          c.globalAlpha = span(morph, 0, .5); c.fillStyle = fill; c.fill(); c.globalAlpha = 1;
        };
        const strong = mine ? 'dd' : '80';
        if (split > .01) {
          const shortRange = right ? [start + half, end] : [start, end - half];
          pour(short, ...shortRange, mine && pointedLong ? '73' : strong, i);
          pour(long, right ? start : end - half, right ? start + half : end, mine && pointedLong ? 'dd' : '66', i + 3);
        } else pour(short, start, end, strong, i);
        if (!still && p > .3 && short.left > 0) {
          for (let b = 0; b < 4; b++) {
            const cycle = (t * (.45 + b * .09) + b * .37 + i * .21) % 1, surface = cy + level(short.left);
            const by = bottom - 18 - (bottom - 18 - surface - 8) * cycle, bx = start + (end - start) * (.18 + .21 * b) + Math.sin(t * 3 + b) * 3;
            if (by > surface + 5) ring(X(bx), by, 1.5 + (b % 3), 1.5 + (b % 3), '#fff', (1 - cycle) * (p < 1 ? .55 : .2), 1);
          }
        }
      }
      // Logo e números chegam um de cada vez.
      const come = span(p, .34 + i * .08, .7 + i * .08), drop = (1 - back(come)) * -28;
      const iconY = mix(cy - REST_HEIGHT / 2 + 30, cy - OPEN_HEIGHT / 2 + 32, morph) + (come > 0 && come < 1 ? drop * .35 : 0);
      logo(account.id, X(mix(lx, middle, morph)), iconY, mix(13, 18, morph));
      if (come <= 0) return;
      const counted = out(span(p, .3 + i * .05, .8 + i * .05)), number = window => Math.round(window.left * counted) + '%';
      const openTop = cy - OPEN_HEIGHT / 2, arrive = span(p, .72 + i * .05, .92 + i * .05), footer = bottom - 28 + (1 - out(span(p, .72, 1))) * 8;
      const ink = window => window.left === 0 ? '#ff5c6c' : '#f3f1e9';
      const together = 1 - Math.min(1, split * 2), apart = Math.max(0, split * 2 - 1);
      c.globalAlpha = span(come, 0, .5) * together; text(number(short), X(middle), openTop + 64 + drop, 25, '#fff', 800, 'Bricolage');
      c.globalAlpha = arrive * together; text(short.left === 0 ? caption(short) : `${short.title} · ${short.label}`, X(middle), footer, 11, ink(short));
      if (apart > 0) {
        [[short, right ? .75 : .25], [long, right ? .25 : .75]].forEach(([window, across]) => {
          const x = X(near + tube * across);
          c.globalAlpha = apart; text(window.title, x, openTop + 56, 10.5, '#cfcad9'); text(number(window), x, openTop + 75, 19, '#fff', 800, 'Bricolage');
          text(caption(window), x, footer, 10, ink(window));
        });
      }
      c.globalAlpha = 1;
      if (i && p > .6) { c.fillStyle = '#ffffff1c'; c.fillRect(X(Math.max(first[i], first[i - 1])) - .5, top + 24, 1, h - 48); }
    });

    // Para onde o Nib vai: o tubo apontado (ou a metade), ou o mais apertado.
    const account = ACCOUNTS[focus], long = pointedLong && pointed === focus, window_ = long ? account.long : account.short;
    const tubeEnd = pointed === focus ? TUBE + SPLIT : TUBE;
    const across = pointed !== focus ? .5 : long === !right ? .75 : .25;
    const target = { d: first[focus] + (pointed === focus ? tubeEnd : list[focus]) * across, y: cy + Math.min(level(window_.left) - 17, OPEN_HEIGHT / 2 - 62) };

    // O mergulho: gotas e uma onda onde o Nib cai.
    const splash = () => {
      splashAt = t;
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI * (.12 + .76 * i / 13);
        drops.push({ d: target.d + Math.cos(a) * 10, y: target.y + 17, vd: Math.cos(a) * (55 + (i % 3) * 30), vy: Math.sin(a) * (150 + (i % 4) * 35), born: t, color: account.color, r: 1.6 + (i % 3) * .8 });
      }
    };
    if (open && before < SPLASH_AT && p >= SPLASH_AT && !still) splash();
    drops = drops.filter(drop => t - drop.born < .75);
    for (const drop of drops) {
      const gone = t - drop.born;
      disc(X(drop.d + drop.vd * gone), drop.y + drop.vy * gone + 520 * gone * gone, drop.r, drop.color, 1 - gone / .75);
    }
    const spread = t - splashAt;
    if (spread > 0 && spread < .8 && open) ring(X(target.d), target.y + 19, 8 + spread * 44, 2 + spread * 7, '#fff', .6 * (1 - spread / .8));
    c.restore(); c.restore();

    if (ripple) {
      const u = (t - ripple.at) / .7;
      if (u > 1) ripple = null;
      else for (const k of [1, 1.8]) ring(E(0), ripple.y, (16 + u * 70) * k * .7, (40 + u * 80) * k * .7, '#d6c5f6', 1 - u, 2);
    }

    // Avisa o Nib da página (em pontos da janela): carregando a aba, na água ou ao lado dela quando o agente chama.
    const onScreen = rect.bottom > innerHeight * .15 && rect.top < innerHeight * .85;
    const point = (d, y) => ({ x: rect.left + X(d) * S, y: rect.top + y * S });
    let dive = null;
    if (drag || flight) dive = { ...point(w / 2, cy - h / 2 - 6), size: 46 * S, mood: 'done' };
    else if (open && p >= DIVE_FROM) {
      const key = focus + ':' + long;
      let spot = point(target.d, target.y);
      // De um tubo para outro ele pula, e espirra onde cai.
      if (p >= 1 && aimed && key !== aimed && nibAt && !still) hop = { at: t, from: { x: nibAt.x - rect.left, y: nibAt.y - rect.top }, landed: false };
      aimed = key;
      let jumping = false;
      if (hop) {
        const u = (t - hop.at) / HOP_SECONDS;
        if (u < 1) {
          jumping = true;
          const e = inOut(clamp(u));
          spot = { x: mix(hop.from.x + rect.left, spot.x, e), y: mix(hop.from.y + rect.top, spot.y, e) - Math.sin(Math.PI * clamp(u)) * 66 * S };
        } else if (!hop.landed) { hop.landed = true; splash(); }
      }
      const since_ = t - splashAt, bob = !jumping && since_ > 0 && since_ < 1 ? Math.sin(since_ * 13) * 14 * Math.exp(-since_ * 4) : 0;
      dive = { x: spot.x, y: spot.y + bob * S, size: 44 * S, mood: jumping ? 'done' : activity === 'waiting' ? 'waiting' : mood(window_.left) };
    } else if (!open && p === 0 && (activity === 'waiting' || activity === 'done')) {
      dive = { ...point(restWidth + 34, cy), size: 46 * S, mood: activity };
    }
    if (!open) { aimed = ''; hop = null; }
    nibAt = dive;
    window.nookDive = onScreen ? dive : null;
  }

  const local = event => { const rect = view(); return [(event.clientX - rect.left) / S, (event.clientY - rect.top) / S]; };
  const distance = x => side() === 'right' ? W - x : x;
  const inside = (x, y) => distance(x) < box.w + 12 && Math.abs(y - box.cy) < box.h / 2 + 10;
  function aim(x, y) {
    if (!inside(x, y)) { hover = false; pointed = null; return; }
    hover = true;
    if (p < .8) return;
    const d = distance(x), list = widths(), first = starts(list);
    const i = ACCOUNTS.findIndex((_, k) => d >= first[k] && d < first[k] + list[k]);
    if (i < 0) return;
    pointed = i;
    const across = (d - first[i]) / list[i];
    pointedLong = widen[i] > .5 && (side() === 'right' ? across < .5 : across > .5);
  }

  const api = {
    down(event) {
      // No toque a página precisa continuar rolando: arrastar é só com mouse ou caneta.
      const [x, y] = local(event);
      if (event.button !== 0 || flight || crossing || !inside(x, y)) return;
      press = { x, y, grab: Math.min(distance(x), restWidth), mouse: event.pointerType !== 'touch' };
      if (press.mouse) canvas.setPointerCapture(event.pointerId);
    },
    move(event) {
      const [x, y] = local(event);
      if (press?.mouse) {
        if (!drag && Math.hypot(x - press.x, y - press.y) < 6) return;
        if (!drag) { hover = false; pointed = null; drag = { px: x, py: y, vx: 0, vy: 0 }; canvas.style.cursor = 'grabbing'; }
        drag.vx += (x - drag.px) * .5; drag.vy += (y - drag.py) * .5; drag.px = x; drag.py = y;
        const where = x < W / 2 ? 'left' : 'right', d = where === 'right' ? W - x : x;
        drag.gap = Math.max(0, Math.min(W - restWidth, d - press.grab));
        drag.cy = Math.max(REST_HEIGHT / 2, Math.min(H - REST_HEIGHT / 2, y));
        drag.side = where;
        if (where !== side()) moved(where);
        return;
      }
      if (event.pointerType === 'mouse') { aim(x, y); canvas.style.cursor = hover ? 'grab' : 'default'; }
    },
    up(event) {
      const [x, y] = local(event);
      if (drag) {
        height = drag.cy / H;
        flight = { at: performance.now() / 1000, gap: drag.gap, cy: drag.cy };
        drag = null; canvas.style.cursor = 'default';
      } else if (press && !press.mouse) {
        if (hover && p > .8 && inside(x, y) && pointed !== null) { const before = pointed + ':' + pointedLong; aim(x, y); if (before === pointed + ':' + pointedLong) hover = false; }
        else aim(x, y);
      }
      press = null;
    },
    // Troca de lado sozinha, com a mesma travessia dos apps.
    cross() {
      if (crossing || drag || flight || !W) return;
      if (calm()) { moved(side() === 'right' ? 'left' : 'right'); return; }
      hover = false; pointed = null;
      const from = side();
      crossing = { at: performance.now() / 1000, from, last: from === 'right' ? W - restWidth : 0 };
    },
    leave(event) { if (event.pointerType === 'mouse' && !press) { hover = false; pointed = null; } },
    stop() { cancelAnimationFrame(raf); window.nookDive = null; },
  };

  raf = requestAnimationFrame(frame);
  return api;
}
