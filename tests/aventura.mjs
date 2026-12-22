// Comprueba que cada nivel de «Aventura en inglés» se puede terminar con la física real del juego:
// en cada zona se alcanzan sus tres palabras y la barrera, y desde cualquier lugar alcanzable se puede volver.
import {createRequire} from 'module';
const require=createRequire(import.meta.url);
const E=require('../juegos/aventura-ingles/engine.js');
const {LEVELS}=require('../juegos/aventura-ingles/levels.js');
const T=E.T,DT=1/120,PHASES=12;
const JUMPS=[];for(const d1 of [-1,0,1])for(const t1 of [.1,.25,.45,9])for(const d2 of (t1===9?[d1]:[-1,0,1]))JUMPS.push({kind:'jump',d1,t1,d2});
const WALKS=[];for(const d1 of [-1,1])for(const d2 of [-1,0,1])WALKS.push({kind:'walk',d1,t1:.12,d2});
const ACTIONS=[...JUMPS,...WALKS,{kind:'down'},{kind:'up'}];

function freeze(L,ph){for(const m of L.movers){m.phase=ph;const f=(1-Math.cos(2*Math.PI*ph))/2;m.x=m.px=m.x0+m.dx*f;m.y=m.py=m.y0+m.dy*f;}}
function overlapsSolid(L,p){for(let r=Math.floor(p.y/T);r<=Math.floor((p.y+p.h-.01)/T);r++)for(let c=Math.floor(p.x/T);c<=Math.floor((p.x+p.w-.01)/T);c++)if(E.solid(L,c,r))return true;return false;}
const slotX=(m,p,s)=>m.x+[4,(m.w-p.w)/2,m.w-p.w-4][s];

function simulate(L,start,act,spots,found){
 const p=E.newPlayer();p.x=start.x;p.y=start.y;p.ground=true;p.mover=start.mover??null;
 if(overlapsSolid(L,p))return null;
 let t=0,airborne=false;const ev=[];
 for(let i=0;i<480;i++){
  let inp={};
  if(act.kind==='jump'){const d=t<act.t1?act.d1:act.d2;inp={left:d<0,right:d>0,jumpPressed:i===0};}
  else if(act.kind==='walk'){const d=t<act.t1||!airborne&&t<act.t1?act.d1:act.d2;inp={left:d<0,right:d>0};if(t>=act.t1&&!airborne&&p.ground)break;}
  else if(act.kind==='down')inp={down:p.climb||t<.1};
  else if(act.kind==='up')inp={up:true};
  ev.length=0;E.step(L,p,inp,DT,ev);t+=DT;
  for(const s of spots)if(Math.abs(p.x+p.w/2-s.x)<p.w/2+18&&Math.abs(p.y+p.h/2-s.y)<p.h/2+18)found.add(s);
  if(ev.some(e=>e.type==='hazard'))return 'hazard';
  if(!p.ground||p.pipe||p.climb)airborne=true;
  if(!airborne&&t>.2&&act.kind!=='walk')return null;
  if(t>.04&&airborne&&p.ground&&!p.pipe&&!p.climb)break;
  if(i===479)return null;}
 if(!airborne&&act.kind!=='walk')return null;
 return p;}

function nodeOf(L,p,ph){if(p.mover){const i=L.movers.indexOf(p.mover);let best=0,bd=1e9;for(let s=0;s<3;s++){const d=Math.abs(slotX(p.mover,p,s)-p.x);if(d<bd){bd=d;best=s;}}return `m:${i}:${ph}:${best}`;}
 return `g:${Math.round(p.x/20)}:${Math.round(p.y+p.h)}`;}
const REP=new Map();
function stateOf(L,key){const [k,a,b,c]=key.split(':');const p=E.newPlayer();
 if(k==='g'){const r=REP.get(key);return{x:r?r.x:+a*20,y:+b-p.h};}
 const m=L.movers[+a],ph=+b/PHASES;freeze(L,ph);return{x:slotX(m,p,+c),y:m.y-p.h,mover:m,ph:+b};}
const nearMover=(L,x)=>L.movers.some(m=>x>Math.min(m.x0,m.x0+m.dx)-8*T&&x<Math.max(m.x0,m.x0+m.dx)+m.w+8*T);

