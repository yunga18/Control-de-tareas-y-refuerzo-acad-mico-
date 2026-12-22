'use strict';
/* Camino de palabras: plataformero 2D de sinónimos y antónimos.
   En cada tramo hay tres caminos (suelo, puente medio y puente alto). Cada camino pasa por un arco con una palabra.
   Si cruzas el arco correcto, avanzas; si no, el puente se rompe y vuelves al último punto de control. */
const $=s=>document.querySelector(s);
let W=960;
const KEY='yungaCaminoPalabrasV1',H=540,FLOOR=[460,350,240],SEC=1150,GATE=640,START=560;
const LEVELS=[
 {name:'Pradera de los sinónimos',theme:0,types:['syn','syn','syn']},
 {name:'Bosque de los antónimos',theme:1,types:['ant','ant','ant']},
 {name:'Colinas del atardecer',theme:2,types:['syn','syn','syn','syn']},
 {name:'Cueva de los contrarios',theme:3,types:['ant','ant','ant','ant']},
 {name:'Río mezclado',theme:0,types:['syn','ant','syn','ant']},
 {name:'Montaña de las palabras',theme:1,types:['ant','syn','ant','syn']},
 {name:'Valle del sol',theme:2,types:['syn','ant','ant','syn','syn']},
 {name:'Cima de las estrellas',theme:3,types:['ant','syn','syn','ant','ant']}];
const THEMES=[
 {sky:['#8fd3ff','#e3f6ff'],far:'#a7c8e8',hill:'#7cc47a',hill2:'#5fae62',grass:'#58b85c',dirt:'#9a6b43',dirt2:'#87593a'},
 {sky:['#6fb7a8','#dff3e4'],far:'#7aa49a',hill:'#3f8f5a',hill2:'#2f7a4a',grass:'#4caf50',dirt:'#7b5a3a',dirt2:'#6a4c30'},
 {sky:['#ff9f7a','#ffe3b8'],far:'#d58b8b',hill:'#c9875a',hill2:'#b0704a',grass:'#8bbf4a',dirt:'#a0623c',dirt2:'#8a5232'},
 {sky:['#2b2a5a','#5b4a8f'],far:'#3e3a75',hill:'#4b3f86',hill2:'#3a3070',grass:'#6fbf73',dirt:'#5d4a7a',dirt2:'#4e3d68',night:true}];
const NAME={syn:'SINÓNIMO',ant:'ANTÓNIMO'};

/* ---------- Progreso ---------- */
let saved;try{saved=JSON.parse(localStorage.getItem(KEY));}catch{}
const progress={};LEVELS.forEach((_,i)=>{const v=saved?.['nivel-'+i];progress['nivel-'+i]=Number.isInteger(v)&&v>=0&&v<=3?v:0;});
const totalStars=()=>Object.values(progress).reduce((a,b)=>a+b,0);
function save(){try{localStorage.setItem(KEY,JSON.stringify(progress));}catch{}}

/* ---------- Sonido ---------- */
let audio=null,muted=localStorage.getItem('yungaCaminoMute')==='1';
function beep(freqs,dur=.12,type='square',vol=.06){if(muted)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const t=audio.currentTime;freqs.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t+i*dur);g.gain.exponentialRampToValueAtTime(.001,t+(i+1)*dur);o.connect(g).connect(audio.destination);o.start(t+i*dur);o.stop(t+(i+1)*dur);});}catch{}}
const SFX={jump:()=>beep([520,700],.06,'square',.04),coin:()=>beep([880,1320],.05,'triangle',.05),good:()=>beep([523,659,784,1046],.09,'triangle',.07),bad:()=>beep([300,220,150],.14,'sawtooth',.05),win:()=>beep([523,659,784,1046,784,1046],.11,'triangle',.07)};

