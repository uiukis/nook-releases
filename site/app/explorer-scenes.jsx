'use client';

import { useEffect, useRef, useState } from 'react';
import { nookIcon } from './nook-icons';
import { brandPaths } from './brand-marks';
import { faceHTML, faceOf } from './notch-faces';
import { NibGlyph } from './nib';
import { startTide } from './orbit-tide';

// As partes do Nook que ficam fora do painel, com as medidas do app em Swift. `--u` é um ponto do app nesta tela (explorer.css).
const Icon = ({ name, size = 12, weight = 2 }) => <i className="ic" dangerouslySetInnerHTML={{ __html: nookIcon(name, size, weight) }} />;

/* menu em volta do mouse: RadialMenu.swift e RadialGeometry.swift */
const choices = [['house', 'Início', { tab: 'home' }], ['play', 'Tocar ou pausar', { face: 'music' }], ['checklist', 'Dia', { tab: 'day' }], ['bolt', 'Rotinas', { tab: 'routines' }], ['record', 'Gravar a tela', { face: 'recording' }], ['tray', 'Estante', { tab: 'shelf' }], ['timer', 'Ferramentas', { tab: 'tools' }], ['clipboard', 'Histórico', { tab: 'clipboard' }]];
const around = (degrees, radius) => [Math.cos(degrees * Math.PI / 180) * radius, Math.sin(degrees * Math.PI / 180) * radius];
function slice(index) {
  const step = 360 / choices.length, at = step * index - 90, [a, b] = [at - step / 2, at + step / 2];
  const points = [[a, 114], [b, 114], [b, 34], [a, 34]].map(([degrees, radius]) => around(degrees, radius).map(v => v.toFixed(2)).join(' '));
  return `M${points[0]}A114 114 0 0 1 ${points[1]}L${points[2]}A34 34 0 0 0 ${points[3]}Z`;
}
function Radial({ onOpen }) {
  const [index, setIndex] = useState(0), ring = useRef(null);
  function aim(event) {
    const box = ring.current.getBoundingClientRect(), x = event.clientX - box.left - box.width / 2, y = event.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 34 / 236) return setIndex(null);
    setIndex(Math.round((Math.atan2(y, x) * 180 / Math.PI + 90 + 360) / (360 / choices.length)) % choices.length);
  }
  return <div className="sc-radial" onPointerMove={aim}>
    <div className="sc-ring" ref={ring}>
      <svg viewBox="-118 -118 236 236" aria-hidden="true">{index !== null && <path d={slice(index)} />}<circle r="32" /></svg>
      {choices.map(([icon, name, show], i) => { const [x, y] = around(360 / choices.length * i - 90, 72);
        return <button key={name} type="button" aria-label={name} data-on={index === i} onFocus={() => setIndex(i)} onClick={() => onOpen(show)} style={{ '--x': x, '--y': y }}><Icon name={icon} size={18} /></button>; })}
      <b>{index === null ? 'Nook' : choices[index][1]}</b>
    </div>
  </div>;
}

/* os cinco formatos: NotchGeometry.swift e NotchShell.swift */
const face = (kind, options) => ({ __html: faceHTML(faceOf(kind, options)) });
function Form({ form }) {
  if (form === 'dock') return <div className="sc-dock"><span dangerouslySetInnerHTML={{ __html: faceOf('idle').left }} /><b>07:40</b><span className="sc-nib"><NibGlyph /></span></div>;
  if (form === 'bar') return <div className="sc-bar"><svg viewBox="0 0 668 36" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0C32 0 32 36 64 36H604C636 36 636 0 668 0Z" /></svg>
    <span><i dangerouslySetInnerHTML={{ __html: faceOf('idle').left.split('<b')[0] }} />18%&ensp;9,8/16 GB</span><b>07:40</b><span>8 de jan<Icon name="translate" size={12} /><Icon name="power" size={12} /><i className="sc-nib"><NibGlyph /></i></span></div>;
  return <div className="sc-form" data-form={form}>{form === 'line' && <p>Passe o mouse na linha</p>}<div className="sc-face" tabIndex={form === 'line' ? 0 : undefined} role="img" aria-label={{ notch: 'Notch preso ao topo', island: 'Ilha solta do topo', line: 'Linha fina no topo; cresce com o mouse' }[form]}><div dangerouslySetInnerHTML={face('idle')} /></div></div>;
}

