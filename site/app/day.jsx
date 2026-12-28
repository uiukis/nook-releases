import { ChevronUp } from 'lucide-react';
import { AppleLogo, WindowsLogo } from './brand-icons';
import features from './story-features.json';
import { moments } from './moments';
import { Landscape } from './landscape';
import { AnimatedHeading } from './heading';
import { NibGlyph } from './nib';
import { Wordmark } from './wordmark';

const byId = Object.fromEntries(features.map(feature => [feature.id, feature]));

function Feature({ feature }) {
  return <article className="feature" data-feature={feature.id} data-active="false" aria-labelledby={'title-' + feature.id}>
    <h3 id={'title-' + feature.id}>{feature.title}</h3>
    <p>{feature.text}</p>
    <div className="scenario-buttons" role="group" aria-label={'Situações de ' + feature.label}>{feature.states.map(([id, label]) =>
      <button key={id} type="button" data-scenario={id} data-for={feature.id} aria-pressed={id === 'default'}>{label}</button>)}</div>
    <p className="feature-note">{feature.tag && <strong>{feature.tag}. </strong>}{feature.note}</p>
  </article>;
}

function Moment({ moment }) {
  return <section className="moment" data-moment-panel={moment.id} data-active="false" aria-labelledby={'moment-' + moment.id}>
    <div className="moment-title"><AnimatedHeading id={'moment-' + moment.id}>{moment.title}</AnimatedHeading><p>{moment.text}</p></div>
    <div className="moment-features">
      <nav className="feature-tabs" aria-label={'Recursos: ' + moment.name}>{moment.features.map(id => <a key={id} href={'#chapter-' + id} data-chapter-link={id}>{byId[id].label}</a>)}</nav>
      <div className="feature-stack">{moment.features.map(id => <Feature key={id} feature={byId[id]} />)}</div>
    </div>
  </section>;
}

// A janela inteira é a tela do computador: um notch, uma paisagem, e a rolagem faz o dia passar.
// O palco fica parado (sticky); a trilha invisível por baixo dá a altura e os endereços #chapter-*.
export function Day({ basePath, DownloadButton }) {
  return <div className="day" id="top">
    <div className="day-stage light" data-moment="hero">
      <Landscape />
      <header className="site-header" role="banner">
        <a className="wordmark" href="#top" aria-label="Nook, início"><Wordmark /></a>
        <nav aria-label="Navegação principal"><a href="#chapter-home">Recursos</a><a href="#plans">Planos</a><a href="#platforms">Mac e Windows</a></nav>
        <span className="day-clock" aria-hidden="true">6:50</span><DownloadButton>Baixar beta</DownloadButton>
      </header>
      <div className="hero-notch story-notch" data-open="false">
        <button className="story-face" type="button" aria-expanded="false">
          <span className="story-row"><span className="story-left"><i aria-hidden="true" /><span>Entre janelas</span></span><span className="story-right">tocando</span></span>
          <span className="story-track"><i /><span><strong>Maré alta</strong><small>Luma</small></span></span>
          <span className="story-ask"><code>npm run test -- --watch=false</code><b>Revisar</b></span>
        </button>
        <div className="story-panel">
          <iframe className="demo-frame" src={basePath + '/preview/?embed=1#music'} title="Demonstração do recurso atual do Nook" />
          <button className="story-close" type="button" aria-label="Recolher o notch"><ChevronUp size={16} aria-hidden="true" /></button>
        </div>
      </div>

      <section className="hero" data-active="true" aria-labelledby="hero-title">
        <div className="hero-nib-scene"><button type="button" className="nib-home" data-mood="idle" aria-label="Seguir o Nib até os recursos"><NibGlyph /></button></div>
        <div className="hero-copy">
          <AnimatedHeading as="h1" id="hero-title">Seu dia.<br />{' '}No seu notch.</AnimatedHeading>
          <div className="hero-side"><p>Música, tarefas, arquivos e agentes de IA no topo da tela. Role a página e veja um dia inteiro passar por ele.</p>
            <div className="hero-actions"><DownloadButton /><span className="hero-compatibility"><span><AppleLogo size={15} aria-hidden="true" />macOS</span><span><WindowsLogo size={14} aria-hidden="true" />Windows</span></span></div></div>
        </div>
      </section>
      {moments.map(moment => <Moment key={moment.id} moment={moment} />)}
      <nav className="timeline" aria-label="Momentos do dia">{moments.map(moment => <a key={moment.id} href={'#chapter-' + moment.features[0]} data-moment-link={moment.id}><strong>{moment.time}</strong><span>{moment.name}</span></a>)}</nav>
    </div>
    <div className="day-track" aria-hidden="true"><i className="track-hero" />{moments.flatMap(moment => moment.features).map(id => <i key={id} id={'chapter-' + id} data-chapter={id} />)}</div>
  </div>;
}