/* ---------- Estado del juego ---------- */
let level=null,player=null,cam=0,keys={},parts=[],time=0,running=false,raf=0,lastT=0,msgTimer=0;
const canvas=$('#game'),ctx=canvas.getContext('2d');
if(!ctx.roundRect)ctx.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();};

function buildLevel(index){const L=LEVELS[index],used=new Set();
 const sections=L.types.map((type,k)=>{const c=makeChoice(type,3,used),sx=START+k*SEC,lanes=[0,1,2].sort(()=>Math.random()-.5);
  return{sx,type,word:c.word,why:c.why,correct:c.correct,gates:c.options.map((w,i)=>({word:w,lane:lanes[i],ok:w===c.correct,closed:false,flash:0})),solved:false};});
 const width=START+sections.length*SEC+700,plats=[];
 sections.forEach(s=>{plats.push({x:s.sx+170,y:FLOOR[1],w:700,lane:1},{x:s.sx+330,y:FLOOR[2],w:540,lane:2});});
 const coins=[];sections.forEach(s=>[0,1,2].forEach(l=>{for(let i=0;i<3;i++)coins.push({x:s.sx+(l===2?380:l===1?230:120)+i*60+(l===0?520:0),y:FLOOR[l]-70,got:false});}));
 return{index,L,theme:THEMES[L.theme],sections,width,plats,coins,flagX:width-260,deaths:0,coinsGot:0,checkpoint:80,done:false,
  clouds:Array.from({length:9},(_,i)=>({x:i*420+Math.random()*200,y:40+Math.random()*120,s:.6+Math.random()*.6})),
  stars:Array.from({length:60},()=>({x:Math.random()*W,y:Math.random()*300,r:Math.random()*1.6+.4}))};}
function spawn(){player={x:level.checkpoint,y:FLOOR[0]-44,w:34,h:44,vx:0,vy:0,ground:true,face:1,coyote:0,buffer:0,dying:0,rot:0,squash:1,run:0};}

