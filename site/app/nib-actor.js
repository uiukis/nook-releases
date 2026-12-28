// O único Nib da página. Ele sai do topo, pula sobre as palavras dos títulos e ocupa os lugares onde
// antes havia outros Nibs desenhados (esses viram só "assentos": ficam no layout, invisíveis).
const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// [onde dispara, tipo, assento ou título, humor, fala]
const SCENES = [
  { id: 'hero', seat: '.nib-home' },
  { id: 'music', title: '#chapter-music h2', mood: 'dance', say: 'solta o play, eu danço' },
  { id: 'home', title: '#chapter-home h2', mood: 'idle', say: 'bom dia por aqui' },
  { id: 'day', title: '#chapter-day h2', mood: 'done', say: 'menos uma, bora' },
  { id: 'files', title: '#chapter-files h2', mood: 'done', say: 'guardei essa pra você', cargo: true },
  { id: 'usage', title: '#chapter-usage h2', mood: 'worried', say: 'de olho nas suas cotas' },
  { id: 'agents', title: '#chapter-agents h2', mood: 'working', say: 'eu aviso quando terminar' },
  { id: 'approvals', title: '#chapter-approvals h2', mood: 'waiting', say: 'sem o seu ok, nada roda' },
  { id: 'talk', title: '#chapter-talk h2', mood: 'waiting', say: 'pode falar, tô ouvindo' },
  { id: 'make', title: '#chapter-make h2', mood: 'working', say: 'deixa que eu faço' },
  { id: 'clipboard', title: '#chapter-clipboard h2', mood: 'idle', say: 'copiou? tá comigo' },
  { id: 'tools', title: '#chapter-tools h2', mood: 'sleeping', say: 'foco... psiu' },
  { id: 'system', title: '#chapter-system h2', mood: 'worried', say: 'tem coisa pesando aí' },
  { id: 'mole', title: '#chapter-mole h2', mood: 'working', say: 'faxina, e você confirma' },
  { id: 'agente', at: '#agente', seat: '[data-nib-seat=agent]' },
  { id: 'nib', at: '#nib', seat: '.big-nib' },
  { id: 'orbit', at: '#orbit', title: '#orbit h2', mood: 'idle', say: 'as cotas, na beirada' },
  { id: 'platforms', at: '#platforms', title: '#platforms h2', mood: 'idle', say: 'Mac ou Windows, eu vou' },
  { id: 'downloads', at: '#downloads', seat: '.closing-nib' },
];

