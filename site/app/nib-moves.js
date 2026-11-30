// As passagens de um comportamento para o outro: o Nib primeiro encerra o que fazia (saída) e depois
// começa o próximo (entrada). É a mesma tabela do app (Sources/Nook/Mascot/NibMoves.swift).
// Cada passo é [duração, o que muda]; posições das mãos são deslocamentos a partir do lado do corpo.
const TUCK_L = [3, -.8], TUCK_R = [-3, -.8]; // mãos guardadas atrás do corpo
const hands = (x, y) => ({ lh: [x, y], rh: [-x, y] });

export const EXITS = {
  working: [ // tira as mãos do teclado, olha para cima e leva os braços para os lados
    [.18, { ...hands(2.6, -1.5), ey: -.2, ex: 0, eyeOpen: 1, mouth: null, sy: 1.05, sx: .97, dy: 0 }],
    [.24, { ...hands(-.8, -.4), ey: 0, sy: 1, sx: 1 }],
    [.02, { front: false }]],
  waiting: [[.24, { rh: [.8, -2], lh: [0, 0], ex: 0, tilt: 0 }], [.2, { rh: [0, .4], sy: .96, sx: 1.03, mouth: null, eyeOpen: 1 }]],
  done: [[.22, { ...hands(-.5, -2), dy: 0, sy: 1 }], [.24, { ...hands(0, .5), sy: .95, sx: 1.03, cheeks: .3 }]],
  sleeping: [ // acorda: entreabre os olhos, boceja, se espreguiça e pisca
    [.32, { eyes: 'dots', eyeOpen: .35, mouth: null, sy: .98, tilt: 0, ey: 0 }],
    [.5, { eyes: 'sleepy', mouth: 'open', sy: 1.14, sx: .93, ...hands(-.3, -4.4) }],
    [.34, { eyes: 'dots', eyeOpen: 1, mouth: null, sy: .95, sx: 1.04, ...hands(0, .3) }],
    [.1, { eyeOpen: .1, sy: 1, sx: 1 }], [.1, { eyeOpen: 1 }]],
  error: [ // sacode a cabeça e enxuga o suor
    [.12, { tilt: -9, eyes: 'sleepy', mouth: null }], [.12, { tilt: 8 }], [.12, { tilt: -4, sy: 1 }],
    [.24, { tilt: 0, rh: [-3.4, -4.4], lh: [0, .6] }], [.2, { rh: [-1.4, -4.4] }], [.2, { rh: [0, 0], eyes: 'dots' }]],
  dance: [[.22, { tilt: -5, dy: 0, sy: 1, ...hands(-.3, -1.2) }], [.22, { tilt: 0, ...hands(0, .3), eyes: 'dots', mouth: null }]],
  worried: [ // alívio: puxa o ar, solta e sorri
    [.3, { sy: 1.08, sx: .96, eyes: 'sleepy', mouth: 'open', ex: 0, ey: 0, ...hands(.8, -.2) }],
    [.3, { sy: .93, sx: 1.06, eyes: 'happy', mouth: 'smile', ...hands(0, .2) }]],
};