/* ---------- Física ---------- */
const GRAV=1900,JUMP=720,SPEED=270;
function solidWalls(){const walls=[];for(const s of level.sections)for(const g of s.gates)if(g.closed){const fy=FLOOR[g.lane];walls.push({x:s.sx+GATE-10,y:g.lane===2?-200:fy-110,w:20,h:g.lane===2?fy+200:110});}return walls;}
function update(dt){time+=dt;const p=player;
 parts=parts.filter(q=>(q.life-=dt)>0);parts.forEach(q=>{q.vy+=(q.g??900)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot=(q.rot||0)+(q.spin||0)*dt;});
 level.clouds.forEach(c=>{c.x-=8*c.s*dt;if(c.x<-200)c.x+=3800;});
 for(const s of level.sections)for(const g of s.gates)g.flash=Math.max(0,g.flash-dt);
 if(level.done)return;
 if(p.dying){p.dying-=dt;p.vy+=GRAV*dt;p.y+=p.vy*dt;p.rot+=8*dt;if(p.dying<=0){hideMsg();spawn();}return;}
 const dir=(keys.right?1:0)-(keys.left?1:0);p.vx=dir*SPEED;if(dir)p.face=dir;
 p.coyote=p.ground?.1:Math.max(0,p.coyote-dt);p.buffer=Math.max(0,p.buffer-dt);
 if(keys.jumpPressed){p.buffer=.13;keys.jumpPressed=false;}
 if(p.buffer>0&&p.coyote>0){p.vy=-JUMP;p.ground=false;p.coyote=0;p.buffer=0;p.squash=.75;SFX.jump();}
 p.vy=Math.min(p.vy+GRAV*dt,1100);
 // movimiento horizontal con muros
 const oldX=p.x;p.x=Math.max(0,Math.min(level.width-p.w,p.x+p.vx*dt));
 for(const w of solidWalls())if(p.x<w.x+w.w&&p.x+p.w>w.x&&p.y<w.y+w.h&&p.y+p.h>w.y)p.x=oldX<w.x?w.x-p.w:w.x+w.w;
 // vertical: suelo y plataformas de un solo sentido
 const oldBottom=p.y+p.h;p.y+=p.vy*dt;const wasGround=p.ground;p.ground=false;
 if(p.vy>=0){const floors=[{x:0,y:FLOOR[0],w:level.width},...level.plats];for(const f of floors)if(p.x+p.w>f.x+4&&p.x<f.x+f.w-4&&oldBottom<=f.y+1&&p.y+p.h>=f.y){p.y=f.y-p.h;p.vy=0;p.ground=true;}}
 if(p.ground&&!wasGround){p.squash=1.25;dust(p.x+p.w/2,p.y+p.h);}
 p.squash+=(1-p.squash)*Math.min(1,dt*12);if(p.ground&&dir)p.run+=dt*14;
 // monedas
 for(const c of level.coins)if(!c.got&&Math.abs(c.x-(p.x+p.w/2))<26&&Math.abs(c.y-(p.y+p.h/2))<34){c.got=true;level.coinsGot++;$('#hud-coins').textContent=level.coinsGot;SFX.coin();burst(c.x,c.y,'#ffd54a',6);}
 // arcos de palabras
 const cx=p.x+p.w/2,feet=p.y+p.h,lane=feet>405?0:feet>295?1:2;
 for(const s of level.sections){if(s.solved)continue;const gx=s.sx+GATE;
  if(cx>=gx&&cx-p.vx*dt<gx){const g=s.gates.find(g=>g.lane===lane);if(!g||g.closed)continue;
   if(g.ok){s.solved=true;g.flash=1.2;level.checkpoint=s.sx+SEC-60;SFX.good();burst(gx,FLOOR[lane]-60,'#ffd54a',26);burst(gx,FLOOR[lane]-60,'#7ee08a',16);showMsg(`<b>¡Correcto!</b> ${s.why(g.word)}`,'good');msgTimer=2.6;updateHud();}
   else{g.closed=true;g.flash=1.2;level.deaths++;SFX.bad();crumble(cx,feet);p.dying=1.9;p.vy=-380;p.vx=0;showMsg(`<b>¡Oh, no! El puente se rompió.</b> ${s.why(g.word)} Busca un <b>${NAME[s.type].toLowerCase()}</b> de «${s.word}».`,'bad');updateHud();}}}
 // meta
 if(!level.done&&p.x+p.w>level.flagX&&level.sections.every(s=>s.solved))finishLevel();
 if(msgTimer>0&&(msgTimer-=dt)<=0)hideMsg();
 cam+=(Math.max(0,Math.min(level.width-W,p.x-W*.38))-cam)*Math.min(1,dt*8);}

/* ---------- Partículas ---------- */
function burst(x,y,color,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=120+Math.random()*260;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,life:.7+Math.random()*.5,color,size:3+Math.random()*4,g:500,star:Math.random()<.4});}}
function dust(x,y){for(let i=0;i<6;i++)parts.push({x:x+(Math.random()-.5)*20,y,vx:(Math.random()-.5)*120,vy:-Math.random()*90,life:.35,color:'rgba(255,255,255,.8)',size:3+Math.random()*3,g:200});}
function crumble(x,y){for(let i=0;i<18;i++)parts.push({x:x+(Math.random()-.5)*60,y:y+Math.random()*10,vx:(Math.random()-.5)*160,vy:-Math.random()*200,life:1.4,color:i%2?'#8a5a34':'#b07a48',size:6+Math.random()*8,g:1400,spin:(Math.random()-.5)*10,rect:true});}

