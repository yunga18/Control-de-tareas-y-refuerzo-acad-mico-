'use strict';
/* Motor de «Aventura en inglés»: mapa de baldosas, física y objetos.
   No usa el DOM: las pruebas (tests/aventura.mjs) recorren los niveles con esta misma física.
   Baldosas: # suelo · B ladrillo · - plataforma (se atraviesa desde abajo) · H escalera · ^ pinchos · ~ agua
   S resorte · c plataforma que se cae · 1-9 tuberías (en parejas) · | cuerpo de tubería · G barrera
   T lugar de una palabra · o moneda · e enemigo · @ inicio · F meta
   mmm>>> plataforma que va y vuelve en horizontal · uu con ! encima: elevador que sube y baja. */
(function(root){
const T=40;
const PH={grav:2000,jump:780,speed:250,acc:2600,air:1700,fall:900,climb:170,spring:1250,coyote:.1,buffer:.14,moverSpeed:100,stomp:520};
const isDigit=ch=>ch>='1'&&ch<='9';

function mover(c,r,n,dc,dr){const dist=Math.hypot(dc,dr)*T;return{x0:c*T,y0:r*T,w:n*T,h:14,dx:dc*T,dy:dr*T,period:Math.max(2.4,2*dist/PH.moverSpeed),x:c*T,y:r*T,px:c*T,py:r*T,phase:null};}

function parse(rows){
 const h=rows.length,w=Math.max(...rows.map(r=>r.length)),g=rows.map(r=>r.padEnd(w,' ').split(''));
 const L={w,h,g,pipes:[],pipeAt:{},gates:[],gateAt:{},spots:[],coins:[],enemies:[],movers:[],crumble:{},spring:{},start:null,exit:null,t:0};
 for(let r=0;r<h;r++)for(let c=0;c<w;c++){const ch=g[r][c];
  if(ch==='m'&&g[r][c-1]!=='m'){let n=0;while(g[r][c+n]==='m'){g[r][c+n]=' ';n++;}let d=0;while(g[r][c+n+d]==='>'){g[r][c+n+d]=' ';d++;}L.movers.push(mover(c,r,n,d,0));}
  if(ch==='u'&&g[r][c-1]!=='u'){let n=0;while(g[r][c+n]==='u'){g[r][c+n]=' ';n++;}let d=0;while(r-1-d>=0&&g[r-1-d][c]==='!'){g[r-1-d][c]=' ';d++;}L.movers.push(mover(c,r,n,0,-d));}}
 for(let r=0;r<h;r++)for(let c=0;c<w;c++){const ch=g[r][c],k=r*w+c;
  if(ch==='@'){L.start={c,r};g[r][c]=' ';}
  else if(ch==='F'){L.exit={c,r};g[r][c]=' ';}
  else if(ch==='T'){L.spots.push({c,r,x:c*T+T/2,y:r*T+T/2});g[r][c]=' ';}
  else if(ch==='o'){L.coins.push({x:c*T+T/2,y:r*T+T/2,got:false});g[r][c]=' ';}
  else if(ch==='e'){L.enemies.push({c,r,x:c*T+5,y:r*T+T-26,w:30,h:26,vx:-55,alive:true,dead:0});g[r][c]=' ';}
  else if(ch==='c')L.crumble[k]={s:0,t:0};
  else if(ch==='S')L.spring[k]=0;
  else if(isDigit(ch)){const p={c,r,id:ch};L.pipes.push(p);L.pipeAt[k]=p;}}
 for(let c=0;c<w;c++)for(let r=0;r<h;r++)if(g[r][c]==='G'&&g[r-1]?.[c]!=='G'){let r1=r;while(g[r1+1]?.[c]==='G')r1++;L.gates.push({c,r0:r,r1,open:false,anim:0});}
 L.gates.sort((a,b)=>a.c-b.c);L.gates.forEach((gt,i)=>{for(let r=gt.r0;r<=gt.r1;r++)L.gateAt[r*w+gt.c]=i;});
 for(const p of L.pipes){p.partner=L.pipes.find(q=>q!==p&&q.id===p.id);if(!p.partner)throw Error('Tubería sin pareja: '+p.id);}
 for(const s of L.spots)s.zone=L.gates.filter(gt=>gt.c<s.c).length;
 // Recorrido de cada enemigo: hasta una pared o un borde, como máximo seis baldosas a cada lado.
 for(const e of L.enemies){const ok=c=>!solid(L,c,e.r)&&(solid(L,c,e.r+1)||oneway(L,c,e.r+1));let a=e.c,b=e.c;while(a>e.c-6&&ok(a-1))a--;while(b<e.c+6&&ok(b+1))b++;e.min=a*T+2;e.max=(b+1)*T-e.w-2;}
 return L;}

const tile=(L,c,r)=>c<0||c>=L.w?'#':r<0||r>=L.h?' ':L.g[r][c];
function solid(L,c,r){const ch=tile(L,c,r);if(ch==='#'||ch==='B'||ch==='|'||isDigit(ch))return true;if(ch==='G')return !L.gates[L.gateAt[r*L.w+c]].open;return false;}
function oneway(L,c,r){const ch=tile(L,c,r);if(ch==='-')return true;if(ch==='c')return L.crumble[r*L.w+c].s<2;if(ch==='H')return tile(L,c,r-1)!=='H';return false;}
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

function newPlayer(){return{x:0,y:0,w:24,h:34,vx:0,vy:0,ground:false,mover:null,climb:false,face:1,coyote:0,buffer:0,drop:0,pipe:null,inv:0,anim:0};}
function placeAt(p,c,r){Object.assign(p,{x:c*T+T/2-p.w/2,y:(r+1)*T-p.h,vx:0,vy:0,ground:true,mover:null,climb:false,pipe:null,drop:0,buffer:0});}
function spawnPoint(L,zone){if(zone<=0)return L.start;const gt=L.gates[Math.min(zone,L.gates.length)-1];return{c:gt.c+1,r:gt.r1};}

function updateMovers(L,dt){L.t+=dt;for(const m of L.movers){m.px=m.x;m.py=m.y;const ph=m.phase??L.t/m.period,f=(1-Math.cos(2*Math.PI*ph))/2;m.x=m.x0+m.dx*f;m.y=m.y0+m.dy*f;}}
function updateCrumbles(L,dt){for(const k in L.crumble){const s=L.crumble[k];if(s.s===1){s.t+=dt;if(s.t>.5){s.s=2;s.t=0;}}else if(s.s===2){s.t+=dt;if(s.t>3){s.s=0;s.t=0;}}}for(const k in L.spring)L.spring[k]=Math.max(0,L.spring[k]-dt);}
function updateEnemies(L,dt){for(const e of L.enemies){if(!e.alive){e.dead+=dt;continue;}e.x+=e.vx*dt;if(e.x<e.min){e.x=e.min;e.vx=Math.abs(e.vx);}if(e.x>e.max){e.x=e.max;e.vx=-Math.abs(e.vx);}}}

function moveX(L,p,dx){p.x+=dx;const top=Math.floor(p.y/T),bot=Math.floor((p.y+p.h-.01)/T);
 if(dx>0){const c=Math.floor((p.x+p.w-.01)/T);for(let r=top;r<=bot;r++)if(solid(L,c,r)){p.x=c*T-p.w;p.vx=0;return;}}
 else if(dx<0){const c=Math.floor(p.x/T);for(let r=top;r<=bot;r++)if(solid(L,c,r)){p.x=(c+1)*T;p.vx=0;return;}}}
function moveY(L,p,dy,climbing,ev){const prevBottom=p.y+p.h;p.y+=dy;
 const l=Math.floor(p.x/T),rt=Math.floor((p.x+p.w-.01)/T);
 if(dy<0){const r=Math.floor(p.y/T);for(let c=l;c<=rt;c++)if(solid(L,c,r)){p.y=(r+1)*T;p.vy=0;return;}return;}
 const bottom=p.y+p.h,r=Math.floor((bottom-.01)/T);
 for(let c=l;c<=rt;c++)if(solid(L,c,r)){p.y=r*T-p.h;p.vy=0;p.ground=true;return;}
 if(climbing||p.drop>0)return;
 for(let c=l;c<=rt;c++)if(oneway(L,c,r)&&prevBottom<=r*T+.5){p.y=r*T-p.h;p.vy=0;p.ground=true;const cr=L.crumble[r*L.w+c];if(cr&&cr.s===0){cr.s=1;cr.t=0;}return;}
 for(let c=l;c<=rt;c++)if(tile(L,c,r)==='S'){const top=r*T+T*.5;if(prevBottom<=top+.5&&bottom>=top){bounce(L,p,c,r,ev);return;}}
 for(const m of L.movers)if(p.x+p.w>m.x+2&&p.x<m.x+m.w-2&&prevBottom<=m.y+.5+Math.abs(m.y-m.py)&&bottom>=m.y){p.y=m.y-p.h;p.vy=0;p.ground=true;p.mover=m;return;}}
function bounce(L,p,c,r,ev){p.y=r*T+T*.5-p.h;p.vy=-PH.spring;p.ground=false;p.mover=null;p.coyote=0;L.spring[r*L.w+c]=.3;ev?.push({type:'spring'});}
function ladderAt(L,p){const c=Math.floor((p.x+p.w/2)/T);for(let r=Math.floor(p.y/T);r<=Math.floor((p.y+p.h-1)/T);r++)if(tile(L,c,r)==='H')return true;return false;}

/* Un paso de física. inp = {left,right,up,down,jumpPressed}. Los sucesos se anotan en ev. */
function step(L,p,inp,dt,ev){
 if(p.pipe){stepPipe(L,p,dt,ev);return;}
 p.inv=Math.max(0,p.inv-dt);p.drop=Math.max(0,p.drop-dt);p.anim+=dt;
 if(p.mover){const m=p.mover;p.x+=m.x-m.px;p.y=m.y-p.h;moveX(L,p,0);}
 const col=Math.floor((p.x+p.w/2)/T),feetRow=Math.floor((p.y+p.h+1)/T);
 p.buffer=inp.jumpPressed?PH.buffer:Math.max(0,p.buffer-dt);
 if(p.ground&&inp.down&&!p.climb){const pipe=L.pipeAt[feetRow*L.w+col];
  if(pipe&&Math.abs(p.x+p.w/2-(col*T+T/2))<15){p.pipe={from:pipe,to:pipe.partner,t:0,moved:false};p.x=col*T+T/2-p.w/2;p.vx=p.vy=0;p.mover=null;ev?.push({type:'pipe'});return;}}
 if(!p.climb&&((inp.up&&ladderAt(L,p))||(inp.down&&p.ground&&tile(L,col,feetRow)==='H'))){p.climb=true;p.mover=null;p.x=col*T+T/2-p.w/2;p.vx=0;p.vy=0;if(inp.down)p.y+=3;}
 if(p.climb){
  if(inp.jumpPressed&&!inp.up){p.climb=false;p.vy=-PH.jump*.8;p.buffer=0;p.ground=false;ev?.push({type:'jump'});}
  else if((inp.left||inp.right)&&!inp.up&&!inp.down){p.climb=false;p.ground=false;}
  else{const dir=(inp.down?1:0)-(inp.up?1:0);p.vy=dir*PH.climb;p.vx=0;p.ground=false;moveY(L,p,p.vy*dt,true,ev);
   if(dir<0&&!ladderAt(L,p)){const fr=Math.round((p.y+p.h)/T);if(tile(L,col,fr)==='H'){p.y=fr*T-p.h;p.climb=false;p.ground=true;}else p.climb=false;}
   else if(dir>0&&p.ground)p.climb=false;
   else if(dir>0&&!ladderAt(L,p))p.climb=false;
   if(p.climb){p.anim+=dt*2;hazards(L,p,ev);return;}}}
 const dirX=(inp.right?1:0)-(inp.left?1:0);if(dirX)p.face=dirX;
 const target=dirX*PH.speed,a=(p.ground?PH.acc:PH.air)*dt;p.vx=p.vx<target?Math.min(target,p.vx+a):Math.max(target,p.vx-a);
 p.coyote=p.ground?PH.coyote:Math.max(0,p.coyote-dt);
 if(p.buffer>0&&p.coyote>0){p.vy=-PH.jump;p.ground=false;p.mover=null;p.coyote=0;p.buffer=0;ev?.push({type:'jump'});}
 else if(inp.down&&p.ground&&!inp.left&&!inp.right){const l=Math.floor(p.x/T),rt=Math.floor((p.x+p.w-.01)/T);let through=!!p.mover;for(let c=l;c<=rt;c++)if(oneway(L,c,feetRow)&&tile(L,c,feetRow)!=='H')through=true;for(let c=l;c<=rt;c++)if(solid(L,c,feetRow))through=false;if(through){p.drop=.2;p.ground=false;p.mover=null;}}
 // Resorte al caminar sobre él
 if(p.ground&&tile(L,col,Math.floor((p.y+p.h-1)/T))==='S'){bounce(L,p,col,Math.floor((p.y+p.h-1)/T),ev);}
 p.vy=Math.min(PH.fall,p.vy+PH.grav*dt);
 moveX(L,p,p.vx*dt);
 p.ground=false;p.mover=null;moveY(L,p,p.vy*dt,false,ev);
 hazards(L,p,ev);}
function hazards(L,p,ev){const l=Math.floor(p.x/T),rt=Math.floor((p.x+p.w-.01)/T),t=Math.floor(p.y/T),b=Math.floor((p.y+p.h-.01)/T);
 for(let r=t;r<=b;r++)for(let c=l;c<=rt;c++){const ch=tile(L,c,r);
  if(ch==='^'&&overlap(p,{x:c*T+7,y:r*T+T*.5,w:T-14,h:T*.5})){ev?.push({type:'hazard'});return;}
  if(ch==='~'&&overlap(p,{x:c*T,y:r*T+12,w:T,h:T-12})){ev?.push({type:'hazard',water:true});return;}}
 if(p.y>L.h*T+30)ev?.push({type:'hazard',fall:true});}
function stepPipe(L,p,dt,ev){const P=p.pipe,D=.36;P.t+=dt;
 if(P.t<D)p.y=P.from.r*T-p.h+p.h*(P.t/D);
 else if(!P.moved){P.moved=true;p.x=P.to.c*T+T/2-p.w/2;p.y=P.to.r*T;ev?.push({type:'pipe-out'});}
 else if(P.t<2*D)p.y=P.to.r*T-p.h*((P.t-D)/D);
 else{p.y=P.to.r*T-p.h;p.pipe=null;p.ground=true;p.vy=0;p.vx=0;}}

const api={T,PH,parse,tile,solid,oneway,overlap,newPlayer,placeAt,spawnPoint,step,updateMovers,updateCrumbles,updateEnemies,isDigit,ladderAt};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AdvEngine=api;
})(typeof window!=='undefined'?window:globalThis);
