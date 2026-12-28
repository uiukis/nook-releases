'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ChevronUp } from 'lucide-react';
import { Nib } from './nib';
import styles from './notch-hero.module.css';

// Um Mac com o notch vivo: ele muda de largura com a situação, abre no painel de verdade e o Nib acompanha.
const scenes = [
  { id: 'music', label: 'Música', width: 300, left: 'Entre janelas', right: 'tocando', tone: '#c7b8ed', mood: 'dance', say: 'Essa é boa.', screen: 'music' },
  { id: 'track', label: 'Nova faixa', width: 330, left: 'Tocando agora', right: '', tone: '#c7b8ed', mood: 'dance', say: 'Opa, trocou!', track: ['Maré alta', 'Luma'], screen: 'music' },
  { id: 'agent', label: 'Agente', width: 330, left: 'api · Claude', right: '59% livre', tone: '#94d5b5', mood: 'working', say: 'Tô acompanhando.', screen: 'agents' },
  { id: 'ask', label: 'Permissão', width: 380, left: 'Claude pede', right: 'api', tone: '#e6c18b', mood: 'waiting', say: 'Precisa de você!', extra: 'npm run test -- --watch=false', screen: 'approvals' },
  { id: 'quota', label: 'Cota baixa', width: 300, left: 'Codex', right: '7% livre', tone: '#ec9caa', mood: 'worried', say: 'Tá acabando…', screen: 'usage', state: 'warning' },
  { id: 'done', label: 'Concluído', width: 280, left: 'api pronto', right: '2 min', tone: '#94d5b5', mood: 'done', say: 'Prontinho!', screen: 'agents', state: 'done' },
];

export function NotchHero({ basePath }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const [excited, setExcited] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const screen = useRef(null);
  const frame = useRef(null);
  const scene = scenes[index];

  // Durante a abertura o Nib fica em repouso, igual ao que vem voando; as situações só começam depois do pouso.
  useEffect(() => {
    let timer;
    const check = () => {
      if (document.body.dataset.intro !== 'done') return;
      observer.disconnect();
      timer = setTimeout(() => setReady(true), 250);
    };
    const observer = new MutationObserver(check);
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-intro'] });
    check();
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, []);

  // Enquanto ninguém mexe, as situações se revezam sozinhas.
  useEffect(() => {
    if (!ready || touched || open || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setIndex(value => (value + 1) % scenes.length), 3200);
    return () => clearInterval(timer);
  }, [ready, touched, open]);

  // Passar o mouse num botão de download anima o Nib, onde quer que o botão esteja.
  useEffect(() => {
    const over = event => setExcited(Boolean(event.target.closest?.('[data-download]')));
    const out = () => setExcited(false);
    document.addEventListener('pointerover', over);
    document.addEventListener('focusin', over);
    document.addEventListener('focusout', out);
    return () => { document.removeEventListener('pointerover', over); document.removeEventListener('focusin', over); document.removeEventListener('focusout', out); };
  }, []);

  const send = () => {
    const post = (command, screen) => frame.current?.contentWindow?.postMessage({ type: 'nook-demo-command', command, screen }, location.origin);
    post('screen', scene.screen);
    if (scene.state) post('scenario', scene.state);
  };
  useEffect(() => { if (open) send(); }, [open, index]);

  const pick = value => { setTouched(true); setIndex(value); };
  const expand = value => { setTouched(true); setMounted(true); setOpen(value); };

  function tilt(event) {
    if (!ready || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5, y = (event.clientY - box.top) / box.height - .5;
    screen.current.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 7}deg)`;
  }

  return <div id="playground" className={'hero-nib-scene playground ' + styles.scene} data-open={open} onPointerMove={tilt} onPointerLeave={() => { screen.current.style.transform = ''; }}>
    <div className={styles.screen} ref={screen}>
      <div className={styles.menubar} aria-hidden="true"><span>Finder&emsp;Arquivo&emsp;Editar</span><span>sex. 14:32</span></div>

      <div className={'hero-notch ' + styles.notch} style={{ '--w': scene.width + 'px', '--h': scene.extra ? '84px' : scene.track ? '96px' : '40px' }}>
        <button type="button" className={styles.face} onClick={() => expand(true)} aria-label={`Abrir o notch: ${scene.left}, ${scene.right}`} aria-expanded={open} tabIndex={open ? -1 : 0}>
          <span className={styles.row} key={scene.id}>
            <span className={styles.left}><i style={{ borderColor: scene.tone }} />{scene.left}</span>
            <span className={styles.right} style={{ color: scene.tone }}>{scene.right}</span>
          </span>
          {scene.track && <span className={styles.track} key="track"><i /><span><strong>{scene.track[0]}</strong><small>{scene.track[1]}</small></span></span>}
          {scene.extra && <span className={styles.extra}><code>{scene.extra}</code><b>Revisar</b></span>}
        </button>
        <div className={styles.panel}>
          {mounted && <iframe ref={frame} src={basePath + '/preview/?embed=1#music'} title="Painel aberto do Nook, demonstração" onLoad={send} tabIndex={open ? 0 : -1} />}
          <button type="button" className={styles.close} onClick={() => expand(false)} aria-label="Recolher o notch" tabIndex={open ? 0 : -1}><ChevronUp size={16} aria-hidden="true" /></button>
        </div>
      </div>

      <div className={'home-speech ' + styles.speech} aria-live="polite" data-quiet={!ready && !touched}><span key={scene.id + excited}>{excited ? 'Bora baixar?' : scene.say}</span></div>
      <button type="button" className={'nib-home ' + styles.home} aria-label="Seguir o Nib até a demonstração">
        <span><Nib mood={excited ? 'dance' : ready || touched ? scene.mood : 'idle'} size="100%" /></span>
      </button>
      <p className={styles.caption}>Passe o seu dia por aqui. Clique no notch para abrir.</p>
    </div>

    <div className={styles.controls} role="group" aria-label="Situações do notch">
      {scenes.map((item, i) => <button key={item.id} type="button" aria-pressed={i === index} onClick={() => pick(i)}>{item.label}</button>)}
      <button type="button" className={styles.openButton} aria-pressed={open} onClick={() => expand(!open)}>{open ? 'Fechar' : 'Abrir o notch'}</button>
    </div>
    <a className={styles.next} href="#chapter-music">Explorar com o Nib <ArrowDown size={16} aria-hidden="true" /></a>
  </div>;
}
