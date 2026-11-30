import {NookMotion} from './nook-motion';

// "O Nib nasce do notch": o notch desce, o Nib espia, pula, reage ao notch ganhando vida e voa para o topo da página.
// O roteiro é o da composição HyperFrames aprovada (nook/docs/nook-intro-preview); as medidas são em unidades de
// uma tela 1920 × 1080, reduzidas para a janela. O Nib é o .nib-traveler: o mesmo desenho e as mesmas passagens da página.
const SPEED = 1.1; // o roteiro tem 5,1 s; a abertura precisa caber em 5,2 s

export function runIntro({gsap,home,traveler,reduced,onDone,textMotion}) {
  const overlay=document.querySelector('.intro-overlay'),notch=document.querySelector('.intro-notch');
  const skip=overlay.querySelector('.skip-intro'),content=document.querySelector('.site-content');
  const nib=traveler.querySelector('canvas'),squash=traveler.querySelector('.nib-glyph');
  const media=matchMedia('(prefers-reduced-motion: reduce)'),previousOverflow=document.body.style.overflow;
  const elements={header:'.site-header',copy:'.hero-copy',stage:'.hero-nib-scene',home,traveler};
  let finished=false,disposed=false,timer=null,timeline=null;
  const started=performance.now();
  const context=gsap.context(()=>{});
  const release=()=>{content.inert=false;document.body.style.overflow=previousOverflow;};
  const mood=(name,from)=>{if(from)nib.dataset.nibFrom=from;else delete nib.dataset.nibFrom;nib.dataset.nib=name;};
  function tidy(){
    notch.hidden=true;overlay.hidden=true;mood('idle');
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
    const width=document.documentElement.clientWidth,height=innerHeight;
    const s=Math.min(width/1040,height/1080),top=Math.max(0,(height-1080*s)/2),middle=width/2;
    const target=(()=>{gsap.set('.hero-nib-scene',{y:0,scale:1});const nibBox=home.getBoundingClientRect(),notchBox=document.querySelector('.hero-notch').getBoundingClientRect();gsap.set('.hero-nib-scene',{y:18,scale:.98});return {nib:nibBox,notch:notchBox};})();
    // posição do Nib pelo centro e pelo tamanho
    const place=(x,y,size)=>({x:x-size/2,y:y-size/2,scale:size/80});
    const stage=overlay.querySelector('.intro-stage');
    stage.style.setProperty('--s',s);stage.style.setProperty('--top',top+'px');notch.style.setProperty('--s',s);
    const letters=stage.querySelectorAll('.intro-word span:not(.intro-slot)'),phrase=stage.querySelectorAll('.intro-line span');
    const tl=gsap.timeline({paused:true});
    const morph=(at,w,h,r=36,ease='back.out(1.35)',duration=.34)=>tl.to(notch,{width:w*s,height:h*s,borderBottomLeftRadius:r*s,borderBottomRightRadius:r*s,duration,ease},at);
    const face=(name,on,off)=>{
      const node=notch.querySelector('[data-face='+name+']');
      tl.fromTo(node,{opacity:0,y:-18*s,filter:'blur(10px)'},{opacity:1,y:0,filter:'blur(0px)',duration:.22,ease:'power3.out',immediateRender:true},on+.06);
      if(off)tl.to(node,{opacity:0,y:12*s,filter:'blur(8px)',duration:.14,ease:'power2.in'},off-.08);
    };

    gsap.set(notch,{x:0,y:0,xPercent:-50,left:middle,width:260*s,height:80*s,borderBottomLeftRadius:28*s,borderBottomRightRadius:28*s,opacity:1});
    gsap.set(traveler,{...place(middle,0,222*s),opacity:0,rotation:0,transformOrigin:'0 0'});
    gsap.set(squash,{transformOrigin:'50% 85%'});
    mood('lookAround');

    /* 1 · o notch desce do topo */
    tl.fromTo(notch,{y:-90*s},{y:0,duration:.45,ease:'back.out(1.7)'},.05);
    tl.fromTo(stage.querySelector('.intro-glow'),{opacity:0},{opacity:1,duration:1.2,ease:'power2.out'},.2);
    /* 2 · o Nib espia por baixo e olha em volta */
    tl.set(traveler,{opacity:1},.44);
    tl.fromTo(traveler,{y:-111*s},{y:11*s,duration:.42,ease:'back.out(1.8)',immediateRender:false},.44);
    tl.to(traveler,{y:-11*s,duration:.16,ease:'power2.inOut'},1);
    /* 3 · solta, cai e amassa no chão */
    tl.call(mood,['idle'],1.12);
    tl.to(traveler,{...place(middle,top+680*s,360*s),duration:.42,ease:'power3.in'},1.16);
    tl.fromTo(squash,{scaleX:.86,scaleY:1.18},{scaleX:1.22,scaleY:.74,duration:.09,ease:'power2.out',immediateRender:false},1.54);
    tl.to(squash,{scaleX:1,scaleY:1,duration:.4,ease:'elastic.out(1,.45)'},1.63);
    stage.querySelectorAll('.intro-ring').forEach((ring,i)=>tl.fromTo(ring,{scale:.2,opacity:.9},{scale:2.4+i*.8,opacity:0,duration:.7,ease:'expo.out',immediateRender:false},1.58+i*.1));
    morph(1.46,340,80);
    /* 4 · o notch ganha vida e o Nib reage: música, permissão, pronto */
    morph(1.72,800,80);face('music',1.72,2.36);tl.call(mood,['dance'],1.72);
    tl.fromTo(notch.querySelectorAll('.intro-bars b'),{scaleY:.25},{scaleY:1,duration:.16,ease:'sine.inOut',stagger:{each:.05,repeat:3,yoyo:true},immediateRender:false},1.8);
    morph(2.36,960,168,48);face('ask',2.36,2.96);tl.call(mood,['waiting'],2.36);
    // a comemoração parte do repouso: baixar a mão do pedido antes atrasaria a cena
    morph(2.96,720,80);face('done',2.96,3.68);tl.call(mood,['done','idle'],2.96);
    /* 5 · o nome e a frase */
    morph(3.62,380,80,32,'power3.inOut',.28);
    tl.fromTo(letters,{opacity:0,y:70*s,filter:'blur(14px)'},{opacity:1,y:0,filter:'blur(0px)',duration:.4,stagger:.06,ease:'expo.out',immediateRender:true},3.55);
    // o Nib sobe para a vaga do segundo "o": o corpo dele ocupa 20 das 27 partes da caixa
    const slot=stage.querySelector('.intro-slot').getBoundingClientRect(),big=slot.width*27/20;
    tl.call(mood,['idle','idle'],3.6);
    tl.to(traveler,{...place(slot.left+slot.width/2,slot.top+slot.height/2,big),duration:.46,ease:'back.out(1.4)'},3.62);
    tl.fromTo(phrase,{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)',duration:.18,stagger:.07,ease:'power2.out',immediateRender:true},3.8);
    /* 6 · entrega: o notch vira o do Mac do topo, o Nib voa para o lugar dele e a página monta */
    tl.to([...letters,...phrase],{opacity:0,y:-40*s,filter:'blur(12px)',duration:.2,stagger:.008,ease:'power2.in'},4.3);
    tl.call(mood,['idle'],4.4);
    tl.set(skip,{opacity:0},4.4);
    tl.to(overlay,{opacity:0,duration:.4,ease:'power2.out'},4.4);
    tl.to(elements.stage,{opacity:1,y:0,scale:1,duration:.5,ease:'power3.out'},4.4);
    tl.to(elements.copy,{opacity:1,y:0,duration:.5,ease:'power3.out'},4.48);
    tl.to(elements.header,{opacity:1,y:0,duration:.45,ease:'power2.out'},4.55);
    if(textMotion?.heroWords?.length)tl.add(NookMotion.text(gsap,textMotion.heroWords).paused(false),4.46);
    const visible=target.notch.top<height;
    tl.to(notch,visible
      ?{left:target.notch.left+target.notch.width/2,y:target.notch.top,width:target.notch.width,height:target.notch.height,borderBottomLeftRadius:20,borderBottomRightRadius:20,duration:.6,ease:'expo.inOut'}
      :{y:-200*s,duration:.4,ease:'power3.in'},4.4);
    const end=target.nib,from={x:slot.left+slot.width/2,y:slot.top+slot.height/2};
    tl.to(traveler,{motionPath:{path:[{x:from.x-180*s,y:from.y-180*s},{x:(from.x+end.left)/2,y:Math.min(from.y,end.top)-120*s},{x:end.left,y:end.top}],curviness:1.2},scale:end.width/80,duration:.66,ease:'power2.inOut'},4.4);
    tl.call(complete,null,5.1);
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
    gsap.set([overlay,skip],{clearProps:'opacity'});
    overlay.hidden=false;content.inert=true;document.body.style.overflow='hidden';
    document.body.dataset.intro='preparing';overlay.dataset.introState='preparing';
    context.add(()=>NookMotion.prepareAssembly(gsap,elements));
    timer=setTimeout(skipIntro,5200);
    document.fonts.ready.then(()=>{
      if(disposed||finished)return;
      context.add(()=>{timeline=build();});
      notch.hidden=false;document.body.dataset.intro='playing';overlay.dataset.introState='playing';
      timeline.timeScale(SPEED).play(0);
    });
  }
  return ()=>{
    disposed=true;clearTimeout(timer);timeline?.kill();context.revert();
    gsap.set(['.site-header','.hero-copy','.hero-nib-scene'],{clearProps:'opacity,transform,clipPath'});
    skip.removeEventListener('click',skipIntro);window.removeEventListener('keydown',key);window.removeEventListener('resize',resize);media.removeEventListener('change',preference);
    tidy();release();
  };
}
