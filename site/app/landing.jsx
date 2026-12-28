'use client';

import { Children, cloneElement, isValidElement, useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ChevronUp, Download, FileImage, X } from 'lucide-react';
import { AppleLogo, WindowsLogo } from './brand-icons';
import features from './story-features.json';
import { mountStory } from './scroll-controller';
import { NibGlyph } from './nib';
import { OrbitSection } from './orbit';
import { NotchHero } from './notch-hero';
import { Wordmark } from './wordmark';
import { NibAgent } from './nib-agent';
import { Everything } from './everything';

const repo = 'https://github.com/uiukis/nook-releases';
const moods = [['idle', 'De boa'], ['working', 'Trabalhando'], ['waiting', 'Precisa de você'], ['done', 'Tudo pronto'], ['sleeping', 'Descansando']];
const chapterHints = {
  music: ['Dá o play no Nook.', 'Pode pausar, trocar de faixa e testar a letra.'],
  files: ['Solta no notch.', 'Veja a Estante com arquivos, uma captura nova ou vazia.'],
  usage: ['Uma olhada antes de continuar.', 'Teste como fica quando uma conta chega perto do limite.'],
  agents: ['Tem alguém trabalhando.', 'Experimente quando o agente precisa de você.'],
  clipboard: ['Aquele texto ainda tá aqui.', 'Explore a busca, a prévia e o histórico.'],
  tools: ['Um tempo pra você.', 'Comece pelo foco ou dê uma olhada na agenda.'],
  system: ['Como anda o seu computador?', 'Compare os estados e mexa nos controles.'],
  mole: ['Clica em Limpar.', 'Clique em Limpar no painel. O Nook pede sua confirmação, e aqui é só demonstração.'],
  approvals: ['A última palavra é sua.', 'Abra um pedido e confira o contexto antes de decidir.'],
  home: ['Bom dia, por aqui.', 'Veja um dia cheio e um dia livre.'],
  day: ['Marca uma como feita.', 'Marque uma tarefa, some um copo de água e espie os lembretes.'],
  talk: ['Quatro jeitos de pedir.', 'Peça por escrito, por voz, com um texto selecionado ou pelo WhatsApp.'],
  make: ['Roda a rotina.', 'Rode a rotina, recolha um ramo do mapa ou comece uma gravação.'],
};

function Words({children,letters}) {
  return Children.map(children,(child,index)=>{
    if(typeof child==='string')return child.split(/(\s+)/).map((part,i)=>part.trim()?<span className="motion-word" key={index+'-'+i}>{letters?Array.from(part).map((letter,k)=><span className="motion-letter" aria-hidden="true" key={k}>{letter}</span>):part}</span>:part);
    if(isValidElement(child)&&child.props.children!==undefined)return cloneElement(child,{},<Words letters={letters}>{child.props.children}</Words>);
    return child;
  });
}
// With `letters`, each glyph is its own span so scroll can slide the title in from the side.
function AnimatedHeading({as:Tag='h2',children,letters=false,...props}) {return <Tag {...props} aria-label={letters&&typeof children==='string'?children:undefined}><Words letters={letters}>{children}</Words></Tag>;}

function DownloadButton({children = 'Baixar a beta', className = 'button'}) {
  return <button type="button" className={className} data-download=""><Download size={19} aria-hidden="true" />{children}</button>;
}


function FeatureChapters({basePath}) {
  return <section className="scroll-features story shell" id="features" aria-label="Conheça os recursos do Nook">
    <div className="story-column">{features.map((feature, index) => <article className="story-chapter" id={'chapter-' + feature.id} data-chapter={feature.id} data-active="false" aria-labelledby={'chapter-' + feature.id + '-title'} key={feature.id}>
      <span className="chapter-label">{feature.label}</span><AnimatedHeading id={'chapter-' + feature.id + '-title'}>{feature.title}</AnimatedHeading><p>{feature.text}</p>
      <div className="chapter-details"><span className="chapter-step">{index + 1} de {features.length}</span><p className="chapter-invitation">{chapterHints[feature.id][0]}</p><p className="chapter-hint">{chapterHints[feature.id][1]}</p>
        <div className="scenario-buttons" role="group" aria-label={'Situações de ' + feature.label}>{feature.states.map(([id, label]) => <button key={id} type="button" data-scenario={id} data-for={feature.id} aria-pressed={id === 'default'}>{label}</button>)}</div>
        <ul>{feature.details.map(detail => <li key={detail}>{detail}</li>)}</ul><p className="platform-note">{feature.win}</p>
      </div>
    </article>)}</div>
    <div className="story-stage">
      <div className="story-screen">
        <div className="story-menubar" aria-hidden="true"><span>Finder&emsp;Arquivo&emsp;Editar</span><span>sex. 14:32</span></div>
        <div className="story-notch" data-open="false">
          <button className="story-face" type="button" aria-expanded="false"><span className="story-left"><i aria-hidden="true" /><span>Entre janelas</span></span><span className="story-right">tocando</span></button>
          <div className="story-panel">
            <iframe className="demo-frame" src={basePath + '/preview/?embed=1#music'} title="Demonstração do recurso atual do Nook" />
            <button className="story-close" type="button" aria-label="Recolher o notch"><ChevronUp size={16} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
      <p className="story-hint">O painel é a demonstração: pode clicar.</p>
    </div>
  </section>;
}

