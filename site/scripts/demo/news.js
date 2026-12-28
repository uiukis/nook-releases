/* ---------- telas novas: Início, Dia, Nib e Criar; Limpeza dentro do notch ---------- */
Object.assign(ic,{
 home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
 day:'<circle cx="12" cy="12" r="8.500"/><path d="M8 12.500l3 3 5.500-6"/>',
 talk:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>',
 make:'<path d="M12 3l1.800 6.200L20 11l-6.200 1.800L12 19l-1.800-6.200L4 11l6.200-1.800z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
 rain:'<path d="M7 15a4 4 0 01.5-8 5 5 0 019.500 1.500A3.300 3.300 0 0117 15zM9 18l-1 2.500M13 18l-1 2.500M17 18l-1 2.500"/>',
 bell:'<path d="M6 16V11a6 6 0 0112 0v5l1.500 2h-15zM10 21h4"/>',
 rec:'<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 11l6-3v8l-6-3"/>',
 check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
});
Object.assign(D,{
 tasks:[['Responder a proposta',false],['Revisar o texto do site',false],['Comprar pão',true]],
 water:5,reading:false,ran:false,branches:{Lançamento:true,Ideias:true},recording:false,asked2:false,cleaned:false,
 vols:{Spotify:62,Navegador:40},game:false,power:1,
});
const go=(name,label,cls='pill',extra='')=>`<button class="${cls}" data-new="${name}" ${extra}>${label}</button>`;
const line=(icon,text,note,color='var(--frost)')=>`<div class="item" style="padding:5px 4px"><span style="color:${color};display:grid">${svg(icon)}</span><span class="t1 grow ell">${text}</span><span class="t2 num">${note}</span></div>`;
const bubble=(who,text)=>`<div class="stag" style="align-self:${who==='you'?'flex-end':'flex-start'};max-width:82%;padding:7px 12px;border-radius:14px;font-size:12px;line-height:1.45;background:${who==='you'?'#c7b8ed33':'#ffffff10'}">${text}</div>`;

VIEWS.home=()=>{
 const free=variantOf('home')==='free';
 return `<div style="display:grid;grid-template-columns:172px 1fr 172px;gap:8px;height:214px">
 <div class="card stag col" style="gap:4px"><div class="big num" style="font-size:38px">14:32</div><div class="t2">sexta, 8 de janeiro</div><div class="grow"></div><div class="row" style="gap:7px;color:var(--warn)">${svg('sun')}<span class="t1 num" style="color:#fff">24°</span><span class="t2 ell">Curitiba</span></div><div class="row t2" style="gap:7px">${svg('rain')}<span>Chuva às 18h</span></div></div>
 <div class="card stag col" style="gap:2px"><div class="row t2" style="margin-bottom:3px"><span class="grow">A seguir</span><span>2 de 3 hábitos</span></div>${free?'<div class="t2" style="padding:14px 4px">Nada marcado. Lembretes, timers, reuniões e tarefas aparecem aqui.</div>'+go("goDay","Nova tarefa","pill",'style="align-self:flex-start"'):line('tools','Macarrão','3:12','var(--ok)')+line('bell','Ligar pro João','15:00')+line('day','Responder a proposta','')+line('day','Revisar o texto do site','')}</div>
 <div class="col" style="gap:8px"><button class="card stag row" data-tab="music" style="gap:9px;text-align:left"><span style="width:38px;height:38px;border-radius:9px;background:linear-gradient(200deg,#f2728f,#9a5be8);flex:none"></span><span class="grow"><span class="t1 ell" style="display:block">Entre janelas</span><span class="t2">Luma</span></span></button>
 <div class="card stag col grow" style="gap:6px"><div class="t1">${free?'Avisos':'2 avisos perdidos'}</div>${free?'<div class="t2">O que o Nook avisar fica guardado aqui.</div>':'<div class="t2 ell">api terminou em 2 min</div><div class="t2 ell">Lembrete: beber água</div>'}</div></div></div>`;
};

