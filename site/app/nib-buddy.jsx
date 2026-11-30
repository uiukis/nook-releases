'use client';

import { useEffect, useRef, useState } from 'react';
import { Nib } from './nib';
import styles from './nib-buddy.module.css';

// O Nib acompanha a leitura: pousa ao lado do rótulo da seção, diz uma frase e conta o que cada botão faz.
// Ele sai de cena onde já há um Nib em ação (topo, salto entre notches e a seção dele).
const stops = [
  ['#chapter-music', 'dance', 'solta o play, eu danço'],
  ['#chapter-files', 'done', 'joga aqui que eu guardo'],
  ['#chapter-usage', 'idle', 'de olho nas suas cotas'],
  ['#chapter-agents', 'working', 'eu aviso quando terminar'],
  ['#chapter-clipboard', 'idle', 'copiou? tá comigo'],
  ['#chapter-tools', 'idle', 'bora focar um pouco?'],
  ['#chapter-system', 'working', 'vendo quem tá pesando'],
  ['#chapter-mole', 'done', 'faxina, mas você confirma'],
  ['#chapter-approvals', 'waiting', 'sem o seu ok, nada roda'],
  ['#agente', null, ''],
  ['#nib', null, ''],
  ['#orbit', 'idle', 'as cotas, na beirada da tela'],
  ['#platforms', 'idle', 'Mac ou Windows, eu vou'],
  ['#downloads', null, ''],
];

function hint(target) {
  if (target.closest('[data-download]')) return ['dance', 'isso! me leva pro seu notch'];
  const button = target.closest('.feature-chapter button, #orbit button');
  if (button?.textContent.trim()) return ['idle', `testa: ${button.textContent.trim().slice(0, 28)}`];
  if (target.closest('.platforms a, footer a')) return ['idle', 'pode abrir'];
  return null;
}

export function NibBuddy() {
  const buddy = useRef(null);
  const [stop, setStop] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [typed, setTyped] = useState('');
  const [quiet, setQuiet] = useState(false);
  const [settled, setSettled] = useState('idle');
  const mood = hovered?.[0] || settled;
  const line = hovered?.[1] || stop?.[2] || '';

  useEffect(() => {
    const element = buddy.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const wide = matchMedia('(min-width: 900px)');
    let raf = 0, x = 20, y = innerHeight - 90, px = 0, py = 0, current = null;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      let next = null;
      for (const item of stops) {
        const node = document.querySelector(item[0]);
        if (node && node.getBoundingClientRect().top < innerHeight * .55) next = item;
      }
      const away = !next || !next[1] || document.body.classList.contains('flight-active') || document.body.dataset.intro !== 'done';
      element.dataset.away = String(away);
      if (away) { current = null; return; }

      const section = document.querySelector(next[0]);
      const label = section.querySelector('.chapter-label');
      const anchor = label || section.querySelector('h2');
      let tx = 18, ty = innerHeight - element.offsetHeight - 18;
      if (wide.matches && anchor) {
        const rect = anchor.getBoundingClientRect();
        if (rect.bottom > 80 && rect.bottom < innerHeight - 100) {
          tx = rect.left;
          // rótulos em bloco ocupam a coluna toda: mede o texto, não a caixa
          if (label) { const range = document.createRange(); range.selectNodeContents(label); tx = range.getBoundingClientRect().right + 14; }
          ty = label ? rect.top + rect.height / 2 - 34 : rect.top - 74;
        }
      }
      tx += px * 12; ty += py * 12;
      if (current !== next[0]) { current = next[0]; setStop(next); }
      const stiffness = reduced.matches ? 1 : .085;
      const step = (tx - x) * stiffness;
      x += step; y += (ty - y) * stiffness;
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      element.style.setProperty('--lean', `${reduced.matches ? 0 : Math.max(-18, Math.min(18, step * 1.4))}deg`);
    };

    const move = event => {
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      px = event.clientX / innerWidth - .5; py = event.clientY / innerHeight - .5;
    };
    const over = event => setHovered(hint(event.target));

    raf = requestAnimationFrame(tick);
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.addEventListener('focusin', over);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('focusin', over);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(stop?.[1] || 'idle'), 750);
    return () => clearTimeout(timer);
  }, [stop]);

  // A frase é digitada e some depois de um tempo, para não cobrir a leitura.
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let length = 0, hide;
    setQuiet(false);
    const timer = setInterval(() => {
      length = reduced ? line.length : length + 1;
      setTyped(line.slice(0, length));
      if (length >= line.length) { clearInterval(timer); hide = setTimeout(() => setQuiet(true), 4500); }
    }, 26);
    return () => { clearInterval(timer); clearTimeout(hide); };
  }, [line]);

  function nextStop() {
    const index = stops.findIndex(item => item[0] === stop?.[0]);
    const next = document.querySelector(stops[Math.min(index + 1, stops.length - 1)][0]);
    next?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  return <>
    <button ref={buddy} type="button" className={styles.buddy} data-away="true" onClick={nextStop} aria-label="Seguir o Nib para a próxima parte">
      <span className={styles.body}><Nib mood={mood} size="100%" /></span>
      {line && !quiet && <span key={line} className={styles.bubble} aria-hidden="true">{typed}<i /></span>}
    </button>
  </>;
}
