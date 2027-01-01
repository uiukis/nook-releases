/* ---------- o painel: barra, troca de telas e a conversa com a página ---------- */
const $=id=>document.getElementById(id);
const panel=$('panel'),bar=$('bar'),body=$('body');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TABS={home:['house','Início'],music:['note','Música'],sessions:['stack','Agentes'],usage:['bars','Cotas'],shelf:['tray','Estante'],day:['checklist','Dia'],clipboard:['clipboard','Histórico'],tools:['timer','Ferramentas'],system:['cpu','Sistema'],mole:['sparkles','Limpeza'],notices:['bell','Avisos'],routines:['bolt','Rotinas'],map:['graph','Mapa'],record:['record','Gravar'],voice:['wave','Nib'],weather:['cloudsun','Clima'],news:['newspaper','Notícias'],assistant:['bubbles','IA'],whatsapp:['message','WhatsApp'],approvals:['hand','Permissão'],more:['more','Mais']};
const MAIN=['home','music','sessions','usage','shelf'];
/* recurso da página + situação = a tela do app onde aquilo acontece */
const SCREENS={home:'home',day:'day',make:'routines',agents:'sessions',approvals:'approvals',usage:'usage',files:'shelf',clipboard:'clipboard',talk:'assistant',music:'music',tools:'tools',system:'system',mole:'mole'};
const PLACES={'day/reminders':'tools','day/timers':'tools','make/map':'map','make/record':'record','talk/voice':'voice','talk/whats':'whatsapp'};
const FEATURE={home:'home',day:'day',routines:'make',map:'make',record:'make',sessions:'agents',approvals:'approvals',usage:'usage',shelf:'files',clipboard:'clipboard',assistant:'talk',voice:'talk',whatsapp:'talk',music:'music',tools:'tools',system:'system',mole:'mole'};
const fresh=JSON.stringify(D);
let tab='music',scenario='default',feature='music';

