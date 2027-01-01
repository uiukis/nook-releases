'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { availability, catalog, groups, search, waiting } from './catalog';
import { faceHTML, faceOf } from './notch-faces';
import { Landscape } from './landscape';
import { Scene } from './explorer-scenes';

const groupOf = Object.fromEntries(groups.map(group => [group.id, group]));

function Keys({ letter }) {
  return <><kbd>⌃⌥{letter}</kbd> no Mac, <kbd>Ctrl+Alt+{letter}</kbd> no Windows</>;
}
function How({ item }) {
  const rows = [
    item.keys && ['Atalho', <Keys letter={item.keys} />],
    item.keysAlso && ['Para negar', <Keys letter={item.keysAlso[0]} />],
    item.write && ['Escreva', `“${item.write}”`],
    item.say && ['Diga', `“${item.say}”`],
    item.where && ['Onde fica', item.where],
  ].filter(Boolean);
  return <dl className="how">{rows.map(([name, value]) => <div key={name}><dt>{item.keysAlso && name === 'Atalho' ? 'Para permitir' : name}</dt><dd>{value}</dd></div>)}</dl>;
}

// O notch desta seção: fechado, ele é um texto; aberto, é o painel de demonstração num iframe próprio, que só carrega quando a seção chega perto.
function Screen({ item, view, basePath, near, onOpen }) {
  const frame = useRef(null), ready = useRef(false), root = useRef(null);
  const [height, setHeight] = useState(284);
  const open = Boolean(view.tab);
  const spec = useRef(view);
  spec.current = view;
  const face = faceOf(...[].concat(view.face || (view.tab ? 'idle' : 'idle')));
  const send = () => { if (ready.current && spec.current.tab) frame.current?.contentWindow?.postMessage({ type: 'nook-demo-command', command: 'open', screen: spec.current }, location.origin); };
  useEffect(send, [view]);
  useEffect(() => {
    const listen = event => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'nook-demo-state' && event.data.height) setHeight(event.data.height);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);
  return <div className="explorer-screen light" data-moment={groupOf[item.group].moment} ref={root}>
    <Landscape />
    {view.scene && <div className="explorer-scene" key={item.id + view.scene + (view.form || view.pane || '')}><Scene spec={view} onOpen={onOpen} /></div>}
    <div className="story-notch" data-open={String(open)} data-away={String(Boolean(view.scene))} data-tall={String(!open && face.line > 0)}
      style={{ '--closed': face.width, '--line': face.line, '--panel': height }}>
      <div className="story-clip">
        <div className="story-face" role="img" aria-label={face.say} aria-hidden={open || Boolean(view.scene)} dangerouslySetInnerHTML={{ __html: faceHTML(face) }} />
        <div className="story-panel" inert={!open}>{near && <iframe ref={frame} src={basePath + '/preview/?embed=1#home'} title={'Demonstração: ' + item.name} onLoad={() => { ready.current = true; send(); }} />}</div>
      </div>
    </div>
  </div>;
}

function Tags({ item, releases }) {
  const { tag } = availability(item, releases), label = item.premium ? 'premium' : tag;
  return label ? <small data-kind={item.premium ? 'premium' : 'soon'}>{label}</small> : null;
}

function Plan({ id, title, text, premium, releases, onPick }) {
  const lists = groups.map(group => [group, group.items.filter(item => Boolean(item.premium) === premium)]).filter(([, items]) => items.length);
  return <article className="plan" data-plan={id} aria-labelledby={'plan-' + id}>
    <header><h3 id={'plan-' + id}>{title}</h3><p>{text}</p></header>
    <div className="plan-groups">{lists.map(([group, items]) => <div key={group.id}>
      <h4>{group.name}</h4>
      <ul>{items.map(item => <li key={item.id}><button type="button" onClick={() => onPick(item)}><Check size={15} aria-hidden="true" /><span>{item.name}{' '}{!premium && availability(item, releases).tag && <small>{availability(item, releases).tag}</small>}</span></button></li>)}
        {premium && group.id === 'jeito' && <li><button type="button" onClick={() => onPick(catalog.find(item => item.id === 'tema'))}><Check size={15} aria-hidden="true" /><span>Os outros quatro temas</span></button></li>}</ul>
    </div>)}</div>
  </article>;
}