VIEWS.day=()=>{
 const v=variantOf('day');
 if(v==='timers')return `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${[['Macarrão','3:12',.6,'var(--warn)'],['Máquina de lavar','27:40',.35,'var(--info)'],['Pausa','8:00',.9,'var(--ok)']].map(t=>`<div class="card stag col" style="align-items:center;gap:9px;padding:16px 10px"><span class="ring" style="--p:${t[2]};--c:${t[3]};width:88px;height:88px"><span class="num" style="width:77px;height:77px;font-size:19px;background:#0f0f14">${t[1]}</span></span><span class="t1">${t[0]}</span></div>`).join('')}</div>${st('<div class="t2" style="margin-top:12px">Escreva “macarrão 8 min”. O próximo a acabar fica no notch fechado.</div>')}`;
 if(v==='reminders')return `<div class="col" style="gap:2px">${line('bell','Ligar pro João','hoje, 15:00')}${line('bell','Pagar o aluguel','amanhã, 9:00')}${line('bell','Levar o carro','segunda, 8:30')}</div>${st('<div class="search" style="margin-top:10px;color:var(--mute)">ligar pro João em 20 min</div><div class="t2" style="margin-top:7px">Do jeito que você fala. O Nook entende o dia e a hora.</div>')}`;
 const left=D.tasks.filter(t=>!t[1]).length;
 return `<div class="row" style="gap:10px;align-items:stretch;height:208px"><div class="card stag col grow" style="gap:3px"><div class="row t2"><span class="grow">Hoje</span><span>${left?left+(left>1?' abertas':' aberta'):'tudo feito'}</span></div>${D.tasks.map((t,i)=>`<button class="item" data-new="task" data-id="${i}" aria-pressed="${t[1]}" style="padding:7px 4px"><span class="nbadge ${t[1]?'on':''}">${t[1]?'✓':''}</span><span class="t1 grow" style="${t[1]?'text-decoration:line-through;opacity:.5':''}">${t[0]}</span></button>`).join('')}</div>
 <div class="card stag col" style="width:250px;gap:12px"><div class="t2">Hábitos</div><div class="row"><span class="grow"><span class="t1">Beber água</span><span class="t2 num" style="display:block">${D.water} de 8 · 6 dias seguidos</span></span>${go('water','+1','pill '+(D.water>=8?'on':''),'aria-label="Mais um copo"')}</div><div class="bar" style="--c:var(--info)"><i style="width:${D.water/8*100}%"></i></div><div class="row"><span class="grow"><span class="t1">Ler</span><span class="t2" style="display:block">12 dias seguidos</span></span>${go('reading',D.reading?'Feito':'Marcar','pill '+(D.reading?'on':''))}</div></div></div>`;
};

VIEWS.talk=()=>{
 const v=variantOf('talk');
 if(v==='voice')return `<div class="col" style="align-items:center;justify-content:center;height:208px;gap:14px"><div class="row stag" style="gap:5px;height:44px" aria-hidden="true">${[14,26,38,22,42,30,18,34,24,12].map((h,i)=>`<i style="width:5px;height:${h}px;border-radius:5px;background:var(--frost);${reduce?'':`animation:hear .9s ${i*-.13}s ease-in-out infinite alternate`}"></i>`).join('')}</div>${st('<div class="title" style="text-align:center">“Timer de 8 minutos para o macarrão”</div>')}${st('<div class="t2">A fala é entendida no seu computador. O áudio não é guardado.</div>')}</div>`;
 if(v==='text')return `<div class="col" style="gap:9px"><div class="card stag" style="font-size:12px;line-height:1.5"><div class="t2" style="margin-bottom:4px">Texto selecionado</div>The deadline was moved to next Friday, so we have a few extra days.</div><div class="row stag" style="gap:6px">${go('noop2','Traduzir','pill go')}${go('noop2','Explicar')}${go('noop2','Resumir')}${go('noop2','Corrigir')}</div>${bubble('nib','O prazo passou para a próxima sexta, então temos alguns dias a mais.')}</div>`;
 if(v==='whats')return `<div class="col" style="gap:9px">${bubble('you','Manda mensagem pro João dizendo que já saí')}<div class="card stag col" style="gap:8px"><div class="row"><span class="t1 grow">Para João</span><span class="tag" style="--c:var(--ok)">WhatsApp</span></div><div style="font-size:13px">Já saí</div><div class="row"><span class="t2 grow">O Nook deixa escrita. Quem envia é você.</span>${go('noop2','Abrir a conversa','pill go')}</div></div></div>`;
 return `<div class="col" style="gap:9px;height:210px">${bubble('you','O que eu tenho para hoje?')}${bubble('nib','Duas tarefas abertas e uma ligação pro João às 15h. A chuva chega às 18h.')}${D.asked2?bubble('you','Guarda que meu time é o Santos')+bubble('nib','Guardado. Você vê e apaga na memória.'):''}<div class="grow"></div><div class="row stag"><div class="search grow" style="color:var(--mute)">Pergunte ao Nib</div>${D.asked2?'':go('ask','Guardar uma coisa','pill go')}</div></div>`;
};