function Downloads({releases}) {
  const packages = [[AppleLogo, 'macOS', 'Apple Silicon e Intel · ' + releases.macos.version, releases.macos.download], [WindowsLogo, 'Windows · Intel/AMD', 'Instalador x64 · ' + releases.windows.version, releases.windows.x64], [WindowsLogo, 'Windows · ARM64', 'Para PCs com processador ARM · ' + releases.windows.version, releases.windows.arm64]];
  return <dialog className="download-dialog" id="download-dialog" aria-labelledby="download-heading">
    <button className="close-dialog" type="button" aria-label="Fechar downloads"><X size={20} aria-hidden="true" /></button>
    <span className="dialog-nib"><NibGlyph /></span><AnimatedHeading id="download-heading">Vem pro seu notch.</AnimatedHeading><p>Escolha o pacote para o seu computador.</p>
    {packages.map(([Icon, title, detail, href]) => <a key={title} href={href}><Icon size={23} aria-hidden="true" /><span><strong>{title}</strong><small>{detail}</small></span><Download size={19} aria-hidden="true" /></a>)}
    <small className="dialog-foot">A beta ainda não tem assinatura de distribuição. <a href={repo + '#baixar-a-beta'}>Como instalar</a></small>
    <div className="download-meta"><a href={releases.releaseUrl}>Notas da versão</a><a href={releases.checksums}>Verificar arquivos</a></div>
  </dialog>;
}