/* Órbita: o mesmo desenho da seção dela */
function Orbit() {
  const canvas = useRef(null), tide = useRef(null), side = useRef('right'), open = useRef(true);
  useEffect(() => {
    tide.current = startTide(canvas.current, () => ({ keep: open.current, side: side.current, state: 'working', replay: 0 }), where => { side.current = where; }, { nib: false });
    return () => tide.current.stop();
  }, []);
  return <canvas ref={canvas} className="sc-orbit" role="img" aria-label="A Órbita aberta na borda da tela, com as cotas de Claude, Grok Build e Codex"
    onPointerDown={event => tide.current.down(event)} onPointerMove={event => { open.current = false; tide.current.move(event); }} onPointerUp={event => tide.current.up(event)}
    onPointerCancel={event => tide.current.up(event)} onPointerLeave={event => { open.current = true; tide.current.leave(event); }} onContextMenu={event => { event.preventDefault(); tide.current.cross(); }} />;
}

/* Nib em tela cheia: NibScreen.swift */
const arcs = [[.56, 90, 8.300], [.66, 35, -5], [.78, 60, 12.500], [.9, 22, -7.700], [1, 75, 20]];
const Card = ({ title, children }) => <div className="sf-card"><h4>{title}</h4>{children}</div>;
const Gauge = ({ name, value }) => <div className="sf-gauge"><svg viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="34.5" /><circle cx="37" cy="37" r="34.5" pathLength="100" strokeDasharray={value + ' 100'} transform="rotate(-90 37 37)" /></svg><b>{value}%</b><small>{name}</small></div>;
const Row = ({ icon, mark, text, side }) => <div className="sf-row">{icon ? <Icon name={icon} size={12} /> : <svg viewBox="0 0 24 24" aria-hidden="true" style={{ fill: mark[1] }}><path d={brandPaths[mark[0]]} /></svg>}<span>{text}</span><small>{side}</small></div>;
function Full() {
  const [heard, setHeard] = useState(false);
  return <div className="sc-full">
    <svg className="sf-rings" viewBox="-310 -310 620 620" aria-hidden="true">
      {arcs.map(([radius, part, seconds], i) => <circle key={radius} r={302 * radius} pathLength="100" strokeDasharray={part + ' 100'} style={{ strokeWidth: i === 1 ? 4 : 1.4, opacity: .32 - .05 * i, animationDuration: Math.abs(seconds) + 's', animationDirection: seconds < 0 ? 'reverse' : 'normal' }} />)}
      {Array.from({ length: 72 }, (_, i) => <path key={i} d={`M${302 * .84} 0H${302 * (i % 6 ? .855 : .87)}`} transform={`rotate(${i * 5})`} style={{ opacity: i % 6 ? .18 : .4 }} />)}
    </svg>
    <div className="sf-head"><div><strong>Boa noite</strong><small>sexta-feira, 8 de janeiro</small></div><b>22:10</b><span><Icon name="x" size={14} /></span></div>
    <div className="sf-side"><Card title="Computador"><div className="sf-gauges"><Gauge name="CPU" value={18} /><Gauge name="Memória" value={61} /></div></Card>
      <Card title="Música"><div className="sf-player"><div><strong>Entre janelas</strong><small>Luma</small></div><Icon name="backend" size={11} /><Icon name="pause" size={14} /><Icon name="forwardend" size={11} /></div></Card></div>
    <button type="button" className="sf-nib" aria-label="Falar com o Nib" onClick={() => setHeard(value => !value)}><NibGlyph mood={heard ? 'done' : 'idle'} id="full" /></button>
    <div className="sf-side"><Card title="A seguir"><Row icon="bell" text="Pagar o aluguel" side="amanhã 09:00" /><Row icon="calendar" text="Reunião de planejamento" side="10:00" /><Row icon="circle" text="Responder a proposta" /></Card>
      <Card title="Agentes"><Row mark={['claude', '#dca185']} text="api" side="trabalhando" /><Row mark={['codex', '#d6dce7']} text="site" side="esperando" /></Card></div>
    <div className="sf-speech">{heard ? <><strong data-on="">“Me lembra de ligar pro João às 15h”</strong><em>Lembrete: ligar pro João, amanhã às 15:00.</em></> : <><strong>Toque no Nib ou aperte espaço para falar</strong><small>Esc fecha</small></>}</div>
  </div>;
}