/* ---------- Dibujo ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function draw(){const T=level.theme;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,T.sky[0]);g.addColorStop(1,T.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(T.night)level.stars.forEach(s=>{ctx.globalAlpha=.5+.5*Math.sin(time*2+s.x);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.fill();});ctx.globalAlpha=1;
 // sol o luna
 ctx.fillStyle=T.night?'#f4f1d0':'rgba(255,240,170,.95)';ctx.beginPath();ctx.arc(W-150-cam*.02,95,T.night?34:42,0,7);ctx.fill();
 // montañas lejanas
 ctx.fillStyle=T.far;ctx.beginPath();ctx.moveTo(0,H);for(let x=-200;x<=W+200;x+=160){const wx=x-((cam*.15)%160);ctx.lineTo(wx,330-((Math.floor((x+cam*.15)/160)*37)%90));ctx.lineTo(wx+80,390);}ctx.lineTo(W,H);ctx.fill();
 // nubes
 ctx.fillStyle='rgba(255,255,255,.85)';level.clouds.forEach(c=>{const x=((c.x-cam*.3)%3800+3800)%3800-200;cloud(x,c.y,c.s);});
 // colinas
 [[T.hill,.45,380,40],[T.hill2,.65,415,28]].forEach(([col,par,base,amp])=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=16)ctx.lineTo(x,base-amp*Math.sin((x+cam*par)/130)-amp*.5*Math.sin((x+cam*par)/57));ctx.lineTo(W,H);ctx.fill();});
 ctx.save();ctx.translate(-Math.round(cam),0);
 // suelo
 const x0=Math.floor(cam/40)*40;ctx.fillStyle=T.dirt;ctx.fillRect(x0-40,FLOOR[0],W+80,H-FLOOR[0]);ctx.fillStyle=T.dirt2;for(let x=x0-40;x<cam+W+40;x+=40)for(let y=FLOOR[0]+26;y<H;y+=28){ctx.beginPath();ctx.arc(x+((y/28)%2)*20+10,y,4,0,7);ctx.fill();}
 ctx.fillStyle=T.grass;ctx.fillRect(x0-40,FLOOR[0],W+80,12);for(let x=x0-40;x<cam+W+40;x+=14){ctx.beginPath();ctx.moveTo(x,FLOOR[0]);ctx.lineTo(x+7,FLOOR[0]-7-3*Math.sin(x+time*3));ctx.lineTo(x+14,FLOOR[0]);ctx.fill();}
 // cartel de inicio
 sign(40,FLOOR[0],['¡A correr!','← → para moverte','Espacio para saltar']);
 level.plats.forEach(p=>{if(p.x>cam+W||p.x+p.w<cam)return;rr(p.x,p.y,p.w,18,7);ctx.fillStyle='#a8743f';ctx.fill();ctx.fillStyle='#8a5a30';for(let x=p.x+30;x<p.x+p.w-10;x+=34)ctx.fillRect(x,p.y+3,3,13);rr(p.x,p.y-4,p.w,8,4);ctx.fillStyle=T.grass;ctx.fill();});
 level.sections.forEach(drawSection);
 // monedas
 level.coins.forEach(c=>{if(c.got||c.x<cam-30||c.x>cam+W+30)return;const s=Math.abs(Math.cos(time*3+c.x));ctx.fillStyle='#ffd54a';ctx.strokeStyle='#e0a800';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(c.x,c.y+Math.sin(time*4+c.x)*3,9*s+2,11,0,0,7);ctx.fill();ctx.stroke();});
 // meta
 const fx=level.flagX;ctx.fillStyle='#ddd';ctx.fillRect(fx,FLOOR[0]-200,6,200);const open=level.sections.every(s=>s.solved);ctx.fillStyle=open?'#d42c49':'#9aa6b8';ctx.beginPath();ctx.moveTo(fx+6,FLOOR[0]-198);for(let i=0;i<=8;i++)ctx.lineTo(fx+6+i*9,FLOOR[0]-198+Math.sin(time*6+i)*4);ctx.lineTo(fx+78,FLOOR[0]-150);for(let i=8;i>=0;i--)ctx.lineTo(fx+6+i*9,FLOOR[0]-150+Math.sin(time*6+i)*4);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 22px system-ui';ctx.fillText(open?'★':'🔒',fx+30,FLOOR[0]-166);
 drawPlayer();
 parts.forEach(q=>{ctx.globalAlpha=Math.min(1,q.life*2);ctx.fillStyle=q.color;if(q.rect){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.fillRect(-q.size/2,-q.size/2,q.size,q.size*.6);ctx.restore();}else if(q.star)star(q.x,q.y,q.size*1.4);else{ctx.beginPath();ctx.arc(q.x,q.y,q.size,0,7);ctx.fill();}});ctx.globalAlpha=1;
 ctx.restore();}
function cloud(x,y,s){ctx.beginPath();ctx.arc(x,y,26*s,0,7);ctx.arc(x+28*s,y-12*s,32*s,0,7);ctx.arc(x+62*s,y,26*s,0,7);ctx.rect(x,y,62*s,26*s);ctx.fill();}
function star(x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rad=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad);}ctx.fill();}
function sign(x,y,lines,big){const w=big?250:190,h=lines.length*22+18;ctx.fillStyle='#7a4f2a';ctx.fillRect(x+w/2-4,y-40,8,40);rr(x,y-40-h,w,h,8);ctx.fillStyle='#f3dfb5';ctx.fill();ctx.strokeStyle='#a8743f';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#4a2f17';ctx.textAlign='center';lines.forEach((l,i)=>{ctx.font=(i===0?'bold ':'')+(big&&i===1?'bold 22px ':'15px ')+'system-ui';if(i===0)ctx.font='bold 15px system-ui';ctx.fillText(l,x+w/2,y-40-h+26+i*22);});ctx.textAlign='left';}
function drawSection(s){if(s.sx>cam+W+200||s.sx+SEC<cam-200)return;
 sign(s.sx-215,FLOOR[0],[`Busca un ${NAME[s.type]}`,`de «${s.word}»`,s.solved?'✔ ¡Logrado!':'Elige tu camino →'],true);
 const gx=s.sx+GATE;s.gates.forEach(g=>{const fy=FLOOR[g.lane],top=fy-108,glow=g.flash>0?g.flash:0,col=g.closed?'#c5506b':s.solved&&g.ok?'#3fae5a':'#6b4a2b';
  ctx.fillStyle=col;ctx.fillRect(gx-34,top,10,108);ctx.fillRect(gx+24,top,10,108);rr(gx-40,top-6,80,14,6);ctx.fill();
  if(glow){ctx.globalAlpha=glow*.5;ctx.fillStyle=g.ok?'#fff6a8':'#ff8a8a';ctx.fillRect(gx-24,top+8,48,100);ctx.globalAlpha=1;}
  if(g.closed){ctx.strokeStyle='#8e2b40';ctx.lineWidth=5;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(gx-20+i*13,top+10);ctx.lineTo(gx-20+i*13,fy);ctx.stroke();}}
  // cartel con la palabra
  ctx.font='bold 18px system-ui';const tw=Math.max(92,ctx.measureText(g.word).width+24),by=top+10+Math.sin(time*2+g.lane)*1.5;ctx.strokeStyle='#5a3d22';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx-tw/2+12,top+2);ctx.lineTo(gx-tw/2+12,by);ctx.moveTo(gx+tw/2-12,top+2);ctx.lineTo(gx+tw/2-12,by);ctx.stroke();
  rr(gx-tw/2,by,tw,32,9);ctx.fillStyle=g.closed?'#ffe1e7':s.solved&&g.ok?'#d9f5dc':'#fffaf0';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=col;ctx.stroke();
  ctx.fillStyle=g.closed?'#a3304a':'#2b2118';ctx.textAlign='center';ctx.fillText(g.closed?'✗ '+g.word:g.word,gx,by+22);ctx.textAlign='left';});}
function drawPlayer(){const p=player;if(!p)return;const cx=p.x+p.w/2,by=p.y+p.h;ctx.save();ctx.translate(cx,by);if(p.dying)ctx.rotate(p.rot);
 const sx=1/Math.sqrt(p.squash),sy=p.squash;ctx.scale(sx,sy);const bob=p.ground&&p.vx?Math.abs(Math.sin(p.run))*3:0;
 // bufanda
 ctx.strokeStyle='#d42c49';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-4*p.face,-30-bob);ctx.quadraticCurveTo(-22*p.face,-34-bob+Math.sin(time*12)*4,-30*p.face,-24-bob+Math.sin(time*10)*5);ctx.stroke();
 // piernas
 ctx.fillStyle='#0b2a5e';const l=p.ground&&p.vx?Math.sin(p.run)*6:0;rr(-12+l,-10,9,10,3);ctx.fill();rr(3-l,-10,9,10,3);ctx.fill();
 // cuerpo
 rr(-17,-44-bob,34,36,14);ctx.fillStyle='#1f5fbf';ctx.fill();rr(-17,-44-bob,34,12,8);ctx.fillStyle='#2f74d8';ctx.fill();
 // ojos
 ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(4*p.face-5,-30-bob,5,6,0,0,7);ctx.ellipse(4*p.face+7,-30-bob,5,6,0,0,7);ctx.fill();
 ctx.fillStyle='#14213d';if(p.dying){ctx.font='bold 9px system-ui';ctx.fillText('x',4*p.face-8,-27-bob);ctx.fillText('x',4*p.face+4,-27-bob);}else{ctx.beginPath();ctx.arc(4*p.face-5+p.face*2,-29-bob,2.4,0,7);ctx.arc(4*p.face+7+p.face*2,-29-bob,2.4,0,7);ctx.fill();}
 ctx.fillStyle='#ffb3c1';ctx.beginPath();ctx.arc(4*p.face-10,-21-bob,3,0,7);ctx.arc(4*p.face+12,-21-bob,3,0,7);ctx.fill();
 ctx.restore();}

/* ---------- Bucle, interfaz y pantallas ---------- */
function loop(t){const dt=Math.min(.033,(t-lastT)/1000||0);lastT=t;if(running){update(dt);draw();}raf=requestAnimationFrame(loop);}
function resize(){const r=Math.min(2,window.devicePixelRatio||1);W=PlatformFS.viewWidth(960,H);canvas.width=W*r;canvas.height=H*r;ctx.setTransform(r,0,0,r,0,0);if(level)draw();}
function updateHud(){if(!level)return;const s=level.sections.find(x=>!x.solved);
 $('#hud-level').textContent=`Nivel ${level.index+1} · ${level.L.name}`;
 $('#hud-goal').innerHTML=s?`Busca un <b>${NAME[s.type]}</b> de <b class="goal-word">«${s.word}»</b>`:'¡Llega a la bandera! 🚩';
 $('#hud-dots').innerHTML=level.sections.map(x=>`<i class="${x.solved?'on':''}"></i>`).join('');
 $('#hud-falls').textContent=level.deaths;$('#hud-coins').textContent=level.coinsGot;}