export const ENTRIES = {
  working: [ // olha para o teclado, traz as mãos para a frente e estala os dedos
    [.2, { eyes: 'dots', ey: .45, eyeOpen: .9, sy: .97, mouth: null, ...hands(-.8, .8) }],
    [.01, { front: true }],
    [.22, { ...hands(2.6, -1.3) }], [.14, { ...hands(2.6, .5), sy: .94, sx: 1.04, mouth: 'flat' }]],
  waiting: [ // se assusta, dá um pulinho e te encara
    [.1, { sy: .85, sx: 1.11, eyes: 'dots', eyeOpen: 1, ex: 0, ey: 0, front: false }],
    [.18, { dy: -1.7, sy: 1.09, sx: .94, eyeOpen: 1.35, mouth: 'open', ...hands(-.4, -1.2) }],
    [.16, { dy: 0, sy: .93, sx: 1.05, ...hands(0, 0) }]],
  done: [ // percebe que acabou, abre um sorriso e pega impulso
    [.22, { eyes: 'dots', eyeOpen: 1.25, ey: -.5, ex: 0, mouth: 'open', sy: 1.04, ...hands(.3, .7), front: false }],
    [.2, { eyes: 'happy', mouth: 'smile', cheeks: .6, ey: 0, sy: .85, sx: 1.11, ...hands(0, .9) }]],
  sleeping: [ // boceja, se espreguiça, cabeceia e dorme
    [.5, { mouth: 'open', eyes: 'sleepy', sy: 1.13, sx: .94, front: false, ...hands(-.3, -4.2) }],
    [.45, { ...hands(.2, .7), sy: .98, sx: 1.01, mouth: null }],
    [.26, { eyes: 'dots', eyeOpen: .45, tilt: 7, ey: .3 }], [.22, { eyeOpen: .85, tilt: 0 }],
    [.4, { eyeOpen: .1, tilt: 8, sy: .95, ...hands(.4, .9) }], [.3, { eyes: 'sleepy', tilt: 0 }]],
  dance: [ // ouve a batida, fecha os olhos e começa a balançar
    [.2, { eyes: 'happy', mouth: 'smile', sy: .93, sx: 1.05, front: false }],
    [.2, { sy: 1.05, sx: .97, tilt: -6, lh: [-.3, -1.8], rh: [.2, 0] }], [.2, { tilt: 6, lh: [-.2, 0], rh: [.3, -1.8], sy: 1 }]],
  error: [[.1, { eyes: 'dots', eyeOpen: 1.35, dy: -.9, mouth: 'open', front: false }], [.15, { dy: 0, sy: .87, sx: 1.09, ...hands(0, .8) }]],
  worried: [[.3, { eyes: 'dots', ey: -.5, ex: -.5, eyeOpen: 1.15, mouth: 'open', front: false }], [.3, { ...hands(2.8, -.5), sy: .96, mouth: 'wavy' }]],
  idle: [[.24, { sy: 1.03, mouth: null, eyes: 'dots', eyeOpen: 1, tilt: 0, dy: 0, ex: 0, ey: 0, cheeks: 0, front: false }],
    [.24, { sy: 1, sx: 1, lh: TUCK_L, rh: TUCK_R }]],
};

const LAND = .16;          // último trecho: encosta na animação do novo comportamento
const URGENT = ['waiting']; // pedido de permissão não espera a saída do anterior
const NUMBERS = ['dy', 'sx', 'sy', 'tilt', 'eyeOpen', 'ex', 'ey', 'cheeks', 'ga'];
const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const mix = (a, b, u) => a + (b - a) * u;

// pose "completa": mãos sempre com posição (guardadas quando o comportamento não as usa)
export const solid = p => ({ ...p, lh: p.lh || TUCK_L, rh: p.rh || TUCK_R, front: Boolean(p.front) });

function between(a, b, u) {
  const k = ease(u), p = { ...(u < .5 ? a : b) };
  for (const key of NUMBERS) p[key] = mix(a[key], b[key], k);
  p.lh = [mix(a.lh[0], b.lh[0], k), mix(a.lh[1], b.lh[1], k)];
  p.rh = [mix(a.rh[0], b.rh[0], k), mix(a.rh[1], b.rh[1], k)];
  p.squint = a.eyes !== b.eyes ? 1 - .9 * Math.sin(Math.PI * u) : 1; // troca de olhar atrás de uma piscada
  return p;
}

/** Monta a passagem a partir da pose que está na tela agora. */
export function plan(from, to, start) {
  const exit = URGENT.includes(to) ? [] : EXITS[from] || [];
  const steps = [...exit, ...(ENTRIES[to] || [])];
  const keys = [solid(start)];
  for (const [d, change] of steps) keys.push({ ...keys.at(-1), ...change, d });
  const exitTime = exit.reduce((sum, [d]) => sum + d, 0);
  const stepsTime = steps.reduce((sum, [d]) => sum + d, 0);
  return { keys, exitTime, duration: stepsTime + LAND, badge: start.badge, glow: start.glow };
}

/** A pose `tau` segundos depois do começo; `live` é o novo comportamento no instante em que a passagem termina. */
export function along(move, tau, live) {
  const target = solid(live);
  let p = null, left = tau;
  for (let i = 1; i < move.keys.length && !p; i++) {
    const d = move.keys[i].d;
    if (left < d) p = between(move.keys[i - 1], move.keys[i], left / d);
    else left -= d;
  }
  p ||= between(move.keys.at(-1), target, Math.min(1, left / LAND));
  const shrinking = tau < .15 && move.badge;
  return { ...p, badge: shrinking ? move.badge : null, badgeScale: shrinking ? 1 - tau / .15 : 1, sweat: false, look: false, lookW: 0,
    glow: tau < move.exitTime ? move.glow : target.glow };
}