export function installNibActor({ reduced, onScene, onLand }) {
  const actor = document.querySelector('.nib-traveler');
  const canvas = actor.querySelector('canvas'), squash = actor.querySelector('.nib-glyph'), cargo = actor.querySelector('.nib-cargo');
  const bubble = document.createElement('span');
  bubble.className = 'nib-say';
  actor.appendChild(bubble);
  let raf = 0, scene = null, flight = null, at = { x: 0, y: 0, size: 80 }, quietAt = 0, hint = null, started = false, diving = false, parked = false;

  const sizeFor = () => innerWidth < 900 ? 58 : 84;
  const words = selector => [...document.querySelectorAll(selector + ' .motion-word')];

  // posição (centro e tamanho) na janela, medida na hora: o alvo anda junto com a rolagem
  function seatOf(node) {
    const box = node.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width };
  }
  function onWord(word, size) {
    const box = word.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top - size * .46, size };
  }
  // a primeira linha do título: é nela que ele pula
  function firstLine(item) {
    const all = words(item.title);
    if (!all.length) return [];
    const top = all[0].getBoundingClientRect().top;
    return all.filter(word => Math.abs(word.getBoundingClientRect().top - top) < 12);
  }
  function perch(item) {
    if (item.seat) {
      const node = document.querySelector(item.seat);
      return node?.getBoundingClientRect().width ? seatOf(node) : null;
    }
    const line = firstLine(item);
    return line.length ? onWord(line[line.length - 1], sizeFor()) : null;
  }
  // no celular a tela de demonstração fica presa no topo e esconde o que passa por baixo
  function ceiling(item) {
    const stage = item.title && innerWidth <= 900 ? document.querySelector('.story-stage')?.getBoundingClientRect() : null;
    return stage && stage.top <= 1 && stage.bottom > 0 ? stage.bottom : 0;
  }
  // Quando o lugar dele sai por cima, ele não vai junto por cima do texto: espera num canto livre.
  function parking(item) {
    const chapter = item.title?.startsWith('#chapter-');
    const top = ceiling(item);
    if (chapter && innerWidth <= 900 && top) return { x: innerWidth - 30, y: top - 24, size: 40 };
    const screen = chapter && innerWidth > 900 ? document.querySelector('.story-screen')?.getBoundingClientRect() : null;
    // sentado na quina de cima da tela de demonstração
    if (screen && screen.top >= 40 && screen.top < innerHeight * .6) return { x: screen.right - 46, y: screen.top - 18, size: 58 };
    return { x: innerWidth - 42, y: innerHeight - 38, size: 48 };
  }
  function target(item) {
    const spot = perch(item);
    if (!spot) return null;
    return spot.y < ceiling(item) + spot.size * .42 ? { ...parking(item), parked: true } : spot;
  }
  const seatMood = item => {
    const node = document.querySelector(item.seat);
    return node?.dataset.mood || node?.querySelector('canvas')?.dataset.nib || 'idle';
  };

  function current() {
    let found = SCENES[0];
    for (const item of SCENES.slice(1)) {
      const node = document.querySelector(item.at || '#chapter-' + item.id);
      if (node && node.getBoundingClientRect().top < innerHeight * .5) found = item;
    }
    return found;
  }

  function leave(next, now) {
    const away = Boolean(target(next)?.parked);
    const line = next.title && !away ? firstLine(next) : [];
    // até três palavras da primeira linha, terminando na última
    const stops = line.length > 2 ? [line[0], line[Math.floor(line.length / 2)], line[line.length - 1]] : line;
    flight = { from: { ...at }, stops, index: 0, begin: now, length: 520 };
    scene = next;
    parked = away;
    hint = null;
    bubble.dataset.on = 'false';
    actor.dataset.flying = 'true';
    canvas.dataset.nib = 'idle';
    onScene?.(next.id);
  }

  function bounce(word) {
    if (!reduced()) word.animate([{ translate: '0 0' }, { translate: '0 9px', offset: .35 }, { translate: '0 -3px', offset: .7 }, { translate: '0 0' }], { duration: 360, easing: 'ease-out' });
  }
  function thump() {
    if (!reduced()) squash.animate([{ scale: '1 1' }, { scale: '1.18 .8', offset: .3 }, { scale: '.94 1.07', offset: .65 }, { scale: '1 1' }], { duration: 380, easing: 'ease-out' });
  }

  function arrive(now) {
    flight = null;
    actor.dataset.flying = 'false';
    thump();
    canvas.dataset.nib = scene.seat ? seatMood(scene) : scene.mood;
    if (scene.say && !parked) { bubble.textContent = scene.say; bubble.dataset.on = 'true'; quietAt = now + 3600; }
    onLand?.(scene.id);
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (document.body.dataset.intro !== 'done') return;
    if (!started) {
      // assume o lugar onde a abertura o deixou
      started = true;
      scene = SCENES[0];
      at = target(scene) || at;
      document.body.classList.add('nib-actor-on');
      canvas.dataset.nib = seatMood(scene);
    }
    const next = current();
    if (next !== scene) leave(next, now);
    // A aba da Órbita aberta chama o Nib para a água (orbit-tide.js); fechada, ele volta para o lugar da cena.
    const dive = window.nookDive || null;
    if (Boolean(dive) !== diving) {
      diving = Boolean(dive);
      flight = { from: { ...at }, stops: [], index: 0, begin: now, length: diving ? 550 : 460 };
      bubble.dataset.on = 'false';
      actor.dataset.flying = 'true';
      canvas.dataset.nib = diving ? 'done' : 'idle';
    }

    // saiu ou voltou para o lugar da cena: vai num pulo, sem se arrastar pela borda
    const away = Boolean(target(scene)?.parked);
    if (!dive && away !== parked) {
      parked = away;
      bubble.dataset.on = 'false';
      if (!flight) {
        flight = { from: { ...at }, stops: [], index: 0, begin: now, length: 460 };
        actor.dataset.flying = 'true';
      } else flight.stops = [];
    }

    let pos;
    if (flight) {
      const hop = flight.stops[flight.index];
      const goal = dive || (hop && flight.index < flight.stops.length - 1 ? onWord(hop, sizeFor()) : target(scene)) || at;
      const u = reduced() ? 1 : clamp((now - flight.begin) / flight.length, 0, 1), k = ease(u);
      const lift = Math.sin(Math.PI * u) * clamp(Math.abs(goal.x - flight.from.x) * .22 + 40, 46, 150);
      pos = { x: flight.from.x + (goal.x - flight.from.x) * k, y: flight.from.y + (goal.y - flight.from.y) * k - lift, size: flight.from.size + (goal.size - flight.from.size) * k };
      cargo.style.opacity = scene.cargo ? String(1 - clamp((u - .7) * 4, 0, 1) * (flight.index >= flight.stops.length - 1 ? 1 : 0)) : '0';
      if (u >= 1) {
        if (hop) bounce(hop);
        if (flight.index < flight.stops.length - 1) { thump(); flight.from = { ...pos }; flight.index++; flight.begin = now; flight.length = 330; }
        else {
          cargo.style.opacity = '0';
          if (dive) { flight = null; actor.dataset.flying = 'false'; thump(); } else arrive(now);
        }
      }
    } else if (dive) {
      pos = dive;
      canvas.dataset.nib = dive.mood;
    } else {
      pos = target(scene) || at;
      if (scene.seat) canvas.dataset.nib = seatMood(scene);
      if (bubble.dataset.on === 'true' && now > quietAt) bubble.dataset.on = 'false';
      if (hint) canvas.dataset.nib = hint[0];
      else if (!scene.seat) canvas.dataset.nib = scene.mood;
    }
    at = pos;
    // mesmo rolando depressa ele não sai da janela
    // no celular a tela fica presa no topo: ele espera logo abaixo dela, sem cobrir o painel
    const under = !dive && !parked ? ceiling(scene) : 0;
    const floor = under ? under + pos.size * .45 : pos.size / 2 + 4;
    // Num assento (herói, agente, companhia, final) ele é parte da seção: rola junto e pode sair da janela.
    // Preso à borda de baixo, o Nib grande cobria o cartão de tarefa no celular.
    const seated = scene.seat && !dive;
    const x = clamp(pos.x, pos.size / 2, innerWidth - pos.size / 2), y = seated ? pos.y : clamp(pos.y, floor, innerHeight - pos.size / 2);
    actor.style.transform = `translate3d(${x - pos.size / 2}px, ${y - pos.size / 2}px, 0) scale(${pos.size / 80})`;
    actor.style.opacity = document.querySelector('dialog[open]') ? '0' : '1';
    bubble.style.setProperty('--unscale', 80 / pos.size);
    // o balão não passa das bordas da janela
    const half = bubble.offsetWidth / 2;
    const above = scene.title && !parked;
    bubble.style.setProperty('--shift', above ? `${Math.max(0, 8 - (x - half)) + Math.min(0, innerWidth - 22 - (x + half))}px` : '0px');
    bubble.dataset.side = above ? 'top' : x > innerWidth - 300 ? 'left' : 'right';
  }

  // passar o mouse num botão faz o Nib comentar
  function over(event) {
    if (!started || flight) return;
    const download = event.target.closest?.('[data-download]');
    const button = event.target.closest?.('[data-scenario]');
    hint = download ? ['dance', 'isso! me leva pro seu notch'] : button ? ['idle', 'testa: ' + button.textContent.trim()] : null;
    if (hint) { bubble.textContent = hint[1]; bubble.dataset.on = 'true'; quietAt = performance.now() + 2600; }
  }
  document.addEventListener('pointerover', over);
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    document.removeEventListener('pointerover', over);
    document.body.classList.remove('nib-actor-on');
    bubble.remove();
  };
}