function showMsg(html,tone){const m=$('#msg');m.innerHTML=html;m.className='msg '+tone;m.hidden=false;}
function hideMsg(){$('#msg').hidden=true;}
function startLevel(i){level=buildLevel(i);spawn();cam=0;parts=[];keys={};$('#menu').hidden=true;$('#play').hidden=false;$('#result').hidden=true;hideMsg();updateHud();running=true;canvas.focus({preventScroll:true});
 window.scrollTo(0,$('#play').offsetTop-10);}
function finishLevel(){level.done=true;const stars=level.deaths===0?3:level.deaths<=2?2:1,k='nivel-'+level.index;progress[k]=Math.max(progress[k],stars);save();SFX.win();
 for(let i=0;i<5;i++)setTimeout(()=>level&&burst(player.x+(Math.random()-.5)*200,player.y-80-Math.random()*80,['#ffd54a','#7ee08a','#ff8fb1','#8fd3ff'][i%4],22),i*180);
 $('#stars').textContent='★ '+totalStars();const next=level.index+1<LEVELS.length;
 $('#result').innerHTML=`<div class="result-card"><span class="eyebrow">NIVEL ${level.index+1} COMPLETADO</span><h2>${stars===3?'¡Perfecto!':stars===2?'¡Muy bien!':'¡Lo lograste!'}</h2><div class="big-stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p>${level.sections.length} caminos correctos · ${level.deaths} ${level.deaths===1?'caída':'caídas'} · ${level.coinsGot} monedas</p><p class="tiny">Las palabras de este nivel: ${level.sections.map(s=>`«${s.word}» → «${s.correct}» (${s.type==='syn'?'sinónimo':'antónimo'})`).join(' · ')}</p><div class="actions"><button class="secondary" id="r-again">Repetir</button>${next?'<button class="primary" id="r-next">Siguiente nivel →</button>':''}<button class="secondary" id="r-menu">Ver niveles</button></div></div>`;
 setTimeout(()=>{$('#result').hidden=false;$('#r-again').onclick=()=>startLevel(level.index);$('#r-menu').onclick=menu;$('#r-next')?.addEventListener('click',()=>startLevel(level.index+1));($('#r-next')||$('#r-again')).focus();},900);}
