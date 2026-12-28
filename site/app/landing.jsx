'use client';

import { useEffect } from 'react';
import { ArrowRight, Download, FileImage, X } from 'lucide-react';
import { AppleLogo, WindowsLogo } from './brand-icons';
import { mountStory } from './scroll-controller';
import { NibGlyph } from './nib';
import { OrbitSection } from './orbit';
import { Day } from './day';
import { Landscape } from './landscape';
import { AnimatedHeading } from './heading';
import { Wordmark } from './wordmark';
import { Everything } from './everything';

const repo = 'https://github.com/uiukis/nook-releases';
const moods = [['idle', 'De boa'], ['working', 'Trabalhando'], ['waiting', 'Precisa de você'], ['done', 'Tudo pronto'], ['sleeping', 'Descansando']];

function DownloadButton({children = 'Baixar a beta', className = 'button'}) {
  return <button type="button" className={className} data-download=""><Download size={19} aria-hidden="true" />{children}</button>;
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
    <div className="site-content"><a className="skip" href="#chapter-home">Pular para os recursos</a>
      <main>
        <Day basePath={basePath} DownloadButton={DownloadButton} />
        <OrbitSection><AnimatedHeading id="orbit-title">Suas cotas na beirada da tela.</AnimatedHeading></OrbitSection>
        <section className="nib-section" id="nib" aria-labelledby="nib-title"><div className="shell">
          <div className="nib-copy"><AnimatedHeading id="nib-title">Seu dia tem companhia.</AnimatedHeading><p>Este é o Nib. Enquanto os agentes trabalham, ele acompanha. Precisou de você? Ele chama. Terminou? Dá pra ver na carinha dele.</p>
            <div className="mood-buttons" role="group" aria-label="Humores do Nib">{moods.map(([id, label]) => <button key={id} type="button" data-mood={id} aria-pressed={id === 'idle'}>{label}</button>)}</div></div>
          <div className="nib-room"><div className="companion-home"><div className="big-nib"><NibGlyph /></div></div>
            <div className="companion-effects" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div><div className="nib-shadow" /><div className="nib-bubble" role="status">Pode deixar comigo.</div></div>
        </div></section>
        <div className="daylight">
          <Everything><AnimatedHeading id="plans-title">Tudo o que cabe num notch.</AnimatedHeading></Everything>
          <section className="platforms shell" id="platforms" aria-labelledby="platform-title"><AnimatedHeading id="platform-title">Mac ou Windows. Com ou sem notch.</AnimatedHeading><div className="platform-columns">
            <article><AppleLogo size={44} aria-hidden="true" /><h3>No Mac</h3><p>Notch físico ou virtual, player completo, cotas, calendário e todas as integrações do Nook.</p><span>macOS 14 ou superior</span><DownloadButton className="button button-outline">Baixar para Mac</DownloadButton></article>
            <article><WindowsLogo size={40} aria-hidden="true" /><h3>No Windows</h3><p>Ilha nativa, agentes, música, Estante, voz, rotinas e limpeza, tudo no topo da tela. Com instalador x64 e ARM64.</p><span>Windows 10 (2004+) ou 11</span><DownloadButton className="button button-outline">Baixar para Windows</DownloadButton></article>
          </div><p className="honesty-note">A demonstração usa a interface do Mac com dados de exemplo e já mostra as telas da próxima versão.</p></section>
        </div>
        <section className="closing light" id="downloads" data-moment="hero" aria-labelledby="closing-title"><Landscape /><div className="closing-copy"><span className="closing-nib"><NibGlyph /></span><AnimatedHeading id="closing-title">Abre espaço pro seu dia.</AnimatedHeading><DownloadButton /><p>Instaladores públicos. Sem conta, sem login.</p></div>
          <footer className="shell"><a className="wordmark" href="#top" aria-label="Nook, início"><Wordmark /></a><span>Feito por Wilker Quirino.</span><a href={repo}>Versões e suporte</a></footer></section>
      </main>
      <Downloads releases={releases} />
    </div>
  </>;
}
