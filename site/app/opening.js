import {NookMotion} from './nook-motion';

// "A noite passa": a página abre às 22:10, com o Nib dormindo na serra e o notch quase apagado. O relógio corre até
// 6:50, a lua se põe e o sol nasce na paisagem de verdade do topo. O lembrete do notch acorda o Nib, a música começa
// e ele pula para o lugar dele. Nada é trocado no fim: o céu, o notch e o Nib da abertura são os da página.
const NIGHT=22*60+10,DAWN=30*60+50; // minutos, do dia anterior até 6:50
const clockAt=minutes=>{const m=Math.floor(minutes)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');};

export function runIntro({gsap,home,traveler,stage,paint,reduced,onDone,textMotion}) {
  const overlay=document.querySelector('.intro-overlay'),night=overlay.querySelector('.intro-night'),clock=overlay.querySelector('.intro-clock');
  const skip=overlay.querySelector('.skip-intro'),content=document.querySelector('.site-content'),sun=stage.querySelector('.sun'),notch=stage.querySelector('.story-notch');
  const nib=traveler.querySelector('canvas'),squash=traveler.querySelector('.nib-glyph');
  const media=matchMedia('(prefers-reduced-motion: reduce)'),previousOverflow=document.body.style.overflow;
  const elements={header:'.site-header',copy:'.hero-copy',stage:'.hero-nib-scene',home,traveler};
  let finished=false,disposed=false,timer=null,timeline=null;
  const started=performance.now();
  const context=gsap.context(()=>{});
  const release=()=>{content.inert=false;document.body.style.overflow=previousOverflow;};
  const mood=name=>{nib.dataset.nib=name;};
  function tidy(){
    overlay.hidden=true;stage.dataset.moment='hero';mood('idle');
    gsap.set([sun,notch],{clearProps:'left,top,y,backgroundColor'});
    gsap.set(squash,{clearProps:'transform,transformOrigin'});
  }
  function complete(){
    if(disposed||finished)return;finished=true;
    clearTimeout(timer);timeline?.pause();
    document.body.dataset.intro='done';document.body.dataset.introElapsedMs=String(Math.round(performance.now()-started));
    gsap.set(['.site-header','.hero-copy','.hero-nib-scene'],{clearProps:'opacity,transform,clipPath'});
    gsap.set(home,{opacity:1});tidy();textMotion?.showHero();textMotion?.refresh();
    home.disabled=false;home.setAttribute('aria-hidden','false');release();onDone();
  }

  function build(){
    const width=document.documentElement.clientWidth,height=innerHeight,small=width<900;
    const target=(()=>{gsap.set('.hero-nib-scene',{y:0,scale:1});const box=home.getBoundingClientRect();gsap.set('.hero-nib-scene',{y:18,scale:.98});return box;})();
    const size=Math.min(small?150:230,height*.25),bed={x:width*(small?.5:.68)-size/2,y:height*(small?.42:.6)-size/2};
    const time={minutes:NIGHT};let shown='';
    const tick=()=>{
      const now=clockAt(time.minutes);if(now===shown)return;shown=now;clock.textContent=now;
      const face=notch.querySelector('.nf-clock');if(face)face.textContent=now.padStart(5,'0');
    };
    const tl=gsap.timeline({paused:true});
    gsap.set(traveler,{x:bed.x,y:bed.y,scale:size/80,opacity:0,rotation:0,transformOrigin:'0 0'});
    gsap.set(squash,{transformOrigin:'50% 85%'});
    gsap.set(sun,{left:'78%',top:'22%'});
    mood('sleeping');

    /* 1 · noite: a cena aparece, o notch desce apagado, o Nib dorme */
    tl.to(night,{opacity:0,duration:.45,ease:'power1.out'},0);
    tl.to(traveler,{opacity:1,duration:.4},.05);
    tl.from(notch,{y:-60,duration:.5,ease:'back.out(1.5)'},.12);
    /* 2 · o relógio corre, a lua se põe, o sol nasce atrás das serras */
    tl.to(time,{minutes:DAWN,duration:1.75,ease:'power2.inOut',onUpdate:tick},.6);
    tl.to(sun,{left:'94%',top:'78%',duration:.85,ease:'power2.in'},.6);
    tl.call(()=>{stage.dataset.moment='hero';},null,1.05);
    tl.set(sun,{left:'50%',top:'80%'},1.46);
    tl.to(sun,{left:'66%',top:small?'25%':'37%',duration:1.35,ease:'power3.out'},1.48);
    /* 3 · o lembrete do notch acorda o Nib */
    // sair do sono já é um bocejo e uma espreguiçada (nib-moves.js)
    tl.call(()=>paint(['reminder',{name:'Bom dia'}]),null,2.36);
    tl.call(mood,['idle'],2.44);
    tl.to(traveler,{y:bed.y-size*.1,duration:.14,ease:'power2.out',yoyo:true,repeat:1},2.4);
    /* 4 · a música começa e a página se arruma em volta */
    tl.call(()=>paint('music'),null,3.60);
    tl.call(mood,['dance'],3.60);
    tl.to(clock,{opacity:0,y:-34,duration:.28,ease:'power2.in'},3.42);
    tl.set(elements.copy,{opacity:1,y:0},3.64);
    tl.fromTo('.hero-side',{opacity:0,y:14},{opacity:1,y:0,duration:.45,ease:'power3.out',clearProps:'opacity,transform'},3.90);
    if(textMotion?.heroWords?.length)tl.add(NookMotion.text(gsap,textMotion.heroWords).paused(false),3.66);
    tl.to(skip,{opacity:0,duration:.2},3.60);
    tl.to(elements.stage,{opacity:1,y:0,scale:1,duration:.3},3.70);
    tl.to(elements.header,{opacity:1,y:0,duration:.45,ease:'power2.out'},3.85);
    tl.to(traveler,{motionPath:{path:[{x:(bed.x+target.left)/2,y:Math.max(small?96:104,Math.min(bed.y,target.top)-height*.06)},{x:target.left,y:target.top}],curviness:1.2},scale:target.width/80,duration:.7,ease:'power2.inOut'},3.62);
    tl.call(complete,null,4.50);
    return tl;
  }

  const skipIntro=()=>complete();
  const key=event=>{if(event.key==='Escape'&&document.body.dataset.intro!=='done'){event.preventDefault();skipIntro();}};
  const preference=()=>{if(media.matches)skipIntro();};
  const resize=()=>{if(document.body.dataset.intro!=='done')skipIntro();};
  skip.addEventListener('click',skipIntro);window.addEventListener('keydown',key);window.addEventListener('resize',resize);media.addEventListener('change',preference);
  const bypass=reduced()||navigator.connection?.saveData||(location.hash&&location.hash!=='#top')||scrollY>32;
  if(bypass)complete();
  else{
    // Fast Refresh pode remontar depois de uma abertura anterior: volta ao estado do CSS.
    gsap.set([night,skip,clock],{clearProps:'opacity,transform'});
    overlay.hidden=false;content.inert=true;document.body.style.overflow='hidden';
    document.body.dataset.intro='preparing';overlay.dataset.introState='preparing';
    stage.dataset.moment='noite';paint(['asleep',{time:'22:10'}]);
    context.add(()=>NookMotion.prepareAssembly(gsap,elements));
    timer=setTimeout(skipIntro,5200);
    document.fonts.ready.then(()=>{
      if(disposed||finished)return;
      context.add(()=>{timeline=build();});
      void stage.offsetWidth; // a noite entra sem transição; só o amanhecer anima
      document.body.dataset.intro='playing';overlay.dataset.introState='playing';
      timeline.play(0);
    });
  }
  return ()=>{
    disposed=true;clearTimeout(timer);timeline?.kill();context.revert();
    gsap.set(['.site-header','.hero-copy','.hero-nib-scene'],{clearProps:'opacity,transform,clipPath'});
    skip.removeEventListener('click',skipIntro);window.removeEventListener('keydown',key);window.removeEventListener('resize',resize);media.removeEventListener('change',preference);
    tidy();release();
  };
}