function apply(screen,value){
  Object.assign(D,JSON.parse(fresh));
  feature=SCREENS[screen]?screen:'music';scenario=value||'default';
  tab=PLACES[feature+'/'+scenario]||SCREENS[feature];V.variant=scenario;
  const v=scenario;
  if(feature==='day'){if(v==='timers')D.side='timers';if(v==='reminders')D.agenda='reminders'}
  if(feature==='music'){if(v==='paused')D.playing=false;if(v==='lyrics')D.lyrics=true}
  if(feature==='files'&&v==='capture')D.files=[['Nova captura.png','PNG','sai em 24 h'],...D.files.slice(0,2)];
  if(feature==='usage'){if(v==='error')D.quota='cursor';if(v==='warning')D.quota='codex'}
  if(feature==='agents'){D.sess={waiting:1,done:2}[v]||0}
  if(feature==='clipboard'){if(v==='image')D.clip=4;if(v==='empty')D.clips=[];if(v==='disabled')D.clipsOn=false}
  if(feature==='system'&&v==='controls')D.sysPage='controls';
  if(feature==='mole')D.mole=v==='disk'?'disk':'review';
  if(feature==='talk'){if(v==='text'){D.picked2=true;D.turns=[]}if(v!=='whats')D.whats=false}
}
/* a busca da página ("Tudo o que cabe num notch") abre uma tela num estado exato e aponta onde está a função */
const THEMES={obsidiana:['#c7b8ed','#14151b','#08090c','#847391',7],oceano:['#9ecbf0','#0e1a26','#060b11','#3f7fb5',20],floresta:['#a9dcb8','#101d17','#060b09','#4b9a72',20],brasa:['#f0b59a','#201511','#0d0806','#b5633f',20],rosa:['#f0b3cf','#1f131a','#0c070a','#b0527f',20],grafite:['#d6d9e0','#18191b','#0a0a0b','#8a8d94',20]};
let marked=null;
function show(spec){
  Object.assign(D,JSON.parse(fresh),spec.state);
  tab=TABS[spec.tab]?spec.tab:'home';feature=FEATURE[tab]||feature;scenario=V.variant=spec.variant||'default';
  const [accent,top,bottom,glow,strength]=THEMES[spec.theme]||THEMES.obsidiana,css=panel.style;
  css.setProperty('--frost',accent);css.setProperty('--top',top);css.setProperty('--bottom',bottom);css.setProperty('--glow',`color-mix(in srgb,${glow} ${strength}%,transparent)`);
  panel.classList.toggle('picture',Boolean(spec.picture));
  marked=spec.mark||null;
  draw(true);
  clearTimeout(markTimer);$('mark').hidden=true;if(marked)markTimer=setTimeout(point,reduce?0:420);
}
let markTimer;
function point(){
  const found=marked?[...body.querySelectorAll(marked)].map(n=>n.getBoundingClientRect()).filter(r=>r.width):[],ring=$('mark');
  ring.hidden=!found.length;if(!found.length)return;
  const x=Math.min(...found.map(r=>r.left)),y=Math.min(...found.map(r=>r.top)),w=Math.max(...found.map(r=>r.right))-x,h=Math.max(...found.map(r=>r.bottom))-y,k=innerWidth/660;
  ring.style.cssText=`left:${x-4*k}px;top:${y-4*k}px;width:${w+8*k}px;height:${h+8*k}px;border-radius:${Math.min(14*k,(h+8*k)/2)}px`;
}
/* o cartão de permissão cresce com o pedido */
const tall=()=>HEIGHTS[tab]+(tab==='approvals'&&!D.answered&&['edit','question'].includes(V.variant)?44:0);
const total=()=>38+8+tall()+16;
function post(){if(parent!==window)parent.postMessage({type:'nook-demo-state',screen:tab===(PLACES[feature+'/'+scenario]||SCREENS[feature])?feature:FEATURE[tab]||null,tab,scenario,height:total(),nib:nibMood()},location.origin)}
/* a ordem do app: permissão, agentes, música, cota (NibCompanion.choose) */
const nibMood=()=>tab==='approvals'&&V.variant!=='empty'&&!D.answered?'waiting':tab==='shelf'&&V.variant==='drop'?'excited':tab==='sessions'&&V.variant!=='empty'?({1:'waiting',2:'done'}[D.sess]||'working'):tab==='usage'&&V.variant==='warning'?'worried':tab==='voice'?(D.voice==='listening'?'curious':'done'):D.playing&&V.variant!=='empty'&&['music','home'].includes(tab)?'dance':'idle';

