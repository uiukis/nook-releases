// O desenho do Nib aprovado, o mesmo da prévia do redesenho (poses portadas de NibPose.swift).
// Um só laço desenha todos os <canvas data-nib> da página; só os que estão na tela são redesenhados.
import { along, plan } from './nib-moves';
let reduce=false;
const NIB_COL={white:'#ffffff',ok:'#94d5b5',warn:'#e6c18b',crit:'#ec9caa',info:'#9eb9ee',claude:'#d97757',pink:'#f472b6',frost:'#c7b8ed'};
const ANTICS={wave:3.2,hop:2.2,stretch:2.6,spin:2.2,nap:6,lookAround:3.6,peek:3.2};
const TAU=Math.PI*2, clamp=(v,a=-1,b=1)=>Math.max(a,Math.min(b,v));
const ease=u=>{const x=clamp(u,0,1);return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
const arc=u=>4*u*(1-u);
const blinkAt=a=>{const ph=a%3.7;return ph>3.55||(Math.floor(a/3.7)%4===0&&ph>1.2&&ph<1.35)?.12:1};
function pose(mood,t,a){
 const p={dy:0,sx:1,sy:1,tilt:0,eyeOpen:1,ex:0,ey:0,eyes:'dots',mouth:null,cheeks:0,lh:null,rh:null,glow:'white',ga:.3,badge:null,sweat:false,look:true};
 const hands=(lx,ly,rx,ry)=>{p.lh=[lx,ly];p.rh=[rx,ry]};
 const happy=()=>{p.eyes='happy';p.look=false;p.cheeks=.55};
 switch(mood){
 case'idle':p.eyeOpen=blinkAt(a);break;
 case'curious':p.eyeOpen=1.2;p.dy=-.5;p.mouth='smile';p.cheeks=.4;p.ga=.5;break;
 case'pet':happy();p.mouth='smile';p.cheeks=.85;p.tilt=5*Math.sin(TAU*t*1.1);p.glow='pink';p.ga=.5;break;
 case'working':{const k=Math.sin(TAU*a/.5);p.dy=-.2*Math.abs(k);p.eyeOpen=.8;p.ex=.45*Math.sin(TAU*a/2.4);p.ey=.35;p.look=false;
   hands(2.6,-.2+.7*Math.max(0,k),-2.6,-.2+.7*Math.max(0,-k));p.badge='typing';p.glow='claude';p.ga=.55+.15*Math.sin(TAU*a*1.5);p.mouth='flat';break}
 case'waiting':{p.glow='warn';p.ga=.6+.2*Math.sin(TAU*t*1.2);p.badge='alert';p.eyeOpen=t<.4?1.25:1.1;p.mouth='open';p.look=false;p.ex=.5;
   if(t<.09)p.dy=-1.2*t/.09;else if(t<.3){p.dy=-1.2*Math.max(0,1-(t-.09)/.2);p.sy=.94}
   const r=Math.min(1,t/.24),c=t%2,w=c<1.4?.9*Math.sin(TAU*2.2*c):0;p.rh=[-.4+w*r,-5.2*r];p.lh=[0,0];break}
 case'done':{happy();p.mouth='smile';p.badge='check';p.glow='ok';p.ga=.65;{const r=ease((t-.06)/.2);hands(-.5*r,.9-5.9*r,.5*r,.9-5.9*r)}
   if(t<.12){p.sy=.85;p.sx=1.11}else if(t<.42)p.dy=-2.8*arc((t-.12)/.3);else if(t<.54){p.sy=.88;p.sx=1.08}else p.dy=-.25*Math.abs(Math.sin(TAU*t*1.5));break}
 case'error':p.eyes='cross';p.mouth='wavy';p.badge='error';p.glow='crit';p.ga=.6;p.look=false;
   if(t<.3)p.tilt=7*Math.sin(TAU*9*t)*(1-t/.3);else{p.sy=.93;p.sweat=true;hands(.3,1,-.3,1)}break;
 case'dance':{const b=.625,s=Math.sin(Math.PI*a/b);p.dy=-.55*Math.abs(s);p.tilt=7*s;p.sy=1+.03*Math.abs(s);p.eyes=Math.floor(a/(b*2))%2?'dots':'happy';p.eyeOpen=blinkAt(a);
   p.mouth='smile';p.cheeks=.5;p.badge='note';p.glow='info';p.ga=.45;p.look=false;hands(-.3,-2.2*Math.max(0,s),.3,-2.2*Math.max(0,-s));break}
 case'worried':p.eyes='worried';p.mouth='wavy';p.sweat=Math.floor(a/3)%2===0;p.glow='warn';p.ga=.5;p.look=false;p.ex=-.5;p.ey=-.4;hands(2.8,-.5,-2.8,-.5);break;
 case'musicOn':{happy();p.mouth='open';p.badge='note';p.glow='info';p.ga=.65;p.dy=-2.4*arc(Math.min(1,t/.35));if(t<.1){p.sy=.88;p.sx=1.08}
   const h=-3.8*Math.min(1,t/.2);hands(-.4,h,.4,h);p.tilt=t>.4?6*Math.sin(TAU*2*t):0;break}
 case'musicOff':{const s=Math.min(1,t/.5);p.sy=1-.1*s;p.sx=1+.05*s;p.dy=.3*s;p.eyes='sleepy';p.mouth='wavy';p.ga=.15;p.look=false;hands(.2,1.1*s,-.2,1.1*s);break}
 case'excited':{const s=Math.sin(TAU*a*2.2);happy();p.dy=-.9*Math.abs(s);p.sy=1+.04*Math.abs(s);p.mouth='open';p.cheeks=.65;p.glow='ok';p.ga=.6;hands(-.2,-3.6+.8*s,.2,-3.6-.8*s);break}
 case'no':p.eyes='sleepy';p.mouth='flat';p.look=false;p.ex=1.1*Math.sin(TAU*t*2.6)*Math.max(0,1-t);p.tilt=-9*Math.sin(TAU*t*2.6)*Math.max(0,1-t);p.glow='crit';p.ga=.35;break;
 case'wave':{const r=ease(t/.25)*(t<2.2?1:Math.max(0,1-(t-2.2)/.3));happy();p.mouth='smile';p.rh=[-.3+.9*Math.sin(TAU*2.4*t)*r,-5*r];p.lh=[0,0];break}
 case'hop':p.eyeOpen=blinkAt(a);for(const s of[.2,.75])if(t>s&&t<s+.4){const u=(t-s)/.4;p.dy=-2.2*arc(u);happy();p.mouth='open';const h=-2*Math.sin(Math.PI*u);hands(-.3,h,.3,h)}break;
 case'stretch':{const u=ease(t/.6)*(t<1.4?1:Math.max(0,1-(t-1.4)/.5));p.sy=1+.18*u;p.sx=1-.07*u;hands(-.3,-4.5*u,.3,-4.5*u);if(t>.5&&t<1.6){p.eyes='sleepy';p.mouth='open'}p.look=false;break}
 case'spin':if(t<.9){const u=t/.9;p.tilt=360*ease(u);p.dy=-1.2*arc(u);happy()}break;
 case'nap':p.look=false;if(t>.4&&t<5.2){p.eyes='sleepy';p.badge='zzz';p.sy=.95+.02*Math.sin(TAU*a/4.5);p.ga=.1;hands(.4,.9,-.4,.9)}else if(t>=5.2&&t<5.6){p.dy=-1.8*arc((t-5.2)/.4);p.mouth='open'}break;
 case'lookAround':p.look=false;p.ex=.95*Math.sin(TAU*t/2.4);p.ey=.25*Math.sin(TAU*t/1.7);p.tilt=4*Math.sin(TAU*t/2.4);break;
 case'peek':p.look=false;if(t<.2)p.dy=10;else if(t<.8)p.dy=10*(1-ease((t-.2)/.6));else if(t<1.5)p.ex=.9*Math.sin(TAU*(t-.8)/.7);else if(t<1.9){p.dy=-2*arc((t-1.5)/.4);p.eyes='happy';p.mouth='open'}break;
 }
 return p;
}
const mouse={x:-1e4,y:-1e4};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function drawNib(cv,mood,t,a,move,tau){
 const W=44,H=40,css=cv.clientWidth,k=css/W,zoom=Math.round(Math.min(4,Math.max(1,cv.getBoundingClientRect().width/(css||1)))*10)/10,dpr=Math.min(3,devicePixelRatio||1)*k*zoom,skin='halo';
 if(!css)return;
 if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const c=cv.getContext('2d'),base={...pose(mood,move?0:t,a),front:mood==='working',squint:1,badgeScale:1};
 base.lookW=base.look?1:0;
 const p=move?along(move,tau,base):base;
 cv._pose=p;
 const unit=2.08,cx=22,by=30,ink='#221c31',pearl=skin!=='now';
 /* a cor passa de um estado ao outro em vez de trocar de uma vez; em repouso é o lilás da marca */
 const goal=rgb(NIB_COL[pearl&&p.glow==='white'?'frost':p.glow]);
 cv._c=cv._c&&!reduce?cv._c.map((v,i)=>v+(goal[i]-v)*.12):goal;
 const hue=al=>`rgba(${cv._c.map(Math.round)},${clamp(al,0,1)})`,lvl=clamp(.55+p.ga*.6,0,1);
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
 const rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2))};
 const dot=(x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()};
 const line=(w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()};
 let lx=0,ly=0;if(p.lookW>0){const r=cv.getBoundingClientRect();if(r.width){lx=clamp((mouse.x-r.left-r.width/2)/280)*.9*unit*p.lookW;ly=clamp((mouse.y-r.top-r.height/2)/280)*.55*unit*p.lookW}}

 if(skin==='halo'){const lift=Math.max(0,-p.dy)/3,fy=by+3.4,w=14*(1-lift*.35);
  c.save();c.translate(cx,fy);c.scale(1,k<=1.2?.36:.28);const f=c.createRadialGradient(0,0,0,0,0,w);f.addColorStop(0,hue(lvl*(1-lift*.4)));f.addColorStop(.55,hue(lvl*.45));f.addColorStop(1,hue(0));c.fillStyle=f;c.beginPath();c.arc(0,0,w,0,TAU);c.fill();c.restore()}
 c.save();c.translate(0,p.dy*unit);
 const gy=skin==='halo'?by-4:by-9,gr=skin==='now'?19:16,g=c.createRadialGradient(cx,gy,2,cx,gy,gr),ga=pearl?p.ga*.55:p.ga;
 g.addColorStop(0,hue(ga));g.addColorStop(.55,hue(ga*.4));g.addColorStop(1,hue(0));c.fillStyle=g;c.fillRect(0,-20,W,H+40);
 c.save();c.translate(cx,by);c.rotate(p.tilt*Math.PI/180);c.scale(p.sx,p.sy);
 let body=c.createLinearGradient(0,-19,0,0);body.addColorStop(0,'#fff');body.addColorStop(1,'#e4e8f6');
 if(pearl){body=c.createRadialGradient(-4,-15,1,-1,-9,17);body.addColorStop(0,'#ffffff');body.addColorStop(.5,'#f4f3fb');body.addColorStop(1,'#c9c8dc')}
 const shape=()=>{c.beginPath();c.roundRect(-10,-19,20,19,9.4)};
 /* digitando, as mãos vêm para a frente do corpo; nas outras poses ficam atrás */
 const front=p.front;
 const hands=()=>{
 for(const [off,rest] of[[p.lh,-5.5],[p.rh,5.5]])if(off){const x=(rest+off[0])*unit,y=(-2.4+off[1])*unit+(front?1.6:0);dot(x,y+(front?.9:.4),front?2.7:2.4,front?'#2a24452e':'#0002');
  if(pearl){const h=c.createRadialGradient(x-.7,y-.9,.2,x,y,2.6);h.addColorStop(0,'#fff');h.addColorStop(1,'#c9c8dc');dot(x,y,2.3,h);c.beginPath();c.arc(x,y,1.8,.2*Math.PI,.8*Math.PI);line(.9,hue(lvl))}else dot(x,y,2.3,body);
  if(front){c.beginPath();c.arc(x,y,2.3,0,TAU);line(.55,'#3a31606b')}}
 };
 if(!front)hands();
 shape();c.fillStyle=body;c.fill();
 if(pearl){
  c.save();shape();c.clip();
  if(skin==='halo'){const f=c.createLinearGradient(0,-8,0,0);f.addColorStop(0,hue(0));f.addColorStop(1,hue(lvl*.75));c.fillStyle=f;c.fillRect(-12,-9,24,10)}
  const sp=c.createRadialGradient(-4.2,-15.4,0,-4.2,-15.4,4.6);sp.addColorStop(0,'#ffffff');sp.addColorStop(1,'#ffffff00');c.fillStyle=sp;c.fillRect(-10,-20,14,10);
  c.restore();
  shape();const e=c.createLinearGradient(0,-19,0,0);e.addColorStop(0,'#ffffff');e.addColorStop(.55,'#ffffff40');e.addColorStop(1,hue(1));c.strokeStyle=e;c.lineWidth=.7;c.stroke();

 }
 if(p.cheeks){c.fillStyle=`rgba(255,140,158,${p.cheeks})`;for(const x of[-6,6]){c.beginPath();c.ellipse(x,-6.4,1.9,1.1,0,0,TAU);c.fill()}}
 for(const side of[-1,1]){const x=side*3.6+p.ex*unit+lx,y=-10.5+p.ey*unit+ly;
  c.save();c.translate(x,y);c.scale(1,p.squint);c.translate(-x,-y);
  if(p.eyes==='dots'){const h=Math.max(.7,5*p.eyeOpen);rr(x-1.5,y-h/2,3,h,1.5);c.fillStyle=ink;c.fill();if(p.eyeOpen>.5){dot(x-.4,y-h/2+1.2,pearl?.65:.55,'#fff');if(pearl&&h>3)dot(x+.5,y+h/2-1.1,.3,'#ffffffb0')}}
  else if(p.eyes==='happy'){c.beginPath();c.moveTo(x-1.9,y+1);c.quadraticCurveTo(x,y-2,x+1.9,y+1);line(1.3,ink)}
  else if(p.eyes==='sleepy'){c.beginPath();c.moveTo(x-1.9,y);c.quadraticCurveTo(x,y+1.9,x+1.9,y);line(1.2,ink)}
  else if(p.eyes==='cross'){c.beginPath();c.moveTo(x-1.5,y-1.5);c.lineTo(x+1.5,y+1.5);c.moveTo(x+1.5,y-1.5);c.lineTo(x-1.5,y+1.5);line(1.2,ink)}
  else{rr(x-1.3,y-1.8,2.6,3.8,1.3);c.fillStyle=ink;c.fill();c.beginPath();c.moveTo(x+side*1.9,y-2.4);c.lineTo(x-side*1.9,y-3.6);line(.9,ink)}
  c.restore()}
 c.save();c.translate(0,-5);c.scale(1,p.squint);c.translate(0,5);
 if(p.mouth==='smile'){c.beginPath();c.moveTo(-1.7,-6);c.quadraticCurveTo(0,-3.8,1.7,-6);line(1,ink)}
 else if(p.mouth==='open'){c.beginPath();c.ellipse(0,-5,1.4,1.3,0,0,TAU);c.fillStyle=ink;c.fill()}
 else if(p.mouth==='flat'){rr(-1.4,-5.6,2.8,.9,.4);c.fillStyle=ink;c.fill()}
 else if(p.mouth==='wavy'){c.beginPath();c.moveTo(-2.1,-5);c.bezierCurveTo(-1,-6.4,1,-3.6,2.1,-5);line(.9,ink)}
 c.restore();
 if(front)hands();
 if(p.sweat){const s=(a%1.5)/1.5;rr(-9,-16+s*5,1.8,2.8,.9);c.fillStyle=`rgba(158,185,238,${1-s})`;c.fill()}
 c.restore();
 if(p.badge){const pop=move?Math.max(0,p.badgeScale):Math.min(1,t/.25+.15),bx=cx-10,bY=by-19;c.save();c.translate(bx,bY);c.scale(pop,pop);
  if(p.badge==='zzz'){c.fillStyle='#fff';c.font='700 7px system-ui';for(const i of[0,1]){const f=(a/2.4+i/2)%1;c.globalAlpha=.7*Math.sin(Math.PI*f);c.fillText('z',1+f*3,1-f*5)}}
  else{if(p.badge==='note')c.translate(0,-.8*Math.sin(TAU*a*1.4));dot(0,0,4,'#0006');dot(0,0,3.5,NIB_COL[{typing:'claude',alert:'warn',check:'ok',error:'crit',note:'pink'}[p.badge]]);
   if(p.badge==='typing')for(let i=0;i<3;i++)dot(-1.7+i*1.7,.2-.7*Math.max(0,Math.sin(TAU*(a*1.6-i*.18))),.6,'#fff');
   if(p.badge==='alert'){rr(-.5,-2,1,2.5,.4);c.fillStyle='#fff';c.fill();dot(0,1.5,.55,'#fff')}
   if(p.badge==='check'){c.beginPath();c.moveTo(-1.6,.1);c.lineTo(-.4,1.4);c.lineTo(1.7,-1.3);line(1,'#fff')}
   if(p.badge==='error'){c.beginPath();c.moveTo(-1.2,-1.2);c.lineTo(1.2,1.2);c.moveTo(1.2,-1.2);c.lineTo(-1.2,1.2);line(1,'#fff')}
   if(p.badge==='note'){dot(-.5,1.1,1,'#fff');rr(.2,-1.8,.6,3,.3);c.fillStyle='#fff';c.fill()}}
  c.restore()}
 if(!move&&mood==='done'&&t>.3&&t<1.8){const cols=['ok','info','warn','pink'],age=t-.3;for(let i=0;i<8;i++){const px=cx+(i-3.5)*3.4*age,py=by-19+((-5.5-(i%3)*1.4)*age+5.5*age*age)*unit;c.save();c.translate(px,py);c.rotate((i*47+age*300)*Math.PI/180);c.globalAlpha=Math.max(0,1-age/1.5);c.fillStyle=NIB_COL[cols[i%4]];c.fillRect(-.9,-.9,1.8,1.8);c.restore()}}
 c.restore();
}

