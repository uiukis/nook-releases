/* ---------- o painel dentro da página ---------- */
const SCREENS={home:'home',day:'day',talk:'talk',make:'make',music:'music',files:'shelf',usage:'usage',agents:'agents',clipboard:'clip',tools:'tools',system:'sys',mole:'mole',approvals:'approval'};
const BACK=Object.fromEntries(Object.entries(SCREENS).map(([a,b])=>[b,a]));
const allClips=D.clips.slice(), allFiles=D.files.slice(), allProcs=D.procs.slice();
let scenario='default', settings=false;
const parentOrigin=location.origin;
function post(){
  const screen=BACK[S.tab];
  if(screen&&parent!==window)parent.postMessage({type:'nook-demo-state',screen,scenario,settings:false,nibOpen:false},parentOrigin);
}
/* cada situação da página vira um estado da tela */
function apply(screen,value){
  scenario=value||'default';
  const tab=SCREENS[screen]||'music';
  S.tab=tab;S.topic=tab;S.variant='normal';
  D.playing=true;D.lyrics=false;D.clips=allClips.slice();D.files=allFiles.slice();D.procs=allProcs.slice();D.query='';D.clip=0;D.sess=0;D.multi=false;D.cleaned=D.sure=D.recording=D.ran=D.asked2=false;
  const v=scenario;
  if(tab==='music'){if(v==='paused')D.playing=false;if(v==='lyrics')D.lyrics=true;if(v==='empty')S.variant='empty'}
  if(tab==='shelf'){if(v==='drop')S.variant='drag';if(v==='empty')S.variant='empty';if(v==='capture')D.files=[...allFiles.slice(0,2),['Nova captura.png','PNG','24 h']]}
  if(tab==='usage')S.variant={warning:'low',error:'expired',loading:'loading'}[v]||'normal';
  if(tab==='usage'&&v==='error')D.quota='cursor';
  if(tab==='agents'){D.sess={waiting:1,done:2}[v]||0;if(v==='empty')S.variant='empty'}
  if(tab==='clip'){if(v==='image')D.clip=4;if(v==='empty')D.clips=[];if(v==='disabled')S.variant='off'}
  if(tab==='tools')S.variant=v==='empty'?'noevent':'normal';
  if(tab==='sys'){if(v==='warning')S.variant='pressure';if(v==='empty')D.procs=[]}
  if(tab==='sys'&&v==='controls')S.variant='controls';
  if(['home','day','talk','make','mole'].includes(tab)&&v!=='default')S.variant=v;
  if(tab==='approval')S.variant={risk:'risky',empty:'empty'}[v]||'normal';
}
const MAIN_TABS=[['music','Música'],['agents','Agentes'],['usage','Cotas'],['shelf','Estante']];
const SUB_TABS={home:'Início',day:'Dia',talk:'Nib',make:'Criar',clip:'Histórico',tools:'Ferramentas',sys:'Sistema',mole:'Limpeza',approval:'Permissão',more:'Mais'};
let armT2,lastIndex=0;
const TAB_ORDER=['music','agents','usage','shelf','clip','tools','sys','mole','approval','home','day','talk','make','more'];
/* o conteúdo entra pelo lado da aba e os blocos chegam um depois do outro */
function enter(side){
  const pane=document.querySelector('#notch .pane');
  pane?.animate([{opacity:0,transform:`translateX(${18*side}px)`,filter:'blur(6px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  document.querySelectorAll('#notch .stag').forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:320,delay:80+Math.min(i,9)*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
}
render=function(kind){
  const notch=document.getElementById('notch');
  const scroll={};for(const id of['cliplist','proclist'])if(document.getElementById(id))scroll[id]=document.getElementById(id).scrollTop;
  const typing=document.activeElement?.id==='search';
  const last=SUB_TABS[S.tab]?[S.tab,SUB_TABS[S.tab]]:['more','Mais'];
  const tabs=[...MAIN_TABS,last].map(t=>`<button data-tab="${t[0]}" class="${t[0]===S.tab?'on':''}" aria-label="${t[1]}" ${t[0]===S.tab?'aria-current="page"':''}>${svg(t[0])}<span>${t[1]}</span></button>`).join('');
  const body=settings
    ?`<div class="col" style="gap:4px">${['Mostrar o Nib','Abrir ao passar o mouse','Alertas de cota','Capturas na Estante'].map((n,i)=>`<button class="item" data-set="${i}" role="switch" aria-checked="${i!==3}"><span class="grow t1">${n}</span><span class="sw"></span></button>`).join('')}<div class="t2" style="padding:6px 8px">Demonstração: nada muda no seu computador.</div></div>`
    :VIEWS[S.tab]();
  /* o canto direito fica vago para o Nib da página, ao lado da engrenagem */
  const before=document.getElementById('ind'),was=before&&{transform:before.style.transform,width:before.style.width};
  notch.innerHTML=`<div class="panel"><div class="p-bar"><div class="p-tabs"><div class="indicator" id="ind"></div>${tabs}</div><div class="p-gear">${svg('gear')}</div></div><div class="p-body"><div class="pane">${body}</div></div></div>`;
  for(const id in scroll)if(document.getElementById(id))document.getElementById(id).scrollTop=scroll[id];
  if(typing&&document.getElementById('search')){const s=document.getElementById('search');s.focus();s.setSelectionRange(D.query.length,D.query.length)}
  /* o indicador desliza de uma aba para a outra */
  const ind=document.getElementById('ind'),on=notch.querySelector('.p-tabs button.on');
  if(on){
    const to={transform:`translateX(${on.offsetLeft}px)`,width:on.offsetWidth+'px'};Object.assign(ind.style,to);
    if(was&&was.transform!==to.transform&&!reduce)ind.animate([was,to],{duration:380,easing:'cubic-bezier(.3,1.25,.4,1)'});
  }
  const index=TAB_ORDER.indexOf(S.tab),side=index<lastIndex?-1:1;
  if(index!==lastIndex)lastIndex=index;
  if(kind!=='data'&&!reduce)enter(side);
  clearTimeout(armT2);if(document.getElementById('appbtns'))armT2=setTimeout(()=>{document.getElementById('appbtns')?.classList.remove('inert');document.getElementById('armbar')?.remove()},600);
  if(kind==='tab'){scenario='default';S.topic=S.tab;S.variant='normal'}
  post();
};
S.open=true;S.pin=true;S.v='prop';
const fitPanel=()=>document.documentElement.style.setProperty('--fit',Math.min(1.2,innerWidth/660));
addEventListener('resize',fitPanel);fitPanel();
addEventListener('message',event=>{
  if(event.origin!==parentOrigin||event.source!==parent||event.data?.type!=='nook-demo-command')return;
  const {command,screen}=event.data;
  if(command==='screen'){settings=false;apply(screen,'default');render('screen')}
  else if(command==='scenario'){settings=false;apply(BACK[S.tab],screen);render('screen')}
  else if(command==='enter'){if(!reduce)enter(1)}
  else if(command==='settings'){settings=!settings;render('screen')}
  else if(command==='nib')toast('Oi! Eu moro aqui no canto.');
  else if(command==='state')post();
});
notch.addEventListener('click',e=>{const sw=e.target.closest('[data-set]');if(sw)sw.setAttribute('aria-checked',String(sw.getAttribute('aria-checked')!=='true'))});
apply((location.hash||'#music').slice(1),'default');render('screen');
