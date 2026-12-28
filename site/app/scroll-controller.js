import {gsap} from 'gsap';
import {MotionPathPlugin} from 'gsap/dist/MotionPathPlugin';
import {NookMotion} from './nook-motion';
import {runIntro} from './opening';
import {installNibActor} from './nib-actor';
import {installTextMotion} from './text-motion';
import {installInteractionMotion,bindDialogMotion} from './product-motion';

// O notch fechado de cada capítulo, no desenho novo: o que está acontecendo à esquerda, o número à direita.
const FACES={
 home:['14:32','24°','#c7b8ed',240],day:['Dia','2 abertas','#94d5b5',270],talk:['Nib','ouvindo','#c7b8ed',260],make:['Manhã','9:00','#c7b8ed',260],
 music:['Entre janelas','tocando','#c7b8ed',300],files:['Estante','3 itens','#c7b8ed',280],usage:['Claude','59% livre','#94d5b5',290],
 agents:['api · Claude','59% livre','#94d5b5',320],clipboard:['Copiado','git rebase','#c7b8ed',310],tools:['Foco','25:00','#94d5b5',260],
 system:['Memória','9,8 GB','#94d5b5',280],mole:['Limpeza','182 GB livres','#c7b8ed',320],approvals:['Claude pede','api','#e6c18b',340],
};