export function Explorer({ releases, basePath, title, plansTitle }) {
  const [item, setItem] = useState(catalog[0]);
  const [viewIndex, setViewIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [near, setNear] = useState(false);
  // o que a pessoa escolheu dentro de uma cena, como uma opção do menu do mouse
  const [inside, setInside] = useState(null);
  const section = useRef(null), stage = useRef(null), list = useRef(null), field = useRef(null);
  const found = useMemo(() => query.trim() ? search(query) : null, [query]);
  const items = found || groupOf[item.group].items;
  const view = inside || item.views[viewIndex][1];
  const state = availability(item, releases), soon = waiting(releases);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: '900px 0px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-reduce-motion');
  // No celular a tela pode ter saído de vista quando a pessoa toca na lista.
  function reveal() {
    const box = stage.current.getBoundingClientRect();
    if (box.top < -4 || box.top > innerHeight * .6) stage.current.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth', block: 'start' });
  }
  function pick(next, { show = false } = {}) {
    setItem(next); setViewIndex(0); setInside(null);
    if (show) reveal();
  }
  function type(value) {
    setQuery(value);
    const first = value.trim() && search(value)[0];
    if (first && first.id !== item.id) pick(first);
  }
  function fromPlan(next) {
    setQuery(''); pick(next);
    section.current.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth', block: 'start' });
    section.current.querySelector('.explorer-info h3').focus({ preventScroll: true });
  }
  function arrows(event) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || !items.length) return;
    event.preventDefault();
    const at = items.findIndex(entry => entry.id === item.id), next = items[(at + step + items.length) % items.length];
    pick(next);
    if (event.currentTarget === list.current) list.current.querySelector(`[data-item="${next.id}"]`)?.focus();
  }

  return <>
    <section className="explorer shell" id="tudo" aria-labelledby="tudo-title" ref={section}>
      <div className="explorer-heading">{title}
        <div className="explorer-search" role="search">
          <label htmlFor="explorer-query">O que você quer fazer?</label>
          <div><Search size={20} aria-hidden="true" />
            <input id="explorer-query" ref={field} type="text" inputMode="search" enterKeyHint="search" value={query} placeholder="Traduzir um texto" autoComplete="off" spellCheck="false"
              onChange={event => type(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') setQuery(''); else if (event.key === 'Enter') { field.current.blur(); reveal(); } else arrows(event); }} />
            {query && <button type="button" aria-label="Limpar a busca" onClick={() => { setQuery(''); field.current.focus(); }}><X size={18} aria-hidden="true" /></button>}
          </div>
        </div>
      </div>

      <div className="explorer-groups" role="group" aria-label="Assuntos">{groups.map(group =>
        <button key={group.id} type="button" aria-pressed={!found && item.group === group.id} onClick={event => { setQuery(''); pick(group.items[0]); event.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); }}>{group.name}</button>)}</div>

      <div className="explorer-body">
        <div className="explorer-stage" ref={stage}>
          <Screen item={item} view={view} basePath={basePath} near={near} onOpen={setInside} />
          <div className="explorer-info" data-moment={groupOf[item.group].moment}>
            {item.views.length > 1 && <div className="explorer-views" role="group" aria-label={'Situações de ' + item.name}>{item.views.map(([name], index) =>
              <button key={name} type="button" aria-pressed={!inside && index === viewIndex} onClick={() => { setInside(null); setViewIndex(index); }}>{name}</button>)}</div>}
            <div className="explorer-text" aria-live="polite">
              <h3 tabIndex={-1}>{item.name}</h3><p>{item.line}</p>
              <p className="explorer-where">{item.premium && <strong>Premium. </strong>}{state.note}{item.plus && soon && ` Em breve: ${item.plus}.`}</p>
            </div>
            <How item={item} />
          </div>
        </div>
        <div className="explorer-list">
          <p className="explorer-count" role="status">{found ? found.length === 0 ? 'Nada com esse nome.' : found.length === 1 ? '1 função encontrada' : `${found.length} funções encontradas` : `${items.length} de ${catalog.length} funções`}</p>
          {items.length > 0
            ? <ul ref={list} onKeyDown={arrows}>{items.map(entry => <li key={entry.id}><button type="button" data-item={entry.id} aria-pressed={entry.id === item.id} onClick={() => pick(entry, { show: true })}>
              <span>{entry.name}{found && <em>{groupOf[entry.group].name}</em>}</span><Tags item={entry} releases={releases} /></button></li>)}</ul>
            : <div className="explorer-empty"><p>Tente com outra palavra, ou veja uma destas:</p>{['música', 'lembrete', 'limpar', 'cotas'].map(word => <button key={word} type="button" onClick={() => type(word)}>{word}</button>)}</div>}
        </div>
      </div>
    </section>

    <section className="everything shell" id="plans" aria-labelledby="plans-title">
      <div className="everything-heading">{plansTitle}<p>O que você usa todo dia não custa nada. O premium é para quem quer que o Nook faça mais sozinho. Toque numa função para ver como ela é.</p></div>
      <Plan id="free" title="Grátis" text={soon ? 'Tudo o que a beta já tem, e o que chega em breve.' : 'Sem conta e sem prazo.'} premium={false} releases={releases} onPick={fromPlan} />
      <Plan id="premium" title="Premium" text={soon ? 'Em breve. O preço ainda não foi definido.' : 'O preço ainda não foi definido.'} premium releases={releases} onPick={fromPlan} />
      <p className="everything-note">{soon && 'O premium e o que está marcado “em breve” chegam na próxima versão, no Mac e no Windows. Onde está escrito só “Mac”, o Windows recebe também na próxima. '}As respostas da IA usam a sua própria chave, do provedor que você escolher, e é ele quem cobra pelo uso.</p>
    </section>
  </>;
}