function explore(L,from,leftLimit,spots){
 REP.clear();const found=new Set(),edges=new Map(),escape=new Set(),seen=new Set(),queue=[];
 const add=k=>{if(!seen.has(k)){seen.add(k);queue.push(k);}};
 const p0=E.newPlayer(),x0=from.c*T+T/2-p0.w/2,k0=`g:${Math.round(x0/20)}:${(from.r+1)*T}`;REP.set(k0,{x:x0});add(k0);
 const link=(a,b)=>{if(!edges.has(a))edges.set(a,new Set());edges.get(a).add(b);};
 while(queue.length){const key=queue.shift();
  if(key.startsWith('m:')){const [,i,k,s]=key.split(':').map(Number);for(const d of [1,PHASES-1]){const n=`m:${i}:${(k+d)%PHASES}:${s}`;link(key,n);add(n);}}
  const base=stateOf(L,key);
  const phases=key.startsWith('m:')?[base.ph]:nearMover(L,base.x)?[...Array(PHASES).keys()]:[0];
  for(const ph of phases){if(!key.startsWith('m:'))freeze(L,ph/PHASES);const st=key.startsWith('m:')?stateOf(L,key):base;
   for(const act of ACTIONS){const r=simulate(L,st,act,spots,found);if(!r)continue;if(r==='hazard'){escape.add(key);continue;}
    if(r.x+r.w/2<leftLimit)continue;const n=nodeOf(L,r,ph);if(n===key)continue;if(!REP.has(n))REP.set(n,{x:r.x});link(key,n);add(n);}}}
 return{found,edges,escape,seen};}

let fails=0,report=[];
for(const def of LEVELS){const L=E.parse(def.map);
 if(L.gates.length!==def.zones.length)throw Error(def.id+': barreras');
 for(let z=0;z<=L.gates.length;z++){
  L.gates.forEach((g,i)=>g.open=i<z);
  const from=E.spawnPoint(L,z),spots=L.spots.filter(s=>s.zone===z),left=z?L.gates[z-1].c*T:0;
  if(z<L.gates.length&&spots.length!==3){fails++;report.push(`${def.id} zona ${z+1}: ${spots.length} palabras (se esperaban 3)`);}
  const {found,edges,escape,seen}=explore(L,from,left,spots);
  const goalX=z<L.gates.length?L.gates[z].c*T:L.exit.c*T;
  const goals=[...seen].filter(k=>{if(!k.startsWith('g:'))return false;const [,x,y]=k.split(':').map(Number);return Math.abs(x*20+12-goalX)<(z<L.gates.length?3*T:T)&&y===(z<L.gates.length?(L.gates[z].r1+1)*T:(L.exit.r+1)*T);});
  if(!goals.length){fails++;report.push(`${def.id} zona ${z+1}: no se llega a ${z<L.gates.length?'la barrera':'la meta'}`);}
  for(const s of spots)if(!found.has(s)){fails++;report.push(`${def.id} zona ${z+1}: palabra inalcanzable en columna ${s.c}, fila ${s.r}`);}
  // ¿Se puede volver a la meta desde cualquier lugar alcanzable? (o perder una vida y reaparecer)
  const back=new Map();for(const [a,bs] of edges)for(const b of bs){if(!back.has(b))back.set(b,[]);back.get(b).push(a);}
  const ok=new Set([...goals,...escape]),q=[...ok];while(q.length){const k=q.shift();for(const a of back.get(k)||[])if(!ok.has(a)){ok.add(a);q.push(a);}}
  const stuck=[...seen].filter(k=>!ok.has(k));
  if(stuck.length){fails++;report.push(`${def.id} zona ${z+1}: ${stuck.length} lugares sin salida, p. ej. ${stuck.slice(0,4).join(', ')}`);}
  console.log(`${def.id} zona ${z+1}: ${seen.size} posiciones, ${found.size}/${spots.length} palabras, ${goals.length?'llega':'NO llega'}${stuck.length?', '+stuck.length+' sin salida':''}`);}}
if(fails){console.error('FAIL\n'+report.join('\n'));process.exit(1);}
console.log(`PASS: ${LEVELS.length} niveles; todas las palabras y metas se alcanzan y no hay lugares sin salida.`);