function drawBar(){
  const pending=tab==='approvals',last=MAIN.includes(tab)||pending?'more':tab;
  const list=[...(pending?['approvals']:[]),...MAIN,last],ind=bar.querySelector('.ind'),was=ind&&[ind.offsetLeft,ind.offsetWidth];
  bar.innerHTML=`<div class="tabs" role="tablist"><i class="ind"></i>${list.map(t=>`<button class="press ${t===tab?'on':''} ${t==='approvals'?'ask':''}" data-tab="${t===tab&&!MAIN.includes(t)&&t!=='approvals'?'more':t}" role="tab" aria-selected="${t===tab}" aria-label="${TABS[t][1]}">${I(TABS[t][0],12.5,2)}${t===tab?`<span>${TABS[t][1]}</span>`:''}${t==='sessions'&&t!==tab?'<i class="dot"></i>':''}</button>`).join('')}</div><span class="g"></span>${nib(nibMood())}${ib('blur',D.blur?'eyeslash':'eye',D.blur?'Mostrar o painel':'Borrar o painel',{on:D.blur})}${ib('demo','gear','Ajustes',{g:13})}`;
  const on=bar.querySelector('.tabs .on'),next=bar.querySelector('.ind');
  if(on){next.style.left=on.offsetLeft+'px';next.style.width=on.offsetWidth+'px';
    if(was&&!reduce&&(was[0]!==on.offsetLeft||was[1]!==on.offsetWidth))next.animate([{left:was[0]+'px',width:was[1]+'px'},{left:on.offsetLeft+'px',width:on.offsetWidth+'px'}],{duration:380,easing:'cubic-bezier(.3,1.15,.4,1)'})}
}
function rise(){body.firstElementChild?.animate([{opacity:0,translate:'0 7px',filter:'blur(5px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{duration:260,delay:50,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}
let holdTimer;
function draw(changed){
  const keep=['cliplist','proclist'].map(id=>[id,$(id)?.scrollTop||0]),typing=document.activeElement?.id;
  body.innerHTML=`<div class="view" style="height:${tall()}px">${VIEWS[tab]()}</div><button class="unblur" data-act="blur">${I('eyeslash',11.5)}Painel borrado · clique para mostrar</button>`;
  panel.classList.toggle('blurred',D.blur);panel.style.height=total()+'px';
  if(!changed){for(const [id,top] of keep)if($(id))$(id).scrollTop=top;if(typing&&$(typing)){const i=$(typing);i.focus();i.setSelectionRange?.(i.value.length,i.value.length)}}
  drawBar();
  const talk=$('talk');if(talk)talk.scrollTop=1e6;
  if(changed&&!reduce)rise();
  post();
}
function open(next,side){
  if(next===tab)return;
  tab=next;scenario='default';V.variant='default';feature=FEATURE[next]||feature;
  if(next==='mole')D.mole='home';
  if(side==='timers')D.side='timers';if(side==='agenda'||side==='reminders')D.agenda=side;
  draw(true);
}
let toastTimer;
function toast(text){const t=$('toast');t.textContent=text;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true},2000)}

let armTimer,cleanTimer;
const drop=(list,id)=>{list.splice(+id,1)};
const seconds=text=>{const m=text.match(/^(.*?)\s*(\d+)\s*(min|h|s)\b/i);return m&&[m[1].trim()||'Timer',+m[2]*({min:60,h:3600,s:1}[m[3].toLowerCase()])]};
const ACTS={
  blur(){D.blur=!D.blur},play(){D.playing=!D.playing},prev(){D.track=1-D.track;D.pos=0},next(){D.track=1-D.track;D.pos=0},
  shuffle(){D.shuffle=!D.shuffle},repeat(){D.repeat=!D.repeat},lyrics(){D.lyrics=!D.lyrics},
  clearNotices(){D.notices=[]},dropNotice(i){drop(D.notices,i)},
  task(i){D.tasks[i][1]=!D.tasks[i][1]},dropTask(i){drop(D.tasks,i)},habit(i){const h=D.habits[i];h[1]=h[1]>=h[2]?0:h[1]+1},dropHabit(i){drop(D.habits,i)},
  side(id){D.side=id},agenda(id){D.agenda=id},minutes(id){D.focus=D.total=id*60;D.running=false},focus(){D.running=!D.running},resetFocus(){D.focus=D.total;D.running=false},
  timer(i){D.timers[i][3]=!D.timers[i][3]},dropTimer(i){drop(D.timers,i)},dropReminder(i){drop(D.reminders,i)},
  routine(i){D.routine=+i},run(i){D.routine=+i;toast('Rodaria: '+D.routines[i][2].join(', '))},dropStep(i){drop(D.routines[D.routine][2],i)},
  idea(id){if(D.picked===id&&id!=='0'){const n=mapNode(id);if(n.kids?.length)n.folded=!n.folded}D.picked=id},
  dropIdea(){const at=D.picked.split('.'),i=at.pop();mapNode(at.join('.')).kids.splice(+i,1);D.picked=at.join('.')},
  rec(){D.rec=!D.rec;if(!D.rec)D.recLast=true;D.recTime=0},recOption(id){D[id]=!D[id]},
  agentsPage(id){D.agentsPage=id},sess(i){D.sess=+i},past(i){D.past=+i},raw(){D.raw=!D.raw},
  choice(i){D.choice=+i},allow(){if(V.variant==='question'&&D.choice==null)return;D.answered=V.variant==='question'?'Resposta enviada. O Claude continua o trabalho.':'Você permitiu uma vez. O Claude continua o trabalho.'},deny(){D.answered='Você negou. O Claude foi avisado.'},
  quota(id){D.quota=id},used(id){D.used=id==='true'},readQuota(){D.checking=true;setTimeout(()=>{D.checking=false;if(tab==='usage')draw()},900)},fixQuota(){V.variant='default'},
  dropFile(i){drop(D.files,i)},clearFiles(){D.files=[]},
  clipsOn(){D.clipsOn=true},picking(){D.picking=!D.picking;D.picks=[]},clearClips(){D.clips=D.clips.filter(c=>c[4])},
  clip(i){i=+i;if(D.picking)D.picks=D.picks.includes(i)?D.picks.filter(x=>x!==i):[...D.picks,i];else D.clip=i},
  paste(){D.pasted=D.clip;setTimeout(()=>{D.pasted=null;if(tab==='clipboard')draw()},1100)},pasteAll(){if(D.picks.length){toast(D.picks.length+' itens colados');D.picks=[];D.picking=false}},
  pin(){const c=D.clips[D.clip];if(c)c[4]=!c[4]},dropClip(){drop(D.clips,D.clip);D.clip=0},
  model(id){D.model=id;D.company=D.looking},choosing(){D.choosing=!D.choosing;D.looking=D.company},company(id){D.looking=id},restart(){D.turns=[];D.picked2=false},unpick(){D.picked2=false},
  ask(id){D.turns.push(['me',id],['nib',{Traduzir:'O prazo passou para a próxima sexta, então temos alguns dias a mais.',Explicar:'Está avisando que a entrega foi adiada para sexta que vem. Sobraram alguns dias.',Resumir:'Prazo adiado para a próxima sexta.',Corrigir:'The deadline was moved to next Friday, so we have a few extra days. (já estava certo)'}[id]]);D.picked2=false},
  send(){const t=$('ask').value.trim();if(t)D.turns.push(['me',esc(t)],['nib','Aqui é só uma demonstração. No seu computador eu respondo de verdade.'])},
  voice(){D.voice=D.voice==='listening'?'answered':'listening'},voiceOption(id){D[id]=!D[id]},unwhats(){D.whats=false},
  sysPage(id){D.sysPage=id},byCPU(id){D.byCPU=id==='true'},mute(){D.mute=!D.mute},low(){D.low=!D.low},game(){D.game=!D.game},power(id){D.power=id},later(id){D.later=id||null},
  pauseProc(i){D.paused[i]=!D.paused[i]},
  quit(i){i=+i;clearTimeout(armTimer);if(D.armed===i){D.armed=null;drop(D.procs,i)}else{D.armed=i;armTimer=setTimeout(()=>{D.armed=null;if(tab==='system')draw()},3000)}},
  mole(id){D.mole=id},trash(i){D.trash[i]=!D.trash[i]},
  clean(){D.mole='working';clearTimeout(cleanTimer);cleanTimer=setTimeout(()=>{if(D.mole!=='working')return;D.mole='done';D.cleaned=true;if(tab==='mole')draw()},1900)},
};
const ENTER={
  newTask:t=>D.tasks.unshift([t,false]),newHabit:t=>{const m=t.match(/^(.*?)\s*(\d+)\s*x$/i);D.habits.push(m?[m[1],0,+m[2],0]:[t,0,1,0])},
  newTimer:t=>{const r=seconds(t);if(!r)return toast('Escreva o tempo: macarrão 8 min');D.timers.unshift([r[0],r[1],r[1],true])},
  newReminder:t=>D.reminders.unshift([t.replace(/\s+(em|às|as|amanhã|hoje)\s.*$/i,''),(t.match(/\s((?:em|às|as|amanhã|hoje)\s.*)$/i)||[,'em 10 min'])[1],false]),
  newRoutine:t=>{D.routines.push([t.replace(/\s+(às|as|quando|ao)\s.*$/i,''),(t.match(/\s((?:às|as|quando|ao)\s.*)$/i)||[,'quando você clicar'])[1],[],true]);D.routine=D.routines.length-1},
  newStep:t=>D.routines[D.routine][2].push(t[0].toUpperCase()+t.slice(1)),
  newIdea:t=>{const n=mapNode(D.picked);(n.kids||=[]).push({t});n.folded=false},
  ask:()=>ACTS.send(),
};
addEventListener('pointerdown',()=>{marked=null;$('mark').hidden=true});
addEventListener('click',e=>{
  const act=e.target.closest('[data-act]'),go=e.target.closest('[data-tab]');
  if(act&&(!go||go.contains(act))){
    const {act:name,id}=act.dataset;
    if(!ACTS[name])return toast('Isto é uma demonstração');
    ACTS[name](id??'');draw();
    document.querySelector(`[data-act="${name}"]${id!=null?`[data-id="${CSS.escape(id)}"]`:''}`)?.focus({preventScroll:true});
  }else if(go)open(go.dataset.tab,go.dataset.side);
  const scrub=e.target.closest('.scrub');if(scrub){const r=scrub.getBoundingClientRect();D.pos=(e.clientX-r.left)/r.width;draw()}
});
addEventListener('keydown',e=>{
  if(e.key==='Enter'&&ENTER[e.target.id]&&e.target.value.trim()){const id=e.target.id;ENTER[id](esc(e.target.value.trim()));e.target.value='';draw();$(id)?.focus({preventScroll:true})}
  if(e.key==='Escape'&&parent!==window)parent.postMessage({type:'nook-demo-close'},location.origin);
});
addEventListener('input',e=>{
  if(e.target.id==='search'){D.query=e.target.value;draw()}
  const key=e.target.dataset.vol;if(!key)return;
  const v=+e.target.value;e.target.style.setProperty('--v',v+'%');
  if(key==='vol'||key==='master')D[key]=v;else D.vols[key]=v;
  const label=e.target.nextElementSibling;if(label&&key!=='vol')label.textContent=v+'%';
});
/* o que anda sozinho: música, foco, timers, gravação e o prazo do pedido */
setInterval(()=>{
  if(document.hidden)return;
  let again=false;
  if(D.playing){D.pos=(D.pos+1/TRACKS[D.track][3])%1;const s=$('scrub');if(s){s.firstElementChild.style.width=D.pos*100+'%';s.lastElementChild.style.left=D.pos*100+'%';const p=TRACKS[D.track][3]*D.pos;s.previousElementSibling.textContent=Math.floor(p/60)+':'+String(Math.floor(p%60)).padStart(2,'0')}}
  if(D.running&&D.focus>0){D.focus--;again=tab==='tools'}
  for(const t of D.timers)if(t[3]&&t[1]>0){t[1]--;again=again||(tab==='tools'&&D.side==='timers')||tab==='home'}
  if(D.rec){D.recTime++;again=again||tab==='record'}
  if(tab==='approvals'&&$('hold')&&D.hold>0){D.hold--;$('hold').textContent=`Volta sozinho ao terminal em ${D.hold} s, sem aprovar nada.`;$('hold').previousElementSibling.firstElementChild.style.width=D.hold/110*100+'%'}
  if(again&&!body.contains(document.activeElement))draw();
},1000);

const fit=()=>{document.documentElement.style.setProperty('--fit',innerWidth/660);if(marked)point()};
addEventListener('resize',fit);fit();
addEventListener('message',event=>{
  if(event.origin!==location.origin||event.source!==parent||event.data?.type!=='nook-demo-command')return;
  const {command,screen}=event.data;
  if(command==='open'){show(screen);return}
  if(command==='screen'){apply(screen,'default');draw(true)}
  else if(command==='scenario'){apply(feature,screen);draw(true)}
  else if(command==='enter'){if(!reduce)rise()}
  else if(command==='state')post();
});
const [first,state]=(location.hash||'#music').slice(1).split('/');
if(TABS[first]&&!SCREENS[first]){tab=first}else apply(first,state);
draw(true);startNib();
