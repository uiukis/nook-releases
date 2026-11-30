'use client';

import { Children, useEffect, useRef, useState } from 'react';
import { brandPaths } from './brand-marks';

// The Órbita as the apps draw it: sizes of the tab and how far it clings to the edge while pulled.
const W = 60, H = 168, F = 16, R = 24, REACH = 70;
const providers = [
  { id: 'claude', name: 'Claude', brand: '#d97757', session: 53, week: 18 },
  { id: 'codex', name: 'Codex', brand: '#3fc799', session: 88, week: null },
];
const states = [['working', 'Trabalhando'], ['idle', 'Parado'], ['waiting', 'Precisa de você']];

// Blue with room to spare, then through green and yellow to red.
function color(used) {
  const stops = [[0, 211], [20, 211], [50, 51], [75, 33], [95, 3], [100, 3]];
  const i = Math.max(1, stops.findIndex(stop => used <= stop[0]));
  const [a, from] = stops[i - 1], [b, to] = stops[i];
  return `hsl(${from + (to - from) * (used - a) / (b - a || 1)} 96% 52%)`;
}

// `gap` is the distance to the screen edge: 0 is attached, past REACH the drop has let go.
function outline(gap) {
  const t = Math.min(1, Math.max(0, gap / REACH));
  if (t >= 1) return `M${R} ${F}H${W - R}Q${W} ${F} ${W} ${F + R}V${H - F - R}Q${W} ${H - F} ${W - R} ${H - F}H${R}Q0 ${H - F} 0 ${H - F - R}V${F + R}Q0 ${F} ${R} ${F}Z`;
  const edge = W + gap, pinch = H / 2 * t, inner = W - F - (R - F) * t, bend = edge - gap * .55, rise = F + H * .34 * t;
  return `M${edge} ${pinch}Q${bend} ${rise} ${inner} ${F}H${R}Q0 ${F} 0 ${F + R}V${H - F - R}Q0 ${H - F} ${R} ${H - F}H${inner}Q${bend} ${H - rise} ${edge} ${H - pinch}Z`;
}