VIEWS.make=()=>{
 const v=variantOf('make');
 if(v==='map'){
  const kids={Lançamento:['Site novo','Vídeo curto'],Ideias:['Tema de Natal','Atalho no celular']};
  let y=0;const rows=Object.entries(kids).map(([k,list])=>{const open=D.branches[k],h=open?list.length*36:36,at=y+h/2;const out={k,list:open?list:[],y:at,from:y};y+=h+16;return out});
  const mid=(y-16)/2;
  return st(`<div style="position:relative;height:200px"><div style="position:absolute;inset:${(200-y+16)/2}px 0 0"><svg width="624" height="${y}" style="position:absolute;inset:0;fill:none;stroke:#c7b8ed77;stroke-width:1.500" aria-hidden="true">${rows.map(r=>`<path d="M150 ${mid}C190 ${mid} 190 ${r.y} 230 ${r.y}"/>`+r.list.map((_,i)=>`<path d="M350 ${r.y}C385 ${r.y} 385 ${r.from+18+i*36} 420 ${r.from+18+i*36}"/>`).join('')).join('')}</svg>
  <span class="pill go" style="position:absolute;left:30px;width:120px;justify-content:center;top:${mid-13}px">Nook 1.0</span>${rows.map(r=>`<button class="pill on" data-new="branch" data-id="${r.k}" aria-expanded="${!!D.branches[r.k]}" style="position:absolute;left:230px;width:120px;justify-content:center;top:${r.y-13}px">${r.k}</button>`+r.list.map((n,i)=>`<span class="pill" style="position:absolute;left:420px;top:${r.from+5+i*36}px">${n}</span>`).join('')).join('')}</div></div>`)+st('<div class="t2">Clique num ramo para recolher.</div>');
 }
 if(v==='record')return `<div class="row" style="gap:12px;align-items:stretch;height:200px"><div class="card stag col grow" style="align-items:center;justify-content:center;gap:12px"><div class="big num" style="color:${D.recording?'var(--crit)':'#fff'}">${D.recording?'0:07':'0:00'}</div>${go('record',D.recording?'Parar':'Gravar a tela','pill '+(D.recording?'no':'go'))}</div><div class="card stag col" style="width:280px;justify-content:center;gap:10px"><div class="row"><span class="t1 grow">Som do computador</span><span class="tag" style="--c:var(--ok)">ligado</span></div><div class="row"><span class="t1 grow">Microfone</span><span class="tag" style="--c:var(--mute)">desligado</span></div><div class="t2">O Nook não aparece no vídeo. Quando acaba, ele vai para a Estante.</div></div></div>`;
 return `<div class="row" style="gap:12px;align-items:stretch;height:204px"><div class="card stag col grow" style="gap:4px"><div class="row"><span class="grow"><span class="t1" style="font-size:14px">Manhã</span><span class="t2" style="display:block">9:00, segunda a sexta</span></span>${go('run',D.ran?'Rodou':'Rodar agora','pill '+(D.ran?'on':'go'))}</div>${['Abrir Spotify','Volume em 30%','Foco de 50 min','Avisar “beber água”'].map(s=>line(D.ran?'check':'make',s,'',D.ran?'var(--ok)':'var(--frost)')).join('')}</div><div class="card stag col" style="width:210px;justify-content:center;gap:8px"><div class="t1">Outras rotinas</div>${line('play','Fim do foco','2 passos')}${line('play','Modo reunião','3 passos')}</div></div>`;
};

/* a limpeza acontece aqui: prévia, confirmação e resultado, sem terminal */
VIEWS.mole=()=>{
 const v=variantOf('mole');
 if(v==='disk')return `<div class="col" style="gap:7px">${[['Filmes','96 GB',92],['Aplicativos','61 GB',60],['Projetos','38 GB',38],['Downloads','22 GB',23],['Fotos','14 GB',15]].map(f=>`<div class="stag row" style="gap:12px"><span class="t1" style="width:96px">${f[0]}</span><div class="bar" style="height:8px;flex:1"><i style="width:${f[2]}%;background:var(--frost)"></i></div><span class="t2 num" style="width:52px;text-align:right">${f[1]}</span></div>`).join('')}</div>${st('<div class="t2" style="margin-top:14px">As pastas que mais ocupam espaço. Nada é apagado daqui.</div>')}`;
 const parts=[['Caches de apps','3,1 GB'],['Caches de navegadores','1,2 GB'],['Registros antigos','420 MB'],['Lixeira','860 MB']];
 const side=`<div class="card col stag" style="width:160px;justify-content:center"><div class="big num" style="font-size:28px">${D.cleaned?'187':'182'} GB</div><div class="t2">livres de 494 GB</div><div class="bar" style="--c:var(--ok)"><i style="width:${D.cleaned?62:63}%"></i></div></div>`;
 return `<div class="row" style="gap:12px;align-items:stretch;height:208px">${side}<div class="card stag col grow" style="gap:3px">${D.cleaned
  ?`<div class="grow" style="display:grid;place-content:center;text-align:center;gap:6px"><div class="title">5,6 GB livres a mais</div><div class="t2">Tudo feito dentro do notch.</div></div>${go('unclean','Ver a prévia de novo')}`
  :`<div class="row t2"><span class="grow">O que vai sair</span><span class="num">5,6 GB</span></div>${parts.map(p=>line('trash',p[0],p[1])).join('')}<div class="row"><span class="t2 grow">${D.sure?'Isto não pode ser desfeito.':'Só a prévia. Nada foi apagado.'}</span>${go('clean',D.sure?'Confirmar limpeza':'Limpar','pill '+(D.sure?'no':'go'))}</div>`}</div></div>`;
};