export function Landing({releases, basePath}) {
  useEffect(() => mountStory(), []);
  return <>
    <div className="intro-overlay" aria-label="Abertura do Nook" data-intro-state="pending">
      <div className="intro-stage" aria-hidden="true">
        <div className="intro-glow" /><div className="intro-floor"><i className="intro-ring" /><i className="intro-ring" /></div>
        <div className="intro-word"><span>N</span><span>o</span><span className="intro-slot" /><span>k</span></div>
        <div className="intro-line">{'Seu dia. No seu notch.'.split(' ').map((word, i) => <span key={i}>{word}</span>)}</div>
      </div>
      <button className="skip-intro" type="button">Pular abertura <ArrowRight size={16} aria-hidden="true" /></button>
    </div>
    <div className="intro-notch" aria-hidden="true" hidden>
      <div className="intro-face" data-face="music"><span className="l"><i />Entre janelas</span><span className="r">tocando<span className="intro-bars"><b /><b /><b /><b /></span></span></div>
      <div className="intro-face" data-face="ask"><span className="l"><i />Claude pede</span><span className="r">api</span><code>npm run test -- --watch=false</code><em>Revisar</em></div>
      <div className="intro-face" data-face="done"><span className="l"><i />api pronto</span><span className="r">2 min</span></div>
    </div>
    <noscript><style>{'.intro-overlay,.intro-notch{display:none!important}'}</style></noscript>
    <div className="nib-traveler" aria-hidden="true"><NibGlyph /><span className="nib-cargo"><FileImage size={24} /></span></div>
    <div className="site-content"><a className="skip" href="#features">Pular para os recursos</a><div id="top" />
      <header className="site-header shell"><a className="wordmark" href="#top" aria-label="Nook, início"><Wordmark /></a><nav aria-label="Navegação principal"><a href="#features">Recursos</a><a href="#orbit">Órbita</a><a href="#plans">Grátis e premium</a><a href="#platforms">Mac e Windows</a></nav><DownloadButton>Baixar beta</DownloadButton></header>
      <main>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-copy"><AnimatedHeading as="h1" id="hero-title">Seu dia.<br />{' '}No seu<br /><span className="notch-word">notch.<i aria-hidden="true" /></span></AnimatedHeading><p>Música, tarefas, arquivos e agentes de IA. Tudo perto, sem sair do que você está fazendo.</p>
            <div className="hero-actions"><DownloadButton /><a className="button button-outline" href="#features">Explorar recursos</a></div><div className="hero-compatibility"><span><AppleLogo size={14} aria-hidden="true" />macOS</span><span><WindowsLogo size={14} aria-hidden="true" />Windows</span></div>
          </div>
          <NotchHero basePath={basePath} />
        </section>
        <FeatureChapters basePath={basePath} />
        <NibAgent />
        <section className="nib-section shell" id="nib" aria-labelledby="nib-title">
          <div className="nib-room" data-mood="idle">
            <div className="companion-task"><div className="companion-task-heading"><span className="task-light" /><strong>nook</strong><span className="task-status">Tudo tranquilo</span></div><p className="task-line">Um respiro entre uma tarefa e outra.</p><div className="task-progress"><i /></div></div>
            <div className="companion-home"><div className="big-nib"><NibGlyph /></div></div>
            <div className="companion-effects" aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i} />)}</div><div className="nib-shadow" /><div className="nib-bubble" role="status">Pode deixar comigo.</div>
          </div>
          <div className="nib-copy"><span className="chapter-label">Conheça o Nib</span><AnimatedHeading id="nib-title">Seu dia tem<br />companhia.</AnimatedHeading><p>Enquanto os agentes trabalham, ele acompanha. Precisou de você? Ele chama. Terminou? Dá pra ver na carinha dele.</p><div className="mood-buttons" role="group" aria-label="Humores do Nib">{moods.map(([id,label])=><button key={id} type="button" data-mood={id} aria-pressed={id==='idle'}>{label}</button>)}</div><p className="companion-invitation">Escolha um momento. Ele tem um jeito pra cada um.</p></div>
        </section>
        <OrbitSection><span className="chapter-label">Órbita</span><AnimatedHeading id="orbit-title">Suas cotas<br />na beirada<br />da tela.</AnimatedHeading></OrbitSection>
        <Everything><AnimatedHeading id="plans-title">Tudo o que cabe<br />{' '}num notch.</AnimatedHeading></Everything>
        <section className="platforms shell" id="platforms" aria-labelledby="platform-title"><div className="platforms-heading"><AnimatedHeading id="platform-title">Mac ou Windows.<br />Tem um lugar pra ele.</AnimatedHeading><p>O mesmo espírito, com as possibilidades de cada sistema.<br />{' '}Sem precisar ter uma tela com notch.</p></div><div className="platform-columns">
          <article><AppleLogo size={27} aria-hidden="true" /><h3>Feito pra se sentir em casa no Mac.</h3><p>Notch físico ou virtual, player completo, cotas, calendário e todas as integrações do Nook.</p><span>macOS 14 ou superior</span><DownloadButton className="text-action">Baixar para Mac</DownloadButton></article>
          <article><WindowsLogo size={25} aria-hidden="true" /><h3>O topo da sua tela, agora no Windows.</h3><p>Ilha nativa, agentes, música, Estante, voz, rotinas e limpeza, tudo no topo da tela. Com instalador x64 e ARM64.</p><span>Windows 10 (2004+) ou 11</span><DownloadButton className="text-action">Baixar para Windows</DownloadButton></article>
        </div><p className="honesty-note">A demonstração usa a interface do Mac com dados de exemplo e já mostra as telas da próxima versão. As notas de cada recurso mostram as diferenças no Windows.</p></section>
        <section className="closing shell" id="downloads"><span className="closing-nib"><NibGlyph /></span><AnimatedHeading>Abre espaço<br />pro seu dia.</AnimatedHeading><DownloadButton /><p>Instaladores públicos. Sem conta, sem login.</p></section>
      </main>
      <footer className="shell"><a className="wordmark" href="#top" aria-label="Nook, início"><Wordmark /></a><span>Feito por Wilker Quirino.</span><a href={repo}>Versões e suporte</a></footer>
      <nav className="chapter-nav" aria-label="Navegar pelos recursos">{features.map(feature => <a href={'#chapter-' + feature.id} data-chapter-link={feature.id} aria-label={feature.label} key={feature.id}><span className="chapter-nav-label">{feature.label}</span><i aria-hidden="true" /></a>)}</nav>
      <a className="mobile-chapter-next" href={'#chapter-' + features[1].id} aria-label="Ir para o próximo recurso"><span className="mobile-chapter-label">Música</span><span className="mobile-chapter-count">1 / {features.length}</span><ArrowDown size={14} aria-hidden="true" /></a>
      <Downloads releases={releases} />
      <script id="feature-data" type="application/json" dangerouslySetInnerHTML={{__html: JSON.stringify(features).replaceAll('<', '\\u003c')}} />
    </div>
  </>;
}
