import {gsap} from 'gsap';
import {MotionPathPlugin} from 'gsap/dist/MotionPathPlugin';
import {NookMotion} from './nook-motion';
import {moments,momentOf} from './moments';
import {runIntro} from './opening';
import {installNibActor} from './nib-actor';
import {installTextMotion} from './text-motion';
import {installInteractionMotion,bindDialogMotion} from './product-motion';

// O notch fechado de cada capítulo, no desenho novo: o que está acontecendo à esquerda, o número à direita.
const FACES={
 home:['7:40','24°','#c7b8ed',240],day:['Dia','2 abertas','#94d5b5',270],talk:['Nib','ouvindo','#c7b8ed',260],make:['Manhã','9:00','#c7b8ed',260],
 music:['Entre janelas','tocando','#c7b8ed',300],files:['Estante','3 itens','#c7b8ed',280],usage:['Claude','59% livre','#94d5b5',290],
 agents:['api · Claude','59% livre','#94d5b5',320],clipboard:['Copiado','git rebase','#c7b8ed',310],tools:['Foco','25:00','#94d5b5',260],
 system:['Memória','9,8 GB','#94d5b5',280],mole:['Limpeza','182 GB livres','#c7b8ed',320],approvals:['Claude pede','api','#e6c18b',340],
};

// No topo da página o notch passa por estas situações sozinho, e o Nib reage a cada uma.
const SCENES=[
 {left:'Entre janelas',right:'tocando',tone:'#c7b8ed',width:300,mood:'dance',say:'essa é boa',screen:'music'},
 {left:'Tocando agora',right:'',tone:'#c7b8ed',width:330,more:'track',mood:'dance',say:'opa, trocou!',screen:'music'},
 {left:'api · Claude',right:'59% livre',tone:'#94d5b5',width:330,mood:'working',say:'tô acompanhando',screen:'agents'},
 {left:'Claude pede',right:'api',tone:'#e6c18b',width:380,more:'ask',mood:'waiting',say:'precisa de você!',screen:'approvals'},
 {left:'Codex',right:'7% livre',tone:'#ec9caa',width:300,mood:'worried',say:'tá acabando…',screen:'usage',scenario:'warning'},
 {left:'api pronto',right:'2 min',tone:'#94d5b5',width:280,mood:'done',say:'prontinho!',screen:'agents',scenario:'done'},
];

