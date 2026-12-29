import {NookMotion} from './nook-motion';

// "O notch acorda o dia": de perto, o notch às 22:10 com o Nib dormindo dentro dele. O relógio corre até 6:50 enquanto a
// noite clareia e a câmera desce do céu até o vale; o lembrete toca, o Nib pula para fora e a página está em volta.
// O céu do amanhecer, o notch e o Nib são os da página. No fim todos já estão no lugar e só se apaga o que é da abertura.
const NIGHT=22*60+10,DAWN=30*60+50; // minutos, do dia anterior até 6:50
const clockAt=minutes=>{const m=Math.floor(minutes)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};

export function runIntro({gsap,home,traveler,stage,paint,reduced,onDone,textMotion}) {
  const $=selector=>stage.querySelector(selector);
  const overlay=document.querySelector('.intro-overlay'),skip=overlay.querySelector('.skip-intro'),content=document.querySelector('.site-content');
  const night=$('.intro-sky'),glow=$('.intro-glow'),moon=night.querySelector('.sun'),sun=stage.querySelector(':scope > .landscape .sun');
  const ridges=stage.querySelectorAll('.ridges'),notch=$('.story-notch'),copy=$('.hero-copy'),side=$('.hero-side'),header=$('.site-header'),timebar=$('.timeline');
  const nib=traveler.querySelector('canvas'),squash=traveler.querySelector('.nib-glyph');
  const moved=[moon,sun,glow,...ridges,notch,copy,side,header,timebar,squash];
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let finished=false,ended=false,rest=0,disposed=false,timer=null,timeline=null,leap=null,fade=null;
  const started=performance.now();
  function complete(){
    if(disposed||finished)return;finished=true;
    clearTimeout(timer);timeline?.kill();leap?.kill();stopListening();
    document.body.dataset.intro='done';document.body.dataset.introElapsedMs=String(Math.round(performance.now()-started));
    delete notch.dataset.nibOut;overlay.hidden=true;content.inert=false;
    // no fim normal tudo já está no lugar e isto não muda um pixel; pulada no meio, a cena termina de assentar depressa
    const settled=()=>{gsap.set(moved,{clearProps:'opacity,transform'});night.hidden=true;};
    if(ended||!timeline)settled();
    else fade=gsap.timeline({onComplete:settled})
      .to([night,glow],{opacity:0,duration:.35,ease:'power1.out'},0).to([copy,side,header,timebar],{opacity:1,y:0,duration:.35},0)
      .to([...ridges,glow],{y:0,duration:.5,ease:'power3.out'},0).to(sun,{y:rest,duration:.5,ease:'power3.out'},0)
      .to(notch,{y:0,scale:1,duration:.5,ease:'power3.out'},0).set(squash,{clearProps:'transform'},0);
    textMotion?.showHero();textMotion?.refresh();onDone();
  }

  function build(){
    const width=document.documentElement.clientWidth,height=innerHeight;
    const near=Math.min(2.2,(width-24)/notch.offsetWidth),end=home.getBoundingClientRect();
    const time={minutes:NIGHT};let shown='';
    const tick=()=>{const now=clockAt(time.minutes),clock=notch.querySelector('.nf-clock');if(clock&&now!==shown)clock.textContent=shown=now;};
    // o Nib sai de onde está desenhado no notch, no mesmo tamanho, e cai no lugar dele na página
    const jump=()=>{
      const box=notch.querySelector('.nf-nib').getBoundingClientRect();
      nib.dataset.nib='excited';notch.dataset.nibOut='';
      const from=box.width/80,to=end.width/80,peak=box.top+height*.03;
      leap=gsap.timeline()
        .set(traveler,{x:box.left,y:box.top,scale:from,opacity:1,rotation:0,transformOrigin:'0 0'})
        .to(traveler,{x:end.left,scale:to,duration:.62,ease:'sine.out'},0)
        .to(traveler,{y:peak,duration:.14,ease:'sine.out'},0).to(traveler,{y:end.top,duration:.48,ease:'power2.in'},.14)
        .fromTo(squash,{scaleX:.88,scaleY:1.14,transformOrigin:'50% 85%'},{scaleX:1.16,scaleY:.8,duration:.09,ease:'power2.out',immediateRender:false},.6)
        .to(squash,{scaleX:1,scaleY:1,duration:.45,ease:'elastic.out(1,.5)'},.69);
    };
    const tl=gsap.timeline({paused:true});
    // o GSAP guarda aqui o `translate` de -50% do CSS, então tudo é relativo ao lugar de repouso
    const drop=ridges[0].getBoundingClientRect().height/2;rest=Number(gsap.getProperty(sun,'y'));
    const moonY=Number(gsap.getProperty(moon,'y')),moonX=Number(gsap.getProperty(moon,'x'));
    gsap.set(ridges,{y:drop});gsap.set(sun,{y:rest+drop+height*.16});gsap.set(glow,{y:drop});
    gsap.set(copy,{opacity:1});

    /* 1 · de perto: o notch desce de noite, com o Nib dormindo */
    tl.fromTo(notch,{y:-120,scale:near,opacity:1},{y:0,duration:.55,ease:'back.out(1.25)'},.05);
    /* 2 · o relógio corre e o céu acompanha */
    tl.to(time,{minutes:DAWN,duration:1.4,ease:'power1.inOut',onUpdate:tick},.55);
    tl.to(moon,{x:moonX+width*.09,y:moonY+height*.62,duration:1.25,ease:'power1.in'},.4);
    tl.to(night,{opacity:0,duration:1.2,ease:'sine.inOut'},.7);
    tl.to(glow,{opacity:.85,duration:.8,ease:'sine.inOut'},.85).to(glow,{opacity:0,duration:.95,ease:'sine.inOut'},1.65);
    tl.to([...ridges,glow],{y:0,duration:2.1,ease:'power2.inOut'},.85);
    tl.to(sun,{y:rest,duration:1.5,ease:'power2.out'},1.5);
    /* 3 · toca o lembrete e o Nib pula para fora */
    tl.call(()=>paint(['reminder',{name:'Bom dia'}]),null,1.97);
    tl.call(jump,null,2.4);
    /* 4 · a câmera se afasta e a página está em volta */
    tl.to(notch,{scale:1,duration:.75,ease:'power3.inOut'},2.35);
    if(textMotion?.heroWords?.length)tl.add(NookMotion.text(gsap,textMotion.heroWords).paused(false),2.4);
    tl.fromTo(side,{opacity:0,y:14},{opacity:1,y:0,duration:.45,ease:'power3.out'},2.65);
    tl.fromTo([header,timebar],{opacity:0},{opacity:1,duration:.45,ease:'power1.out'},2.75);
    tl.to(skip,{opacity:0,duration:.2},2.4);
    tl.call(()=>{nib.dataset.nib='dance';delete notch.dataset.nibOut;paint('music');},null,3.2);
    tl.call(()=>{ended=true;complete();},null,3.6);
    return tl;
  }

  const key=event=>{if(event.key==='Escape'){event.preventDefault();complete();}};
  const preference=()=>{if(media.matches)complete();};
  // quem já quer rolar não espera: a página não fica presa, e a barra de rolagem não some nem volta
  const scrolled=()=>{if(scrollY>4)complete();};
  const listeners=[[skip,'click',complete],[window,'keydown',key],[window,'resize',complete],[window,'wheel',complete],[window,'touchmove',complete],[window,'scroll',scrolled],[media,'change',preference]];
  const stopListening=()=>listeners.forEach(([target,event,handler])=>target.removeEventListener(event,handler));
  const bypass=reduced()||navigator.connection?.saveData||(location.hash&&location.hash!=='#top')||scrollY>32;
  if(bypass)complete();
  else{
    listeners.forEach(([target,event,handler])=>target.addEventListener(event,handler,{passive:event==='wheel'||event==='touchmove'}));
    night.hidden=false;overlay.hidden=false;gsap.set([night,glow,skip],{clearProps:'opacity'});
    content.inert=true;gsap.set(traveler,{opacity:0});
    document.body.dataset.intro='preparing';paint(['asleep',{time:'22:10'}]);
    timer=setTimeout(complete,5200);
    document.fonts.ready.then(()=>{
      if(disposed||finished)return;
      timeline=build();document.body.dataset.intro='playing';timeline.play(0);
    });
  }
  return ()=>{
    disposed=true;clearTimeout(timer);timeline?.kill();leap?.kill();fade?.kill();stopListening();
    gsap.set(moved,{clearProps:'opacity,transform'});overlay.hidden=true;content.inert=false;
  };
}