export function mountStory(){
 const cleanup=[];
 const listen=(target,event,handler,options)=>{target.addEventListener(event,handler,options);cleanup.push(()=>target.removeEventListener(event,handler,options));};
 const features=JSON.parse(document.querySelector('#feature-data').textContent);
 const byId=new Map(features.map((feature,index)=>[feature.id,{...feature,index}]));
 const frame=document.querySelector('.demo-frame'),stage=document.querySelector('.story-notch');
 const face=stage.querySelector('.story-face');
 const home=document.querySelector('.nib-home'),traveler=document.querySelector('.nib-traveler');
 const chapterNav=document.querySelector('.chapter-nav'),nextButton=document.querySelector('.mobile-chapter-next');
 chapterNav.inert=true;cleanup.push(()=>{chapterNav.inert=false;});
 const links=[...document.querySelectorAll('[data-chapter-link]')],chapters=[...document.querySelectorAll('[data-chapter]')];
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const forcedReduced=new URLSearchParams(location.search).has('reduce-motion');
 const reduced=()=>forcedReduced||media.matches;
 document.documentElement.toggleAttribute('data-reduce-motion',forcedReduced);
 gsap.registerPlugin(MotionPathPlugin);
 const send=(command,screen)=>frame.contentWindow?.postMessage({type:'nook-demo-command',command,screen},location.origin);
 const scenarios=new Map();
 let active=null,shown='music',navMotion=null,moodMotion=null,disposed=false,raf=0,openTimer=0;

 function paintFace(id,scenario){
  let [left,right,tone,width]=FACES[id];
  if(id==='music'&&scenario==='paused')right='pausada';
  if(id==='music'&&scenario==='empty')[left,right]=['Nada tocando',''];
  if(id==='usage'&&scenario==='warning')[right,tone]=['7% livre','#ec9caa'];
  if(id==='day'&&scenario==='timers')[left,right,tone]=['Macarrão','3:12','#e6c18b'];
  if(id==='make'&&scenario==='record')[left,right,tone]=['Gravando','0:07','#ec9caa'];
  if(id==='agents'&&scenario==='waiting')[right,tone]=['te espera','#e6c18b'];
  stage.querySelector('.story-left span').textContent=left;
  stage.querySelector('.story-right').textContent=right;
  stage.style.setProperty('--tone',tone);
  stage.style.setProperty('--closed',width+'px');
  face.setAttribute('aria-label',`${left} ${right}. Abrir o notch`);
 }
 function setOpen(open){
  clearTimeout(openTimer);
  stage.dataset.open=String(open);
  frame.inert=!open;face.inert=open;face.setAttribute('aria-expanded',String(open));
  if(open)send('enter');
 }
 function screen(id){
  shown=id;
  const scenario=scenarios.get(id)??(id==='files'?'capture':null);
  paintFace(id,scenario);send('screen',id);
  if(scenario)send('scenario',scenario);
 }
 function showNext(id){
  const {index,label}=byId.get(id),next=features[index+1];
  nextButton.querySelector('.mobile-chapter-label').textContent=label;
  nextButton.querySelector('.mobile-chapter-count').textContent=`${index+1} / ${features.length}`;
  nextButton.href=next?'#chapter-'+next.id:'#agente';
  nextButton.setAttribute('aria-label',`${label}, ${index+1} de ${features.length}. ${next?'Ir para '+next.label:'Ir para Agentes de IA'}`);
 }
 function activate(id){
  if(active===id)return;
  const had=Boolean(active);active=id;document.body.dataset.activeChapter=id||'';
  document.body.classList.toggle('in-chapters',Boolean(id));
  if(had!==Boolean(id)){navMotion?.kill();navMotion=NookMotion.fade(gsap,chapterNav,had?1:0,id?1:0);if(reduced())navMotion.progress(1);else navMotion.play(0);}
  chapterNav.inert=!id;
  links.forEach(link=>{if(link.dataset.chapterLink===id)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
  chapters.forEach(chapter=>chapter.dataset.active=String(chapter.dataset.chapter===id));
  if(id)showNext(id);
 }
 // O capítulo na tela manda no notch; o Nib confirma a chegada e ele abre.
 function readScroll(){
  raf=0;
  let found=null;
  for(const chapter of chapters){const box=chapter.getBoundingClientRect();if(box.top<innerHeight*.5&&box.bottom>innerHeight*.5)found=chapter.dataset.chapter;}
  activate(found);
  if(found&&found!==shown){setOpen(false);screen(found);}
 }
 const schedule=()=>{if(!raf&&!disposed)raf=requestAnimationFrame(readScroll);};
 listen(window,'scroll',schedule,{passive:true});
 listen(window,'resize',schedule,{passive:true});

 const textMotion=installTextMotion({gsap,reduced});
 const stopActor=installNibActor({
  reduced,
  onScene:id=>{if(byId.has(id)){if(id!==shown)screen(id);setOpen(false);}},
  onLand:id=>{
   if(byId.has(id))openTimer=setTimeout(()=>setOpen(true),reduced()?0:260);
   if(id==='nib')playMood(document.querySelector('[data-mood][aria-pressed=true]'));
  },
 });

 listen(face,'click',()=>setOpen(true));
 listen(stage.querySelector('.story-close'),'click',()=>setOpen(false));
 listen(window,'keydown',event=>{if(event.key==='Escape'&&stage.dataset.open==='true'&&!document.querySelector('dialog[open]'))setOpen(false);});
 listen(frame,'load',()=>screen(shown));
 listen(home,'click',()=>document.querySelector('#chapter-music').scrollIntoView({behavior:reduced()?'instant':'smooth'}));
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
  if(byId.has(event.data.screen))paintFace(event.data.screen,event.data.scenario);
 });

 const download=document.querySelector('#download-dialog');
 const stopInteractions=installInteractionMotion({gsap,doc:document,reduced});
 const stopDownloadMotion=bindDialogMotion({gsap,dialog:download,reduced});
 document.querySelectorAll('[data-download]').forEach(button=>listen(button,'click',()=>download.showModal()));
 listen(document.querySelector('.close-dialog'),'click',()=>download.close());
 listen(download,'click',event=>{if(event.target!==download)return;const box=download.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)download.close();});

 const messages={idle:'Pode deixar comigo.',working:'Tô cuidando disso.',waiting:'Preciso de você aqui.',done:'Prontinho!',sleeping:'Um respiro também faz bem.'};
 const moodTasks={idle:['Tudo tranquilo','Um respiro entre uma tarefa e outra.'],working:['Trabalhando','Ajustando a interface do seu projeto.'],waiting:['Precisa de você','Uma permissão esperando sua resposta.'],done:['Tudo pronto','A tarefa terminou. Pode conferir.'],sleeping:['Descansando','Tudo em dia. Hora de um respiro.']};
 function playMood(button){
  const mood=button.dataset.mood,character=document.querySelector('.big-nib');character.dataset.mood=mood;
  document.querySelector('.nib-bubble').textContent=messages[mood];document.querySelectorAll('.mood-buttons [data-mood]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  moodMotion?.kill();moodMotion=NookMotion.companion(gsap,{character,shadow:document.querySelector('.nib-shadow'),particles:[...document.querySelectorAll('.companion-effects i')],bar:document.querySelector('.task-progress i')},mood);if(reduced())moodMotion.progress(1);else moodMotion.play(0);
 }
 document.querySelectorAll('.mood-buttons [data-mood]').forEach(button=>listen(button,'click',()=>{playMood(button);const mood=button.dataset.mood;document.querySelector('.nib-room').dataset.mood=mood;document.querySelector('.task-status').textContent=moodTasks[mood][0];document.querySelector('.task-line').textContent=moodTasks[mood][1];}));
 const hoverMotions=[];
 document.querySelectorAll('.button').forEach(button=>{
  const motion=NookMotion.hover(gsap,button);hoverMotions.push(motion);
  const enter=()=>{if(!reduced())motion.play();};const leave=()=>reduced()?motion.progress(0).pause():motion.reverse();
  listen(button,'pointerenter',enter);listen(button,'pointerleave',leave);listen(button,'focus',enter);listen(button,'blur',leave);
 });

 setOpen(false);paintFace('music',null);
 document.fonts.ready.then(()=>{if(!disposed)schedule();});
 const stopIntro=runIntro({gsap,home,traveler,reduced,textMotion,onDone:()=>{textMotion.refresh();schedule();}});
 return ()=>{
  disposed=true;clearTimeout(openTimer);stopIntro();stopActor();textMotion.dispose();stopInteractions();stopDownloadMotion();cleanup.forEach(fn=>fn());
  if(raf)cancelAnimationFrame(raf);navMotion?.kill();moodMotion?.kill();hoverMotions.forEach(motion=>motion.revert());
  gsap.set('.chapter-nav',{clearProps:'opacity'});document.body.classList.remove('in-chapters');
 };
}
