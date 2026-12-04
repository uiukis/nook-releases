'use client';

import { Children, useEffect, useRef, useState } from 'react';
import { ACCOUNTS, caption, startTide } from './orbit-tide';

const states = [['working', 'Em uso'], ['idle', 'Parado'], ['waiting', 'Precisa de você'], ['done', 'Concluído'], ['error', 'Erro']];

// A aba abre com o mouse ou com um toque e pode ser arrastada; os botões servem para teclado e toque.
function Stage({ state, replay }) {
  const canvas = useRef(null), tide = useRef(null);
  const [side, setSide] = useState('right');
  const [kept, setKept] = useState(false);
  const live = useRef({});
  live.current = { keep: kept, side, state: state + ':' + replay };

  useEffect(() => {
    tide.current = startTide(canvas.current, () => ({ keep: live.current.keep, side: live.current.side, state: live.current.state.split(':')[0], replay: live.current.state.split(':')[1] }),
      where => { live.current.side = where; setSide(where); });
    return () => tide.current.stop();
  }, []);

  return <div className="orbit-side">
    <div className="orbit-stage">
      <div className="orbit-lines" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div>
      <canvas ref={canvas} className="orbit-canvas" role="img"
        aria-label={'Aba de cotas na beirada da tela. ' + ACCOUNTS.map(account => `${account.name}: ${[account.short, account.long].map(window => `${window.title} ${100 - window.left}% usado, ${caption(window)}`).join('; ')}`).join('. ')}
        onPointerDown={event => tide.current.down(event)} onPointerMove={event => tide.current.move(event)}
        onPointerUp={event => tide.current.up(event)} onPointerCancel={event => tide.current.up(event)}
        onPointerLeave={event => tide.current.leave(event)} onContextMenu={event => { event.preventDefault(); tide.current.cross(); }} />
    </div>
    <div className="orbit-actions">
      <button type="button" className="orbit-swap" aria-pressed={kept} onClick={() => setKept(value => !value)}>{kept ? 'Fechar a aba' : 'Abrir a aba'}</button>
      <button type="button" className="orbit-swap" onClick={() => { setKept(false); tide.current.cross(); }}>Mover para o outro lado</button>
    </div>
  </div>;
}

// The heading and label come from the page, so they animate like every other section.
export function OrbitSection({ children }) {
  const [state, setState] = useState('working');
  // Escolher o mesmo estado de novo repete a animação.
  const [replay, setReplay] = useState(0);
  return <section className="orbit-section shell" id="orbit" aria-labelledby="orbit-title">
    <div className="orbit-copy">
      {Children.toArray(children)}
      <p>Fechada, cada conta tem dois traços que enchem com o que já foi usado, e o número conta o mesmo. Ao abrir, eles viram água; aponte para uma conta e o tubo se divide em duas janelas. Quando o agente trabalha, a água da barra ondula.</p>
      <div className="mood-buttons" role="group" aria-label="Estado do agente na Órbita">{states.map(([id, label]) => <button key={id} type="button" aria-pressed={state === id} onClick={() => { setState(id); setReplay(value => value + 1); }}>{label}</button>)}</div>
      <p className="orbit-hint">Passe o mouse ou toque na aba. Segure e arraste para mudar de lugar, ou use o botão direito para ela atravessar.</p>
      <p className="orbit-note">No Windows, a cota do Claude usa o login do Claude Code.</p>
    </div>
    <Stage state={state} replay={replay} />
  </section>;
}