function Arc({ used, radius, width }) {
  const length = 2 * Math.PI * radius;
  return <>
    <circle cx="20" cy="20" r={radius} fill="none" stroke="#ffffff24" strokeWidth={width} />
    <circle cx="20" cy="20" r={radius} fill="none" stroke={color(used)} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${length * used / 100} ${length}`} transform="rotate(-90 20 20)" />
  </>;
}

function Ring({ provider }) {
  return <svg viewBox="0 0 40 40" aria-hidden="true">
    {provider.week === null ? <Arc used={provider.session} radius={18} width={3} /> : <><Arc used={provider.week} radius={19} width={1.75} /><Arc used={provider.session} radius={15.5} width={3.5} /></>}
    <circle className="orbit-disc" cx="20" cy="20" r="12" fill={provider.brand} />
    <path d={brandPaths[provider.id]} transform="translate(12.5 12.5) scale(.625)" fill="#fff" />
  </svg>;
}

function Window({ label, used, renews }) {
  return <div className="orbit-window">
    <p><strong>{label}</strong><span>Renova {renews}</span></p>
    <div className="orbit-bar"><i style={{ width: used + '%', background: color(used) }} /></div>
    <small>{used}% usado · {100 - used}% restante</small>
  </div>;
}

function Stage({ state }) {
  const stage = useRef(null), dock = useRef(null), shape = useRef(null);
  const motion = useRef({ x: 0, y: 0, at: .5, side: 'right', drag: null, raf: 0, speed: 0 });
  const api = useRef(null);
  const [side, setSide] = useState('right');
  const [open, setOpen] = useState(null);
  const [carried, setCarried] = useState(false);
  const [cardY, setCardY] = useState(0);

  useEffect(() => {
    const m = motion.current;
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reduce-motion');
    const home = () => m.side === 'right' ? stage.current.clientWidth - W : 0;
    const draw = () => {
      const gap = Math.max(0, m.side === 'right' ? stage.current.clientWidth - W - m.x : m.x);
      dock.current.style.transform = `translate(${m.x}px, ${m.y}px)`;
      dock.current.dataset.side = m.side;
      shape.current.setAttribute('d', outline(calm() && gap > 0 ? REACH : gap));
    };
    // A spring back to the edge with a small overshoot; it only runs while the tab is away from home.
    const settle = () => {
      cancelAnimationFrame(m.raf);
      const step = () => {
        if (m.drag) return;
        const target = home();
        if (calm()) m.x = target;
        else {
          m.speed = m.speed * .7 + (target - m.x) * .14;
          m.x += m.speed;
          if (m.side === 'right' ? m.x > target : m.x < target) { m.x = target; m.speed *= -.25; }
        }
        const done = Math.abs(m.x - target) < .5 && Math.abs(m.speed) < .5;
        if (done) m.x = target;
        draw();
        if (!done) m.raf = requestAnimationFrame(step);
      };
      step();
    };
    const clampY = y => Math.max(0, Math.min(stage.current.clientHeight - H, y));
    const fit = () => {
      m.y = clampY(m.at * (stage.current.clientHeight - H));
      if (!m.drag) { m.x = home(); m.speed = 0; draw(); }
    };
    api.current = {
      down(event) {
        if (event.button !== 0) return;
        const box = stage.current.getBoundingClientRect();
        m.drag = { dx: event.clientX - box.left - m.x, dy: event.clientY - box.top - m.y, x: event.clientX, y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      move(event) {
        if (!m.drag) return;
        if (!m.drag.moved && Math.hypot(event.clientX - m.drag.x, event.clientY - m.drag.y) <= 4) return;
        if (!m.drag.moved) { m.drag.moved = true; setCarried(true); setOpen(null); cancelAnimationFrame(m.raf); }
        const box = stage.current.getBoundingClientRect();
        m.x = Math.max(0, Math.min(box.width - W, event.clientX - box.left - m.drag.dx));
        m.y = clampY(event.clientY - box.top - m.drag.dy);
        m.at = m.y / Math.max(1, box.height - H);
        m.side = m.x + W / 2 < box.width / 2 ? 'left' : 'right';
        setSide(m.side);
        draw();
      },
      up(event) {
        const drag = m.drag;
        if (!drag) return;
        m.drag = null; m.speed = 0; setCarried(false);
        if (drag.moved) settle();
        // A tap on a ring opens its card; touch screens have no hover.
        else if (event.pointerType !== 'mouse') {
          const ring = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-ring]');
          if (ring) setOpen(current => current === ring.dataset.ring ? null : ring.dataset.ring);
        }
      },
      swap() {
        m.side = m.side === 'right' ? 'left' : 'right';
        setSide(m.side); setOpen(null); m.speed = 0; settle();
      },
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage.current);
    return () => { observer.disconnect(); cancelAnimationFrame(m.raf); };
  }, []);

  const shown = providers.find(provider => provider.id === open);
  // Level with its ring, kept inside the stage (the card is at most 150 px tall).
  useEffect(() => {
    const index = providers.findIndex(provider => provider.id === open);
    if (index < 0) return;
    const centre = motion.current.y + 22 + index * 62 + 31;
    setCardY(Math.max(88, Math.min(stage.current.clientHeight - 88, centre)));
  }, [open]);
  return <div className="orbit-side">
    <div className="orbit-stage" ref={stage} onMouseLeave={() => setOpen(null)}>
      <div className="orbit-lines" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div>
      {shown && <div className="orbit-card" data-side={side} style={{ top: cardY }} role="status">
        <p className="orbit-card-title"><span style={{ color: shown.brand }}><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={brandPaths[shown.id]} /></svg></span>Uso do {shown.name}</p>
        <Window label={shown.week === null ? 'Semana' : 'Sessão (5 h)'} used={shown.session} renews={shown.week === null ? 'sex. 04:00' : '20:20'} />
        {shown.week !== null && <Window label="Semana" used={shown.week} renews="sex. 04:00" />}
      </div>}
      <div className="orbit-dock" ref={dock} data-carried={carried}
        onPointerDown={event => api.current.down(event)} onPointerMove={event => api.current.move(event)}
        onPointerUp={event => api.current.up(event)} onPointerCancel={event => api.current.up(event)}>
        <svg className="orbit-shape" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path ref={shape} d={outline(0)} /></svg>
        <i className="orbit-mark" aria-hidden="true" />
        <div className="orbit-rings">{providers.map((provider, index) => <button type="button" key={provider.id} data-ring={provider.id}
          className={'orbit-ring ' + (index === 0 ? state : 'idle')}
          aria-label={`${provider.name}: ${provider.session}% usado`} aria-expanded={open === provider.id}
          onMouseEnter={() => { if (!motion.current.drag) setOpen(provider.id); }} onFocus={() => setOpen(provider.id)} onBlur={() => setOpen(null)}
          onClick={event => { if (event.detail === 0) setOpen(provider.id); }}>
          <Ring provider={provider} /><b>{provider.session}%</b>
        </button>)}</div>
      </div>
    </div>
    <button type="button" className="orbit-swap" onClick={() => api.current.swap()}>Trocar de lado</button>
  </div>;
}

// The heading and label come from the page, so they animate like every other section.
export function OrbitSection({ children }) {
  const [state, setState] = useState('working');
  return <section className="orbit-section shell" id="orbit" aria-labelledby="orbit-title">
    <div className="orbit-copy">
      {Children.toArray(children)}
      <p>Um anel por conta, preso na lateral. Por dentro, a sessão; por fora, a semana. A cor muda conforme a cota acaba, e o círculo respira enquanto o agente trabalha.</p>
      <div className="mood-buttons" role="group" aria-label="Estado do agente na Órbita">{states.map(([id, label]) => <button key={id} type="button" aria-pressed={state === id} onClick={() => setState(id)}>{label}</button>)}</div>
      <p className="orbit-hint">Passe o mouse ou toque num anel. Puxe a aba para o outro lado.</p>
      <p className="orbit-note">No Windows, a leitura de cotas cobre o Codex.</p>
    </div>
    <Stage state={state} />
  </section>;
}