/* os nomes usados pela página para as poses do Nib */
const POSE={sleeping:'nap'};
/* Passar o mouse deixa curioso; ficar é carinho; clicar faz pular ou acenar; dois cliques, girar. */
const PET_AFTER=1.4;
const touch=new WeakMap();
let click=null;
function under(cv,x,y){
 const box=cv.getBoundingClientRect(),size=box.width/1.63;
 return Math.hypot(x-(box.left+box.width/2),y-(box.top+box.height/2))<size*.46;
}
function reaction(cv,mood,a){
 // o que está voando, o da abertura e o pedido de permissão não se distraem
 if(cv.closest('.nib-traveler')?.dataset.flying==='true'||document.body.dataset.intro!=='done'||mood==='waiting')return mood;
 let state=touch.get(cv);if(!state)touch.set(cv,state={});
 if(click&&!click.used&&under(cv,click.x,click.y)){
  click.used=true;
  state.antic=click.twice?'spin':state.last==='hop'?'wave':'hop';state.last=state.antic;
  state.until=a+(state.antic==='spin'?1:state.antic==='wave'?2.4:1.4);
 }
 if(state.antic&&a<state.until)return state.antic;
 state.antic=null;
 if(!under(cv,mouse.x,mouse.y)){state.since=null;return mood}
 state.since??=a;
 return a-state.since<PET_AFTER?'curious':'pet';
}
/* Quem é remontado pela página usa data-nib-id para continuar de onde estava. */
const states=new WeakMap(),named=new Map();
let running=false;
function frame(ms){
 const a=ms/1000;
 document.querySelectorAll('canvas[data-nib]').forEach((cv,i)=>{
  if(cv.checkVisibility&&!cv.checkVisibility({visibilityProperty:true}))return;
  const box=cv.getBoundingClientRect();
  if(!box.width||box.bottom<0||box.top>innerHeight)return;
  let mood=cv.closest('.big-nib')?.dataset.mood||cv.dataset.nib||'idle';
  const id=cv.dataset.nibId,store=id?named:states,key=id||cv;
  if(!reduce)mood=reaction(cv,mood,a);
  const name=POSE[mood]||mood;
  let state=store.get(key);
  if(!state){state={mood,at:a,move:null};store.set(key,state)}
  else if(state.mood!==mood){
   // parte da pose que está na tela, mesmo no meio de outra passagem
   state.move=state.pose&&!reduce?plan(cv.dataset.nibFrom||state.mood,mood,state.pose):null;
   state.color=state.color||cv._c;state.mood=mood;state.at=a;
  }
  if(state.color&&!cv._c)cv._c=state.color;
  let age=a-state.at;
  if(state.move&&age>=state.move.duration){state.at+=state.move.duration;age-=state.move.duration;state.move=null}
  const t=name==='nap'?Math.min(3,age+.41):age;
  drawNib(cv,name,reduce?1:t,reduce?0:a+(cv.closest('.nib-traveler,.nib-home')?0:i*.9),state.move,age);
  state.pose=cv._pose;state.color=cv._c;
 });
 click=null;
 requestAnimationFrame(frame);
}
export function startNib(){
 if(running||typeof window==='undefined')return;
 running=true;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 reduce=media.matches;media.addEventListener('change',()=>{reduce=media.matches});
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY}},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-1e4});
 addEventListener('click',e=>{if(e.detail)click={x:e.clientX,y:e.clientY,twice:e.detail>1}},true);
 requestAnimationFrame(frame);
}
