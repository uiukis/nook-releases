// O notch fechado do app (ClosedActivityView e NotchGeometry), em pontos do app; day.css aumenta tudo junto com --k.
// À esquerda o anel com o que está acontecendo, à direita o estado e o Nib, sempre.
import {nookIcon} from './nook-icons';
import {brandPaths} from './brand-marks';

const ok='#94d5b5',warn='#e6c18b',crit='#ec9caa',frost='#c7b8ed',claude='#dca185',codex='#d6dce7',soft='#9da2af';
const tool=(name,color)=>`<svg viewBox="0 0 24 24" width="11" height="11" style="fill:${color}"><path d="${brandPaths[name]}"/></svg>`;
const ring=(part,color,inner='')=>`<span class="nf-ring" style="color:${color}"><svg viewBox="0 0 23 23"><circle cx="11.5" cy="11.5" r="10.25" stroke="#ffffff1f"/><circle cx="11.5" cy="11.5" r="10.25" stroke="currentColor" pathLength="100" stroke-dasharray="${part*100} 100" transform="rotate(-90 11.5 11.5)"/></svg>${inner}</span>`;
const sign=(name,size=9)=>nookIcon(name,size,3.4);
const cover='<span class="nf-cover"></span>';
const text=label=>`<b class="nf-label">${label}</b>`;
const note=(label,color=soft)=>`<span class="nf-note" style="color:${color}">${label}</span>`;
const pill=(label,color='#ffffff1f')=>`<span class="nf-pill" style="background:${color}">${label}</span>`;
const bars=on=>`<span class="nf-bars${on?' on':''}"><i></i><i></i><i></i><i></i></span>`;
const working=color=>`<span class="nf-spin" style="color:${color}"></span>`;

const parts={
 idle:({time})=>({width:300,left:ring(.59,ok,tool('claude',claude))+`<b class="nf-label nf-clock">${time}</b>`,right:note('CPU 18%&ensp;Mem 61%'),nib:'idle',say:time}),
 asleep:({time})=>({width:300,left:ring(.59,ok,tool('claude',claude))+`<b class="nf-label nf-clock">${time}</b>`,right:note('CPU 2%&ensp;Mem 34%'),nib:'sleeping',say:time}),
 reminder:({name='Bom dia'})=>({width:340,left:ring(1,frost,nookIcon('bellfill',9))+text(name),right:pill('+10 min')+`<span class="nf-ib">${sign('check',10)}</span>`,nib:'idle',say:'Lembrete: '+name}),
 music:({off})=>({width:300,left:cover+text('Entre janelas'),right:bars(!off),nib:off?'idle':'dance',say:'Entre janelas, '+(off?'em pausa':'tocando')}),
 track:()=>({width:300,left:note('Tocando agora'),right:bars(true),nib:'dance',say:'Tocando agora: Maré alta, Luma',
  more:`<span class="nf-track"><span class="nf-cover"></span><span class="nf-names"><b>Maré alta</b><small>Luma</small></span><span class="nf-ib">${nookIcon('pause',10)}</span><span class="nf-ib">${nookIcon('forwardend',10)}</span></span>`,line:64}),
 agent:({name='Migrar os testes da API'})=>({width:320,left:ring(.59,claude,tool('claude',claude))+text(name),right:note('59% livre',ok)+working(claude),nib:'working',say:'Claude trabalhando: '+name}),
 waits:()=>({width:320,left:ring(.18,warn,tool('codex',codex))+text('Trocar o cabeçalho'),right:note('te espera',warn),nib:'waiting',say:'Codex te espera'}),
 done:()=>({width:320,left:ring(1,ok,sign('check',8))+text('Corrigir o login'),right:note('59% livre',ok),nib:'done',say:'Pronto: Corrigir o login'}),
 ask:({risk})=>({width:440,left:ring(1,warn,sign('exclaim'))+text('api'),right:'',nib:'waiting',say:'Claude pede permissão em api',
  more:`<span class="nf-ask"><code${risk?' class="risk"':''}>${risk?'rm -rf node_modules && npm install':'npm run test -- --watch=false'}</code><span class="nf-pill">Revisar</span></span>`,line:36}),
 quota:({low})=>low?{width:300,left:ring(.07,warn,tool('codex',codex))+text('Codex'),right:note('7% livre',warn),nib:'worried',say:'Codex: 7% livre'}
  :{width:300,left:ring(.59,ok,tool('claude',claude))+text('Claude'),right:note('59% livre',ok),nib:'idle',say:'Claude: 59% livre'},
 timer:()=>({width:280,left:ring(.4,ok)+text('03:12'),right:note('Café'),nib:'idle',say:'Timer Café, 3 minutos'}),
 focus:()=>({width:260,left:ring(.62,ok)+text('15:30'),right:note('foco'),nib:'idle',say:'Foco, 15 minutos'}),
 meeting:()=>({width:340,left:ring(1,warn,nookIcon('calendar',9,2.6))+text('Conversa com a Ana'),right:note('em 12 min',warn),nib:'idle',say:'Conversa com a Ana em 12 minutos'}),
 command:({failed})=>({width:340,left:ring(1,failed?crit:ok,sign(failed?'x':'check',8))+text('npm run build'),right:note('3 min 12 s'),nib:failed?'worried':'done',say:failed?'Comando precisa de atenção: npm run build':'Comando concluído: npm run build'}),
 power:()=>({width:340,left:ring(.5,warn,nookIcon('power',9,2.8))+text('00:32'),right:note('desligar',warn)+pill('Cancelar'),nib:'waiting',say:'O computador desliga em 32 segundos'}),
 shortcuts:({time})=>({...parts.idle({time}),line:42,more:`<span class="nf-shortcuts">${['house','note','tray','checklist','timer','cpu'].map(name=>`<span>${nookIcon(name,13,2)}</span>`).join('')}</span>`}),
 recording:()=>({width:260,left:ring(1,crit,'<i class="nf-rec"></i>')+text('00:07'),right:pill('Parar','#ec9caa59'),nib:'idle',say:'Gravando a tela'}),
};

export const faceOf=(kind,options={})=>{const face=parts[kind]({time:'07:40',...options});return {line:0,more:'',kind,...face};};
export const faceHTML=face=>`<span class="nf-row"><span class="nf-left">${face.left}</span><span class="nf-right">${face.right}<span class="nf-nib nib-glyph"><canvas data-nib="${face.nib}" data-nib-id="closed"></canvas></span></span></span>${face.more}`;
