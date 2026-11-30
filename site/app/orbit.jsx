'use client';

import { Children, useEffect, useRef, useState } from 'react';
import { ACCOUNTS, label, startTide } from './orbit-tide';

const states = [['working', 'Trabalhando'], ['idle', 'Parado'], ['waiting', 'Precisa de você']];

// A aba abre com o mouse ou com um toque; o botão serve para teclado e para quem quer deixar aberta.
function Stage({ state }) {
  const canvas = useRef(null), tide = useRef(null);
  const [side, setSide] = useState('right');
  const [kept, setKept] = useState(false);
  const live = useRef({ hover: false, pointed: null });
  live.current.side = side;
  live.current.state = state;
  live.current.kept = kept;

  useEffect(() => {
    tide.current = startTide(canvas.current, () => ({
      open: live.current.kept || live.current.hover, side: live.current.side, state: live.current.state, pointed: live.current.pointed,
    }));
    return () => tide.current.stop();
  }, []);

  const point = (event, tapped) => {
    const now = live.current;
    const found = tide.current.hit(event.clientX, event.clientY, now.side, now.hover || now.kept);
    now.pointed = found || null;
    // Um toque fora fecha; o mouse fecha sozinho ao sair.
    now.hover = found !== false && !(tapped && now.hover && found === null);
  };

  return <div className="orbit-side">
    <div className="orbit-stage">
      <div className="orbit-lines" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div>
      <canvas ref={canvas} className="orbit-canvas" role="img"
        aria-label={'Aba de cotas na beirada da tela. ' + ACCOUNTS.map(account => `${account.name}: ${account.left}% livre, ${label(account)}`).join('. ')}
        onPointerMove={event => { if (event.pointerType === 'mouse') point(event); }}
        onPointerLeave={event => { if (event.pointerType === 'mouse') { live.current.hover = false; live.current.pointed = null; } }}
        onPointerUp={event => { if (event.pointerType !== 'mouse') point(event, true); }} />
    </div>
    <div className="orbit-actions">
      <button type="button" className="orbit-swap" aria-pressed={kept} onClick={() => setKept(value => !value)}>{kept ? 'Fechar a aba' : 'Abrir a aba'}</button>
      <button type="button" className="orbit-swap" onClick={() => setSide(value => value === 'right' ? 'left' : 'right')}>Trocar de lado</button>
    </div>
  </div>;
}

// The heading and label come from the page, so they animate like every other section.
export function OrbitSection({ children }) {
  const [state, setState] = useState('working');
  return <section className="orbit-section shell" id="orbit" aria-labelledby="orbit-title">
    <div className="orbit-copy">
      {Children.toArray(children)}
      <p>Fechada, é uma pista por conta: o ponto marca o agora e a cor mostra até onde a cota vai no seu ritmo. Ao abrir, os traços viram água e o Nib mergulha na conta que está mais apertada.</p>
      <div className="mood-buttons" role="group" aria-label="Estado do agente na Órbita">{states.map(([id, label]) => <button key={id} type="button" aria-pressed={state === id} onClick={() => setState(id)}>{label}</button>)}</div>
      <p className="orbit-hint">Passe o mouse ou toque na aba.</p>
      <p className="orbit-note">No Windows, a leitura de cotas cobre o Codex.</p>
    </div>
    <Stage state={state} />
  </section>;
}