export function mountStory(){
 const cleanup=[];
 const listen=(target,event,handler,options)=>{target.addEventListener(event,handler,options);cleanup.push(()=>target.removeEventListener(event,handler,options));};
 const frame=document.querySelector('.demo-frame'),stage=document.querySelector('.day-stage'),notch=document.querySelector('.story-notch');
 const face=notch.querySelector('.story-face'),clock=document.querySelector('.day-clock'),hero=document.querySelector('.hero');
 const home=document.querySelector('.nib-home'),traveler=document.querySelector('.nib-traveler');
 const chapters=[...document.querySelectorAll('[data-chapter]')];
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const forcedReduced=new URLSearchParams(location.search).has('reduce-motion');
 const reduced=()=>forcedReduced||media.matches;
 document.documentElement.toggleAttribute('data-reduce-motion',forcedReduced);
 gsap.registerPlugin(MotionPathPlugin);
 const send=(command,screen)=>frame.contentWindow?.postMessage({type:'nook-demo-command',command,screen},location.origin);
 const scenarios=new Map();
 let active,shown='music',moodMotion=null,disposed=false,raf=0,openTimer=0,sceneTimer=0,sceneIndex=0;

 function paint({left,right,tone,width,more=''}){
  notch.querySelector('.story-left span').textContent=left;
  notch.querySelector('.story-right').textContent=right;
  notch.style.setProperty('--tone',tone);
  notch.style.setProperty('--closed',width+'px');
  notch.dataset.more=more;
  face.setAttribute('aria-label',`${left} ${right}. Abrir o notch`);
 }
 function paintFace(id,scenario){
  let [left,right,tone,width]=FACES[id];
  if(id==='music'&&scenario==='paused')right='pausada';
  if(id==='music'&&scenario==='empty')[left,right]=['Nada tocando',''];
  if(id==='usage'&&scenario==='warning')[right,tone]=['7% livre','#ec9caa'];
  if(id==='day'&&scenario==='timers')[left,right,tone]=['Macarrão','3:12','#e6c18b'];
  if(id==='make'&&scenario==='record')[left,right,tone]=['Gravando','0:07','#ec9caa'];
  if(id==='agents'&&scenario==='waiting')[right,tone]=['te espera','#e6c18b'];
  paint({left,right,tone,width});
 }
 function setOpen(open){
  clearTimeout(openTimer);
  if(open&&notch.dataset.open==='true')return;
  notch.dataset.open=String(open);
  frame.inert=!open;face.inert=open;face.setAttribute('aria-expanded',String(open));
  if(open)send('enter');
 }
 function screen(id){
  shown=id;
  const scenario=scenarios.get(id)??(id==='files'?'capture':null);
  paintFace(id,scenario);send('screen',id);
  if(scenario)send('scenario',scenario);
 }
 function playScene(){
  const scene=SCENES[sceneIndex];
  paint(scene);home.dataset.mood=scene.mood;actor.say(scene.say);
 }
 // As situações só se revezam no topo da página, com o notch fechado e depois da abertura.
 function rotate(){
  clearInterval(sceneTimer);
  if(active!==null||reduced()||document.body.dataset.intro!=='done')return;
  sceneTimer=setInterval(()=>{if(document.hidden||notch.dataset.open==='true')return;sceneIndex=(sceneIndex+1)%SCENES.length;playScene();},3400);
 }
 const panels=[...document.querySelectorAll('[data-moment-panel]')];
 function activate(id){
  if(active===id)return;
  active=id;
  const moment=id&&moments.find(item=>item.id===momentOf[id]);
  stage.dataset.moment=moment?moment.id:'hero';
  clock.textContent=moment?moment.time:'6:50';
  hero.dataset.active=String(!id);
  panels.forEach(panel=>{panel.dataset.active=String(panel.dataset.momentPanel===moment?.id);});
  document.querySelectorAll('[data-feature]').forEach(item=>{item.dataset.active=String(item.dataset.feature===id);});
  document.querySelectorAll('[data-chapter-link]').forEach(link=>link.dataset.chapterLink===id?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
  document.querySelectorAll('[data-moment-link]').forEach(link=>link.dataset.momentLink===moment?.id?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
  rotate();
 }
 // Dentro do mesmo momento o painel aberto só troca de aba; de um momento para o outro o notch fecha e reabre.
 function show(id){
  if(id===shown)return;
  clearTimeout(openTimer);
  if(notch.dataset.open!=='true'||momentOf[id]!==momentOf[shown])setOpen(false);
  screen(id);
  openTimer=setTimeout(()=>setOpen(true),reduced()?0:520);
 }
 function readScroll(){
  raf=0;
  let found=null;
  for(const chapter of chapters)if(chapter.getBoundingClientRect().top<innerHeight*.4)found=chapter.dataset.chapter;
  const was=active;
  activate(found);
  if(found)show(found);
  else if(was){setOpen(false);shown=null;playScene();}
 }
 const schedule=()=>{if(!raf&&!disposed)raf=requestAnimationFrame(readScroll);};
 listen(window,'scroll',schedule,{passive:true});
 listen(window,'resize',schedule,{passive:true});

 const textMotion=installTextMotion({gsap,reduced});
 const actor=installNibActor({
  reduced,
  onScene:id=>{if(FACES[id])show(id);},
  onLand:id=>{
   if(id==='nib')playMood(document.querySelector('[data-mood][aria-pressed=true]'));
  },
 });

 listen(face,'click',()=>{
  if(!active){const scene=SCENES[sceneIndex];send('screen',scene.screen);if(scene.scenario)send('scenario',scene.scenario);}
  setOpen(true);
 });
 listen(notch.querySelector('.story-close'),'click',()=>setOpen(false));
 listen(window,'keydown',event=>{if(event.key==='Escape'&&notch.dataset.open==='true'&&!document.querySelector('dialog[open]'))setOpen(false);});
 listen(frame,'load',()=>{if(active)screen(active);});
 listen(home,'click',()=>document.querySelector('#chapter-home').scrollIntoView({behavior:reduced()?'instant':'smooth'}));
 document.querySelectorAll('.scenario-buttons').forEach(group=>listen(group,'click',event=>{
  const button=event.target.closest('[data-scenario]');if(!button)return;
  const id=button.dataset.for,value=button.dataset.scenario;
  scenarios.set(id,value);
  group.querySelectorAll('[data-scenario]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  if(id!==shown)screen(id);else{send('scenario',value);paintFace(id,value);}
  setOpen(true);
 }));
 listen(window,'message',event=>{
  if(event.origin!==location.origin||event.source!==frame.contentWindow||event.data?.type!=='nook-demo-state')return;
  // quem troca de aba dentro do painel vê o notch fechado acompanhar
  if(active&&FACES[event.data.screen])paintFace(event.data.screen,event.data.scenario);
 });

 const download=document.querySelector('#download-dialog');
 const stopInteractions=installInteractionMotion({gsap,doc:document,reduced});
 const stopDownloadMotion=bindDialogMotion({gsap,dialog:download,reduced});
 document.querySelectorAll('[data-download]').forEach(button=>listen(button,'click',()=>download.showModal()));
 listen(document.querySelector('.close-dialog'),'click',()=>download.close());
 listen(download,'click',event=>{if(event.target!==download)return;const box=download.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)download.close();});

 const messages={idle:'Pode deixar comigo.',working:'Tô cuidando disso.',waiting:'Preciso de você aqui.',done:'Prontinho!',sleeping:'Um respiro também faz bem.'};
 function playMood(button){
  const mood=button.dataset.mood,character=document.querySelector('.big-nib');character.dataset.mood=mood;
  document.querySelector('.nib-bubble').textContent=messages[mood];document.querySelectorAll('.mood-buttons [data-mood]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  moodMotion?.kill();moodMotion=NookMotion.companion(gsap,{character,shadow:document.querySelector('.nib-shadow'),particles:[...document.querySelectorAll('.companion-effects i')]},mood);if(reduced())moodMotion.progress(1);else moodMotion.play(0);
 }
 document.querySelectorAll('.mood-buttons [data-mood]').forEach(button=>listen(button,'click',()=>playMood(button)));
 const hoverMotions=[];
 document.querySelectorAll('.button').forEach(button=>{
  const motion=NookMotion.hover(gsap,button);hoverMotions.push(motion);
  const enter=()=>{if(!reduced())motion.play();};const leave=()=>reduced()?motion.progress(0).pause():motion.reverse();
  listen(button,'pointerenter',enter);listen(button,'pointerleave',leave);listen(button,'focus',enter);listen(button,'blur',leave);
 });

 setOpen(false);paint(SCENES[0]);activate(null);
 document.fonts.ready.then(()=>{if(!disposed)schedule();});
 const stopIntro=runIntro({gsap,home,traveler,reduced,textMotion,onDone:()=>{textMotion.refresh();home.dataset.mood=SCENES[0].mood;rotate();schedule();}});
 return ()=>{
  disposed=true;clearTimeout(openTimer);clearInterval(sceneTimer);stopIntro();actor.stop();textMotion.dispose();stopInteractions();stopDownloadMotion();cleanup.forEach(fn=>fn());
  if(raf)cancelAnimationFrame(raf);moodMotion?.kill();hoverMotions.forEach(motion=>motion.revert());
 };
}