const oldSys=VIEWS.sys;
VIEWS.sys=()=>variantOf('sys')!=='controls'?oldSys():`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;height:208px"><div class="card stag col" style="gap:9px"><div class="t2">Volume por programa</div>${Object.entries(D.vols).map(([n,x])=>`<label class="row"><span class="t1" style="width:76px">${n}</span><input class="vol grow" type="range" min="0" max="100" value="${x}" data-vol="${n}" aria-label="Volume de ${n}"></label>`).join('')}<div class="t2" style="margin-top:3px">Modo de energia</div><div class="seg">${['Economia','Equilibrado','Desempenho'].map((n,i)=>go('power',n,'',`data-id="${i}" aria-pressed="${D.power===i}"`)).join('')}</div></div>
 <div class="card stag col" style="gap:12px"><button class="row" data-new="game" role="switch" aria-checked="${D.game}" style="text-align:left"><span class="grow"><span class="t1">Modo jogo</span><span class="t2" style="display:block">Não abre sozinho nem toca sons</span></span><span class="sw"></span></button><div class="t1">Suspender em</div><div class="row" style="gap:6px">${go('noop2','30 min')}${go('noop2','1 h')}${go('noop2','2 h')}</div><div class="t2">Avisa um minuto antes, e dá para cancelar.</div></div></div>`;

const oldMore=VIEWS.more;
VIEWS.more=()=>`<div class="mgrid">${[['home','Início','24° · 2 avisos'],['day','Dia','2 tarefas'],['talk','Nib','Fale ou escreva'],['make','Criar','Rotinas e mapa'],['clip','Histórico','5 itens'],['tools','Ferramentas','Foco e calendário'],['sys','Sistema','CPU 38%'],['mole','Limpeza','182 GB livres']].map(m=>`<button class="mtile stag" data-tab="${m[0]}" style="height:88px">${svg(m[0])}${m[1]}<span class="t2">${m[2]}</span></button>`).join('')}</div>`;

notch.addEventListener('input',e=>{const n=e.target.dataset.vol;if(n)D.vols[n]=+e.target.value});
let sureT;
notch.addEventListener('click',e=>{
 const b=e.target.closest('[data-new]');if(!b)return;
 const id=b.dataset.id;
 switch(b.dataset.new){
  case'task':D.tasks[id][1]=!D.tasks[id][1];break;
  case'water':D.water=D.water>=8?0:D.water+1;break;
  case'reading':D.reading=!D.reading;break;
  case'goDay':S.tab='day';render('tab');return;
  case'ask':D.asked2=true;break;
  case'branch':D.branches[id]=!D.branches[id];break;
  case'record':D.recording=!D.recording;if(!D.recording)toast('O vídeo iria para a Estante');break;
  case'run':D.ran=!D.ran;break;
  case'power':D.power=+id;break;
  case'game':D.game=!D.game;break;
  case'clean':clearTimeout(sureT);if(D.sure){D.sure=false;D.cleaned=true}else{D.sure=true;sureT=setTimeout(()=>{D.sure=false;if(S.tab==='mole')render('data')},4000)}break;
  case'unclean':D.cleaned=false;break;
  default:toast('Ação de demonstração');return;
 }
 const focus=[b.dataset.new,id];render('data');
 notch.querySelector(`[data-new="${focus[0]}"]${focus[1]!=null?`[data-id="${focus[1]}"]`:''}`)?.focus({preventScroll:true});
});
document.head.insertAdjacentHTML('beforeend','<style>@keyframes hear{from{transform:scaleY(.35)}to{transform:scaleY(1)}}</style>');