/* Configurações: SettingsWindow.swift e as seções dela */
const areas = [['Nook', ['Geral', 'Aparência', 'Notch', 'Órbita', 'Atalhos', 'Avisos']], ['Agentes', ['Contas', 'Agentes']], ['Recursos', ['Voz e IA', 'Dia a dia', 'Mídia', 'Estante e cópias']], ['Este Mac', ['Privacidade', 'Testes']]];
const icons = { Geral: 'gear', Aparência: 'palette', Notch: 'appx', Órbita: 'record', Atalhos: 'keyboard', Avisos: 'bell', Contas: 'circle', Agentes: 'terminal', 'Voz e IA': 'wave', 'Dia a dia': 'sun', Mídia: 'play', 'Estante e cópias': 'tray', Privacidade: 'hand', Testes: 'bolt' };
const panes = {
  avisos: ['Avisos', 'Quando o Nook pode chamar a sua atenção, e como.', [['Não perturbe', [['Horário silencioso', 'Das 22:00 às 07:00 do dia seguinte, o Nook não toca nem abre sozinho. O que chegar fica em Avisos.', true], ['Das', 'Lembretes, timers e foco que você marcou continuam tocando.', ['22:00', '07:00']], ['Modo jogo', 'Silencia tudo e só abre com clique, até você desligar.', false]]], ['Pedidos de permissão', [['Abrir ao receber um pedido', 'Mostra o contexto e o comando completo na aba de permissões.', true], ['Som ao receber um pedido', 'Chama a atenção quando um agente precisa de uma decisão.', true]]]]],
  atalhos: ['Atalhos', 'O que abre o Nook de qualquer app, pelo teclado ou pelo mouse.', [['Teclado', [['Abrir ou fechar o notch', '', ['⌃⌥ Espaço']], ['Abrir o histórico da área de transferência', '', ['⌃⌥ V']], ['Falar com o Nib (segurar ouve até soltar)', '', ['⌃⌥ F']], ['Traduzir ou explicar o texto selecionado', '', ['⌃⌥ T']], ['Permitir o pedido de permissão mais antigo', '', ['⌃⌥ Y']], ['Negar o pedido de permissão mais antigo', '', ['⌃⌥ N']]]]]],
  voz: ['Voz e IA', 'Falar com o Nib, conversar com a IA e o que ele lembra sobre você.', [['Voz', [['Ouvir “Ei, Nib”', 'O microfone fica aberto e a fala é reconhecida neste Mac. Nenhum áudio é guardado.', false], ['Responder em voz alta', 'Além de mostrar a resposta no notch.', true], ['Voz natural', 'A voz do Nib roda neste Mac, sem internet.', true]]], ['Conversar com a IA', [['Perguntar à IA por voz', 'O que o Nib não reconhece como comando vira uma pergunta para a IA.', true]]]]],
  geral: ['Geral', 'Inicialização, desempenho e versão do Nook.', [['Inicialização', [['Abrir ao iniciar o Mac', 'Mantém o Nook disponível na barra de menus após iniciar a sessão.', true]]], ['Desempenho', [['Modo de desempenho', '', 'modes']]]]],
  agentes: ['Agentes', 'Veja como cada ferramenta e o terminal se conectam ao Nook e instale o que falta.', [['Claude Code', [['Integração', 'Instalada, atual e respondendo · último evento há 2 min', 'ok']]], ['Grok Build', [['Integração', 'Os hooks instalados são de uma versão antiga. Reparar reinstala os hooks do Nook, com backup.', 'repair']]], ['Comandos longos no terminal', [['Avisar ao terminar um comando longo', 'O aviso aparece quando o terminal está em segundo plano.', true]]]]],
};
const modes = [['Econômico', 'Animações a 24 fps, em repouso quase parado. Menos CPU e bateria.'], ['Equilibrado', 'Movimento fluido durante a atividade, na taxa do monitor nas transições, e menos atualizações em repouso.'], ['Máximo', 'Pelo menos 60 fps o tempo todo, inclusive o mascote respirando em repouso. Mais CPU.']];
const found = [['Abrir o notch', 'Notch · Abrir'], ['Controles rápidos no hover', 'Notch · Abrir'], ['Opções do menu', 'Atalhos · Menu em volta do mouse'], ['Segurar o botão do meio', 'Atalhos · Menu em volta do mouse'], ['Mostrar o ponteiro', 'Mídia · Gravação da tela']];