function menu(){running=false;level=null;if(PlatformFS.isOn())PlatformFS.exit();$('#play').hidden=true;$('#menu').hidden=false;$('#stars').textContent='★ '+totalStars();
 $('#levels').innerHTML=LEVELS.map((L,i)=>{const s=progress['nivel-'+i],kinds=[...new Set(L.types)].map(t=>t==='syn'?'Sinónimos':'Antónimos').join(' y ');return `<button class="level lvl-theme-${L.theme}" data-level="${i}"><small>NIVEL ${i+1} · ${kinds}</small><b>${L.name}</b><small>${L.types.length} caminos · ${s?'★'.repeat(s)+'☆'.repeat(3-s):'Por descubrir →'}</small></button>`;}).join('');
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>startLevel(+b.dataset.level));}

/* ---------- Controles ---------- */
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump'};
addEventListener('keydown',e=>{if(!running)return;const k=KEYMAP[e.code];if(!k)return;e.preventDefault();if(k==='jump'&&!keys.jump)keys.jumpPressed=true;keys[k]=true;});
addEventListener('keyup',e=>{const k=KEYMAP[e.code];if(k)keys[k]=false;});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;const on=e=>{e.preventDefault();if(k==='jump'&&!keys.jump)keys.jumpPressed=true;keys[k]=true;b.classList.add('down');},off=e=>{e.preventDefault();keys[k]=false;b.classList.remove('down');};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);b.addEventListener('contextmenu',e=>e.preventDefault());});
$('#btn-menu').onclick=menu;$('#home').onclick=menu;
$('#btn-sound').onclick=()=>{muted=!muted;localStorage.setItem('yungaCaminoMute',muted?'1':'0');$('#btn-sound').textContent=muted?'🔇':'🔊';};$('#btn-sound').textContent=muted?'🔇':'🔊';
$('#btn-restart').onclick=()=>level&&startLevel(level.index);
document.addEventListener('visibilitychange',()=>{keys={};});
addEventListener('resize',resize);PlatformFS.init(resize);
document.querySelector('[data-tool-menu]').onclick=()=>menu();document.querySelector('[data-tool-restart]').onclick=()=>document.querySelector('#btn-restart').click();
menu();raf=requestAnimationFrame(loop);
const urlLevel=+new URLSearchParams(location.search).get('nivel');if(urlLevel>=1&&urlLevel<=LEVELS.length)startLevel(urlLevel-1);