function Settings({ pane }) {
  const searching = pane === 'busca';
  const [flips, setFlips] = useState({}), [mode, setMode] = useState(1), [fixed, setFixed] = useState(false);
  const [title, subtitle, sections] = searching ? ['Busca', '5 opções encontradas.', [['', found.map(([name, place]) => [name, place.replace(' · ', ' → '), null])]]] : panes[pane];
  const control = (name, value) => value === null ? null
    : typeof value === 'boolean' ? <button type="button" className="ss-switch" role="switch" aria-checked={flips[name] ?? value} aria-label={name} onClick={() => setFlips({ ...flips, [name]: !(flips[name] ?? value) })} />
    : value === 'modes' ? <span className="ss-modes">{modes.map(([label], i) => <button key={label} type="button" aria-pressed={mode === i} onClick={() => setMode(i)}>{label}</button>)}</span>
    : value === 'ok' || (value === 'repair' && fixed) ? <span className="ss-ok"><Icon name="checkcirclefill" size={13} /></span>
    : value === 'repair' ? <button type="button" className="ss-button" onClick={() => setFixed(true)}>Reparar</button>
    : value.map(text => <kbd key={text}>{text}</kbd>);
  const detail = (text, value) => value === 'modes' ? modes[mode][1] : value === 'repair' && fixed ? 'Instalada, atual e respondendo · último evento agora' : text;
  return <div className="sc-settings">
    <div className="ss-side"><span className="ss-lights"><i /><i /><i /></span><strong>Configurações</strong><span className="ss-search"><Icon name="search" size={10} />{searching ? <b>mouse</b> : 'Buscar'}</span>
      {areas.map(([area, sections_]) => <div key={area}><small>{area}</small>{sections_.map(name => <span key={name} data-on={!searching && name === title}><Icon name={icons[name]} size={12} />{name}</span>)}</div>)}</div>
    <div className="ss-pane"><h4>{title}</h4><p>{subtitle}</p>
      {sections.map(([name, rows]) => <div key={name}>{name && <small>{name}</small>}<div className="ss-rows">{rows.map(([label, text, value]) => <div key={label}><span><b>{label}</b>{detail(text, value) && <em>{detail(text, value)}</em>}</span>{control(label, value)}</div>)}</div></div>)}</div>
  </div>;
}

const scenes = { radial: Radial, form: Form, orbit: Orbit, full: Full, settings: Settings };
export function Scene({ spec, onOpen }) {
  const Part = scenes[spec.scene];
  return <Part {...spec} onOpen={onOpen} />;
}
