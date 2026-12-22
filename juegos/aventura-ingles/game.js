'use strict';
/* Aventura en inglés: plataformero para practicar el verbo «to be» y las comidas.
   Física y mapas: engine.js y levels.js · Palabras: ../ingles/data.js */
(()=>{
const {T}=AdvEngine,LEVELS=AdvLevels.LEVELS;
let W=960;
const KEY='yungaAventuraInglesV1',MUTE='yungaAventuraMute',H=540,STEP=1/120,MAX_HEARTS=5;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=h=>String(h).replace(/<[^>]+>/g,'');
let progress=load(),muted=localStorage.getItem(MUTE)==='1',audio=null;
function load(){let v;try{v=JSON.parse(localStorage.getItem(KEY));}catch{}const p={};LEVELS.forEach(l=>p[l.id]=Number.isInteger(v?.[l.id])&&v[l.id]>=0&&v[l.id]<=3?v[l.id]:0);return p;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(progress));return true;}catch{return false;}}
const totalStars=()=>Object.values(progress).reduce((a,b)=>a+b,0);
function beep(freqs,dur=.1,type='square',vol=.05){if(muted)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const t=audio.currentTime;freqs.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t+i*dur);g.gain.exponentialRampToValueAtTime(.001,t+(i+1)*dur);o.connect(g).connect(audio.destination);o.start(t+i*dur);o.stop(t+(i+1)*dur);});}catch{}}
const SFX={jump:()=>beep([520,700],.06),coin:()=>beep([988,1319],.06,'square',.04),good:()=>beep([523,659,784,1047],.09),bad:()=>beep([300,200],.15,'sawtooth',.05),hurt:()=>beep([220,150],.12,'sawtooth',.05),spring:()=>beep([400,800,1200],.05),pipe:()=>beep([600,400,300,200],.05,'triangle',.06),stomp:()=>beep([300,600],.06),gate:()=>beep([392,523,659],.12,'triangle',.06),win:()=>beep([523,659,784,1047,1319],.12)};
const speak=t=>{if(!muted&&typeof sayEn==='function')sayEn(t);};

/* ---------- Misiones: qué palabra abre cada barrera ---------- */
const RULE='Recuerda: I → am · he, she, it → is · you, we, they → are.';
function makeMissions(def,n){const used=new Set(),list=[];for(let k=0;k<n;k++)list.push(mission(def,used,k));return list;}
function fresh(pool,used,key){const left=pool.filter(x=>!used.has(key(x)));const x=pickE(left.length?left:pool);used.add(key(x));return x;}
function mission(def,used,k){
 if(def.kind==='be'){const x=fresh(BE_SENTENCES,used,x=>x.s+x.r);return{html:`${esc(x.s)} <u>?</u> ${esc(x.r)}.`,sign:`${x.s} ___ ${x.r}.`,hint:x.es,hear:`${x.s} ... ${x.r}.`,rule:RULE,say:beFull(x),answer:beFull(x),options:shuffleE(['am','is','are']).map(v=>({label:v,ok:v===x.v})),why:beWhy(x)};}
 if(def.kind==='beNegQ'){if(k%2===0){const x=fresh(BE_SENTENCES,used,x=>x.s+x.r);return{html:`${esc(x.s)} <u>?</u> not ${esc(x.r)}.`,sign:`${x.s} ___ not ${x.r}.`,hint:x.esn,hear:`${x.s} ... not ${x.r}.`,rule:RULE,say:beNeg(x,false),answer:`${beNeg(x,false)} = ${beNeg(x,true)}`,options:shuffleE(['am','is','are']).map(v=>({label:v,ok:v===x.v})),why:beWhy(x)};}
  const q=fresh(BE_QUESTIONS,used,q=>q.s+q.r),text=`${q.v} ${q.s} ${q.r}?`;return{html:`<u>?</u> ${esc(q.s)} ${esc(q.r)}?`,sign:`___ ${q.s} ${q.r}?`,hint:q.es,hear:`... ${q.s} ${q.r}?`,rule:'En las preguntas, Am, Is o Are va primero: Am I…? · Is he/she/it…? · Are you/we/they…?',say:text,answer:text,options:shuffleE(['Am','Is','Are']).map(v=>({label:v,ok:v===q.v})),why:`En las preguntas el verbo va primero. Con <b>${q.s}</b> se usa <b>${q.v.toLowerCase()}</b>.`};}
 if(def.kind==='beSubject'){const x=fresh(BE_SENTENCES.filter(x=>!x.p),used,x=>x.s+x.r);return{html:`<u>?</u> ${esc(x.v)} ${esc(x.r)}.`,sign:`___ ${x.v} ${x.r}.`,hint:x.es,hear:`... ${x.v} ${x.r}.`,rule:RULE,say:beFull(x),answer:beFull(x),options:beSubjectOptions(x).map(s=>({label:s,ok:s===x.s})),why:x.v==='am'?'Solo <b>I</b> va con <b>am</b>.':x.v==='is'?'<b>is</b> va con he, she o it.':'<b>are</b> va con you, we o they.'};}
 const {ans,options}=foodOptions(def.cat,3,used);
 const opt=options.map(f=>({label:def.kind==='foodPic'?f.e:f.en,emoji:def.kind==='foodPic',ok:f===ans,food:f}));
 if(def.kind==='foodPic')return{html:`Find: <b>${esc(ans.en)}</b>`,sign:`Find: ${ans.en}`,hint:'Atrapa el dibujo correcto',hear:ans.en,say:ans.en,answer:`${ans.e} ${ans.en} = ${ans.es}`,options:opt,why:`<b>${esc(ans.en)}</b> = ${ans.e} ${esc(ans.es)}.`};
 if(def.kind==='foodWord')return{html:`What is it? <span class="hud-emoji">${ans.e}</span>`,sign:`What is it?`,signEmoji:ans.e,hint:'Atrapa su nombre en inglés',say:ans.en,answer:`${ans.e} ${ans.en} = ${ans.es}`,options:opt,why:`${ans.e} = <b>${esc(ans.en)}</b> (${esc(ans.es)}).`};
 return{html:`¿Cómo se dice <b>«${esc(ans.es)}»</b>?`,sign:`${ans.es} = ?`,hint:'Atrapa la palabra en inglés',say:ans.en,answer:`${ans.es} = ${ans.en} ${ans.e}`,options:opt,why:`«${esc(ans.es)}» = <b>${esc(ans.en)}</b> ${ans.e}.`};}

/* ---------- Estado del juego ---------- */
const canvas=$('#game'),ctx=canvas.getContext('2d');
if(!ctx.roundRect)ctx.roundRect=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();};
let G=null,running=false,last=0,acc=0,raf=0;
const keys={left:false,right:false,up:false,down:false},edge={jump:false,up:false};

function startLevel(i){const def=LEVELS[i],L=AdvEngine.parse(def.map),missions=makeMissions(def,L.gates.length);
 const tokens=[];missions.forEach((m,z)=>{const spots=shuffleE(L.spots.filter(s=>s.zone===z));m.options.forEach((o,j)=>{const s=spots[j];if(s)tokens.push({...o,x:s.x,y:s.y,zone:z,alive:true,t:Math.random()*6});});});
 const p=AdvEngine.newPlayer();AdvEngine.placeAt(p,L.start.c,L.start.r);
 G={i,def,L,missions,tokens,p,zone:0,hearts:3,coins:0,errors:0,falls:0,particles:[],cam:{x:0,y:0},fade:0,respawn:0,done:false,over:false,time:0,shake:0,learned:[]};
 snapCam();$('#menu').hidden=true;$('#play').hidden=false;$('#result').hidden=true;$('#msg').hidden=true;
 hud();showMsg(`<b>${esc(def.name)}</b>${esc(def.intro)} Explora: hay tres palabras escondidas en cada zona.`,'info',5200);
 history.replaceState(null,'',`?nivel=${def.id}`);resume();canvas.focus({preventScroll:true});}

function hud(){const g=G,m=g.missions[g.zone];
 $('#hud-level').textContent=`${g.def.world==='tobe'?'To be':'Food'} · ${g.def.name}`;
 $('#hud-hearts').innerHTML=Array.from({length:Math.max(3,g.hearts)},(_,k)=>k<g.hearts?'❤️':'🤍').join('');
 $('#hud-coins').textContent=g.coins;$('#hud-errors').textContent=g.errors;
 $('#hud-dots').innerHTML=g.missions.map((_,k)=>`<i class="${k<g.zone?'on':k===g.zone?'now':''}"></i>`).join('')+'<i class="flag">🏁</i>';
 $('#hud-goal').innerHTML=m?`<span class="goal-text">${m.html}</span>${m.hear?' '+speakBtn(m.hear,'Escuchar'):''}<small>${esc(m.hint)}</small>`:'<span class="goal-text">¡Barreras abiertas! Corre hasta la bandera 🏁</span>';}

let msgTimer;function showMsg(html,kind,ms=4200){const el=$('#msg');el.innerHTML=html;el.className='msg '+kind;el.hidden=false;clearTimeout(msgTimer);msgTimer=setTimeout(()=>el.hidden=true,ms);}

/* ---------- Bucle ---------- */
function resume(){if(running)return;running=true;last=performance.now();acc=0;raf=requestAnimationFrame(frame);}
function pause(){running=false;cancelAnimationFrame(raf);}
function frame(now){if(!running)return;const dt=Math.min(.05,(now-last)/1000);last=now;acc+=dt;let first=true;
 while(acc>=STEP){update(STEP,first);first=false;acc-=STEP;}draw();raf=requestAnimationFrame(frame);}

function input(first){const p=G.p,ladder=AdvEngine.ladderAt(G.L,p);
 const inp={left:keys.left,right:keys.right,up:keys.up,down:keys.down,jumpPressed:false};
 if(first){if(edge.jump)inp.jumpPressed=true;if(edge.up&&!ladder&&!p.climb)inp.jumpPressed=true;edge.jump=edge.up=false;}
 if(!ladder&&!p.climb)inp.up=false;return inp;}

function update(dt,first){const g=G;if(!g||g.done||g.over)return;g.time+=dt;g.shake=Math.max(0,g.shake-dt);
 const L=g.L,p=g.p,ev=[];AdvEngine.updateMovers(L,dt);AdvEngine.updateCrumbles(L,dt);AdvEngine.updateEnemies(L,dt);
 for(const gt of L.gates)if(gt.open)gt.anim=Math.min(1,gt.anim+dt*1.4);
 if(g.respawn>0){g.respawn-=dt;if(g.respawn<=0){const s=AdvEngine.spawnPoint(L,g.zone);AdvEngine.placeAt(p,s.c,s.r);p.inv=1.2;snapCam();}updateParticles(dt);return;}
 const inp=input(first);AdvEngine.step(L,p,inp,dt,ev);
 for(const e of ev){if(e.type==='jump')SFX.jump();if(e.type==='spring'){SFX.spring();burst(p.x+p.w/2,p.y+p.h,'#ffd54a',6);}if(e.type==='pipe')SFX.pipe();if(e.type==='hazard'){hurt(true,e.water?'¡Al agua! 💦':e.fall?'¡Te caíste!':'¡Cuidado con los pinchos!');return;}}
 if(!p.pipe){
  for(const c of L.coins)if(!c.got&&Math.abs(p.x+p.w/2-c.x)<22&&Math.abs(p.y+p.h/2-c.y)<26){c.got=true;g.coins++;SFX.coin();burst(c.x,c.y,'#ffd54a',5);if(g.coins%25===0&&g.hearts<MAX_HEARTS){g.hearts++;showMsg('<b>¡25 monedas!</b>Ganaste un corazón ❤️','good',2500);}hud();}
  for(const e of L.enemies)if(e.alive&&AdvEngine.overlap(p,e)){if(p.vy>0&&p.y+p.h-p.vy*STEP<=e.y+10){e.alive=false;p.vy=-AdvEngine.PH.stomp;p.ground=false;SFX.stomp();burst(e.x+e.w/2,e.y+e.h/2,'#9b6cff',8);}else if(p.inv<=0){p.vx=(p.x<e.x?-1:1)*320;p.vy=-380;p.ground=false;p.mover=null;p.climb=false;hurt(false,'¡Un guardia te tocó! Salta encima de ellos.');}}
  for(const t of g.tokens)if(t.alive&&t.zone===g.zone&&Math.abs(p.x+p.w/2-t.x)<p.w/2+20&&Math.abs(p.y+p.h/2-t.y)<p.h/2+20)takeToken(t);
  const ex=L.exit;if(g.zone>=g.missions.length&&p.x+p.w>ex.c*T+8&&p.x<ex.c*T+T-8&&p.y+p.h>ex.r*T-40)win();}
 updateParticles(dt);updateCam(dt);}

function takeToken(t){const g=G,m=g.missions[t.zone];t.alive=false;
 if(t.ok){SFX.good();burst(t.x,t.y,'#3fae5a',18);g.learned.push({text:m.answer,say:m.say});
  for(const o of g.tokens)if(o.zone===t.zone&&o.alive){o.alive=false;burst(o.x,o.y,'#cbd5e1',6);}
  g.L.gates[t.zone].open=true;g.zone++;setTimeout(()=>SFX.gate(),350);
  showMsg(`<b>¡Correcto! ✨ ${esc(m.answer)}</b>${m.why} La barrera se abrió. ${g.zone<g.missions.length?'¡Sigue a la siguiente zona!':'¡Ahora corre a la bandera! 🏁'}`,'good',5200);speak(m.say);hud();}
 else{g.errors++;SFX.bad();burst(t.x,t.y,'#e0566f',12);g.hearts--;g.p.inv=1.2;g.shake=.25;
  showMsg(`<b>«${esc(t.food?t.food.en:t.label)}» no es la respuesta. 💔</b>${t.food?`${t.food.e} ${esc(t.food.en)} = ${esc(t.food.es)}. `:''}${m.rule?esc(m.rule)+' ':''}Busca otra palabra.`,'bad',5600);
  hud();if(g.hearts<=0)gameOver();}}
function hurt(respawn,text){const g=G;if(!respawn&&g.p.inv>0)return;g.hearts--;g.falls++;g.shake=.3;SFX.hurt();burst(g.p.x+g.p.w/2,g.p.y+g.p.h/2,'#e0566f',10);hud();
 if(g.hearts<=0){gameOver();return;}
 if(respawn){g.respawn=.8;showMsg(`<b>${text}</b>Vuelves al inicio de la zona. Te quedan ${g.hearts} ${g.hearts===1?'corazón':'corazones'}.`,'bad',3000);}
 else{g.p.inv=1.3;showMsg(`<b>${text}</b>Te quedan ${g.hearts} ${g.hearts===1?'corazón':'corazones'}.`,'bad',2600);}}
function gameOver(){const g=G;g.over=true;SFX.hurt();setTimeout(()=>{pause();$('#result').innerHTML=`<div class="result-card"><span class="eyebrow">${esc(g.def.name.toUpperCase())}</span><h2>¡Te quedaste sin corazones! 💔</h2><p>No pasa nada: cada intento te ayuda a aprender. Recuerda leer la oración con calma antes de atrapar una palabra.</p>${g.learned.length?`<p class="tiny">Ya aprendiste: ${g.learned.map(a=>esc(a.text)).join(' · ')}</p>`:''}<div class="actions"><button class="primary" id="r-again">↺ Intentar de nuevo</button><button class="secondary" id="r-menu">Ver niveles</button></div></div>`;$('#result').hidden=false;$('#r-again').onclick=()=>startLevel(g.i);$('#r-menu').onclick=menu;$('#r-again').focus();},700);}
function win(){const g=G;g.done=true;SFX.win();const stars=g.errors===0?3:g.errors===1?2:1,before=progress[g.def.id];progress[g.def.id]=Math.max(before,stars);const ok=save();$('#stars').textContent='★ '+totalStars();
 for(let k=0;k<30;k++)burst(g.p.x,g.p.y,['#ffd54a','#3fae5a','#4aa3ff','#ff7aa8'][k%4],1);
 const next=g.i+1<LEVELS.length?g.i+1:null;
 setTimeout(()=>{pause();$('#result').innerHTML=`<div class="result-card"><span class="eyebrow">NIVEL COMPLETADO</span><h2>${stars===3?'Excellent! 🌟':stars===2?'Very good! 👏':'Good job! 👍'}</h2><div class="big-stars" aria-label="${stars} de 3 estrellas">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p>${g.errors===0?'Abriste todas las barreras sin equivocarte.':`Palabras equivocadas: ${g.errors}. Repite el nivel para conseguir más estrellas.`} 🪙 ${g.coins} monedas.</p><div class="learned"><b>Lo que aprendiste:</b><ul>${g.learned.map(a=>`<li>${esc(a.text)} ${speakBtn(a.say)}</li>`).join('')}</ul></div>${ok?'':'<p class="tiny">Este navegador no permitió guardar el resultado.</p>'}<div class="actions"><button class="secondary" id="r-again">↺ Repetir</button>${next!==null?`<button class="primary" id="r-next">Siguiente nivel →</button>`:''}<button class="secondary" id="r-menu">Ver niveles</button></div></div>`;
  $('#result').hidden=false;$('#r-again').onclick=()=>startLevel(g.i);$('#r-menu').onclick=menu;$('#r-next')?.addEventListener('click',()=>startLevel(next));($('#r-next')||$('#r-again')).focus();},900);}

/* ---------- Cámara y partículas ---------- */
function snapCam(){const g=G,p=g.p;g.cam.x=clamp(p.x+p.w/2-W*.42,0,g.L.w*T-W);g.cam.y=clamp(p.y-H*.55,0,g.L.h*T-H);}
function updateCam(dt){const g=G,p=g.p,tx=clamp(p.x+p.w/2-W*.42+p.face*40,0,g.L.w*T-W),ty=clamp(p.y-H*.5,0,g.L.h*T-H);g.cam.x+=(tx-g.cam.x)*Math.min(1,dt*6);g.cam.y+=(ty-g.cam.y)*Math.min(1,dt*5);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function burst(x,y,color,n){for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,s=80+Math.random()*220;G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,life:.7+Math.random()*.4,color,size:3+Math.random()*4});}}
function updateParticles(dt){const ps=G.particles;for(const q of ps){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=900*dt;q.life-=dt;}G.particles=ps.filter(q=>q.life>0);}

/* ---------- Dibujo ---------- */
const THEMES={
 park:{sky:['#79c6ff','#dff3ff'],far:'#a9dc8f',near:'#79c466',top:'#5cb85c',dirt:'#9b6a3c',dirt2:'#87592f',brick:'#c2603d',plank:'#b9824a',enemy:'#8e5cd9',deco:'trees'},
 city:{sky:['#ff9c78','#ffe3bd'],far:'#d99a8e',near:'#9a7392',top:'#9aa0aa',dirt:'#646a78',dirt2:'#555a67',brick:'#a8553a',plank:'#8b6b4a',enemy:'#3f8fd1',deco:'buildings'},
 night:{sky:['#141a3f','#3c4190'],far:'#2c3068',near:'#212452',top:'#8790b3',dirt:'#4a4f6e',dirt2:'#3e4262',brick:'#66628a',plank:'#7a6650',enemy:'#57c27a',deco:'castle',stars:true},
 candy:{sky:['#ffc3e1','#fff2f8'],far:'#f8b0cf',near:'#ec8db7',top:'#ff9ccf',dirt:'#7b4a2e',dirt2:'#6a3f27',brick:'#d9695c',plank:'#f2b05e',enemy:'#e8453c',deco:'sweets'},
 market:{sky:['#94ddff','#effaff'],far:'#a4d48e',near:'#7dba68',top:'#62ae4d',dirt:'#8a5a33',dirt2:'#774c2a',brick:'#c9773e',plank:'#c08a4f',enemy:'#e8453c',deco:'stalls'},
 kitchen:{sky:['#fde5c3','#fff8ec'],far:'#f4d6aa',near:'#eabf86',top:'#efe7da',dirt:'#b07a4a',dirt2:'#9a6a3f',brick:'#d46a4f',plank:'#c99a64',enemy:'#7cb342',deco:'kitchen'}};
const PIPE_COLORS=['#3fae5a','#3f8fd1','#e08a2c','#9a5cd6','#d9465f','#25a5a5','#c2a12a','#6b7cff','#ff6fa5'];
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function draw(){const g=G;if(!g)return;const th=THEMES[g.def.theme],L=g.L;
 const sx=g.shake>0?(Math.random()-.5)*8:0,sy=g.shake>0?(Math.random()-.5)*6:0;
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,th.sky[0]);sky.addColorStop(1,th.sky[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 drawBackdrop(th,g);
 ctx.save();ctx.translate(Math.round(-g.cam.x+sx),Math.round(-g.cam.y+sy));
 const c0=Math.max(0,Math.floor(g.cam.x/T)-1),c1=Math.min(L.w-1,Math.ceil((g.cam.x+W)/T)+1),r0=Math.max(0,Math.floor(g.cam.y/T)-1),r1=Math.min(L.h-1,Math.ceil((g.cam.y+H)/T)+1);
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)drawTile(L,th,c,r);
 for(const m of L.movers)if(m.x+m.w>g.cam.x-50&&m.x<g.cam.x+W+50)drawMover(m,th);
 L.gates.forEach((gt,k)=>{if(gt.c*T>g.cam.x-400&&gt.c*T<g.cam.x+W+300)drawGate(gt,k,th);});
 drawSign(L,th);drawExit(L);
 for(const c of L.coins)if(!c.got)drawCoin(c.x,c.y);
 for(const e of L.enemies)drawEnemy(e,th);
 for(const t of g.tokens)if(t.alive)drawToken(t);
 drawPlayer(g.p);
 if(g.p.pipe){const P=g.p.pipe;drawTile(L,th,P.from.c,P.from.r);drawTile(L,th,P.to.c,P.to.r);}
 for(const q of g.particles){ctx.globalAlpha=Math.min(1,q.life*1.6);ctx.fillStyle=q.color;ctx.fillRect(q.x-q.size/2,q.y-q.size/2,q.size,q.size);}ctx.globalAlpha=1;
 ctx.restore();
 if(g.respawn>0){ctx.fillStyle=`rgba(15,20,50,${Math.min(.7,(.8-g.respawn)*2)})`;ctx.fillRect(0,0,W,H);}}

function drawBackdrop(th,g){const t=performance.now()/1000,px=g.cam.x;
 if(th.stars){ctx.fillStyle='#fff';for(let k=0;k<60;k++){const x=((k*137.5-px*.05)%W+W)%W,y=(k*71)%(H*.6);ctx.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.5+k));ctx.fillRect(x,y,2,2);}ctx.globalAlpha=1;ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.arc(W-140,90,34,0,7);ctx.fill();}
 else{ctx.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<6;k++){const x=((k*260-px*.12+t*8)%(W+300)+W+300)%(W+300)-150,y=50+(k*53)%120;ctx.beginPath();ctx.ellipse(x,y,46,16,0,0,7);ctx.ellipse(x+30,y-10,30,16,0,0,7);ctx.ellipse(x-28,y+2,26,12,0,0,7);ctx.fill();}}
 ctx.fillStyle=th.far;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=20){const wx=x+px*.25;ctx.lineTo(x,H-170-Math.sin(wx/170)*36-Math.sin(wx/63)*12);}ctx.lineTo(W,H);ctx.fill();
 const off=-(px*.45)%240;
 for(let k=-1;k<6;k++){const x=off+k*240;ctx.fillStyle=th.near;
  if(th.deco==='trees'){ctx.fillStyle='#7a5432';ctx.fillRect(x+110,H-150,12,60);ctx.fillStyle=th.near;ctx.beginPath();ctx.arc(x+116,H-160,40,0,7);ctx.fill();}
  else if(th.deco==='buildings'){ctx.fillRect(x+20,H-260+(k%3)*30,90,260);ctx.fillRect(x+130,H-200,70,200);ctx.fillStyle='rgba(255,230,160,.55)';for(let r=0;r<6;r++)for(let c=0;c<3;c++)ctx.fillRect(x+32+c*26,H-240+(k%3)*30+r*34,12,16);}
  else if(th.deco==='castle'){ctx.fillRect(x+40,H-230,60,230);for(let b=0;b<3;b++)ctx.fillRect(x+40+b*24,H-246,14,18);ctx.fillRect(x+150,H-170,50,170);ctx.fillStyle='rgba(255,220,120,.7)';ctx.fillRect(x+62,H-200,14,22);}
  else if(th.deco==='sweets'){ctx.fillStyle='#fff';ctx.fillRect(x+118,H-190,6,90);ctx.fillStyle=['#ff6fa5','#7ad3ff','#ffd54a'][((k%3)+3)%3];ctx.beginPath();ctx.arc(x+121,H-200,26,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x+121,H-200,14,0,5);ctx.stroke();}
  else if(th.deco==='stalls'){ctx.fillStyle='#8a5a33';ctx.fillRect(x+40,H-140,110,60);for(let s=0;s<5;s++){ctx.fillStyle=s%2?'#fff':'#e8453c';ctx.fillRect(x+30+s*26,H-170,26,26);}ctx.font='22px serif';ctx.fillText(['🍎🍌🍊','🥕🍅🌽','🍇🍉🍍'][((k%3)+3)%3],x+50,H-104);}
  else if(th.deco==='kitchen'){ctx.fillStyle='rgba(180,120,70,.25)';ctx.fillRect(x+10,H-300,200,8);ctx.font='30px serif';ctx.fillText(['🍳 🥄','🫖 🍴','🥣 🧂'][((k%3)+3)%3],x+40,H-310);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x+60,H-220,90,70);}}}

function drawTile(L,th,c,r){const ch=L.g[r][c];if(ch===' '){if(r>AdvLevels.GROUND&&'#|B'.includes(L.g[AdvLevels.GROUND][c])){ctx.fillStyle='#2a1d14';ctx.fillRect(c*T,r*T,T,T);ctx.fillStyle='rgba(255,200,120,.08)';ctx.fillRect(c*T,r*T+T-6,T,6);}return;}const x=c*T,y=r*T,above=r>0?L.g[r-1][c]:' ',t=performance.now()/1000;
 if(ch==='#'){ctx.fillStyle=(c+r)%2?th.dirt:th.dirt2;ctx.fillRect(x,y,T,T);if(!'#B|'.includes(above)&&!AdvEngine.isDigit(above)){ctx.fillStyle=th.top;ctx.fillRect(x,y,T,10);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x,y,T,3);}return;}
 if(ch==='B'){ctx.fillStyle=th.brick;ctx.fillRect(x,y,T,T);ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,T-2,T-2);ctx.beginPath();ctx.moveTo(x,y+T/2);ctx.lineTo(x+T,y+T/2);ctx.moveTo(x+T/2,y);ctx.lineTo(x+T/2,y+T/2);ctx.stroke();return;}
 if(ch==='-'){ctx.fillStyle=th.plank;rr(x,y,T,14,4);ctx.fill();ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x,y+10,T,4);ctx.fillRect(x+T-2,y,2,14);return;}
 if(ch==='c'){const s=L.crumble[r*L.w+c];if(s.s===2)return;const j=s.s===1?(Math.random()-.5)*4:0;ctx.fillStyle='#c89a6a';rr(x+j,y,T,14,4);ctx.fill();ctx.strokeStyle='#7a5432';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+12+j,y);ctx.lineTo(x+18+j,y+7);ctx.lineTo(x+14+j,y+14);ctx.moveTo(x+28+j,y);ctx.lineTo(x+24+j,y+9);ctx.stroke();return;}
 if(ch==='H'){ctx.strokeStyle='#8a5a2b';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+8,y);ctx.lineTo(x+8,y+T);ctx.moveTo(x+T-8,y);ctx.lineTo(x+T-8,y+T);ctx.stroke();ctx.lineWidth=4;ctx.beginPath();for(let k=0;k<3;k++){ctx.moveTo(x+8,y+7+k*13);ctx.lineTo(x+T-8,y+7+k*13);}ctx.stroke();return;}
 if(ch==='^'){ctx.fillStyle='#9aa4b5';for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x+k*13+1,y+T);ctx.lineTo(x+k*13+7,y+T-22);ctx.lineTo(x+k*13+13,y+T);ctx.fill();}ctx.fillStyle='#e6ebf2';for(let k=0;k<3;k++)ctx.fillRect(x+k*13+6,y+T-20,2,6);return;}
 if(ch==='~'){ctx.fillStyle='#3a8fd9';ctx.fillRect(x,y+10,T,T-10);ctx.fillStyle='#7cc4ff';for(let k=0;k<2;k++){const wy=y+10+Math.sin(t*3+c+k)*3;ctx.fillRect(x+k*20,wy,14,3);}return;}
 if(ch==='S'){const k=L.spring[r*L.w+c]>0?8:0;ctx.fillStyle='#555';ctx.fillRect(x+6,y+T-6,T-12,6);ctx.strokeStyle='#c9cfd8';ctx.lineWidth=4;ctx.beginPath();for(let i=0;i<4;i++){const yy=y+T-8-i*(5-k/4);ctx.moveTo(x+10,yy);ctx.lineTo(x+T-10,yy-3);}ctx.stroke();ctx.fillStyle='#e0363f';rr(x+4,y+T/2-4+k,T-8,9,3);ctx.fill();return;}
 if(ch==='|'||AdvEngine.isDigit(ch)){const col=PIPE_COLORS[(AdvEngine.isDigit(ch)?+ch:pipeAbove(L,c,r))%PIPE_COLORS.length];ctx.fillStyle=col;ctx.fillRect(x+4,y,T-8,T);ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(x+9,y,5,T);
  if(AdvEngine.isDigit(ch)){ctx.fillStyle=col;rr(x-1,y,T+2,14,3);ctx.fill();ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x+6,y+3,T-12,6);ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('▼',x+T/2,y+28);}return;}
 if(ch==='G')return;}
function pipeAbove(L,c,r){for(let k=r;k>=0;k--){const ch=L.g[k][c];if(AdvEngine.isDigit(ch))return +ch;}for(let k=r;k<L.h;k++){const ch=L.g[k][c];if(AdvEngine.isDigit(ch))return +ch;}return 0;}
function drawMover(m,th){ctx.fillStyle='#5d6b82';rr(m.x,m.y,m.w,m.h,5);ctx.fill();ctx.fillStyle='#ffcc33';for(let x=m.x+6;x<m.x+m.w-6;x+=18)ctx.fillRect(x,m.y+4,10,4);
 if(m.dy){ctx.strokeStyle='rgba(90,100,120,.35)';ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(m.x0+m.w/2,m.y0+m.dy);ctx.lineTo(m.x0+m.w/2,m.y0+14);ctx.stroke();ctx.setLineDash([]);}}
function drawGate(gt,k,th){const x=gt.c*T,y0=gt.r0*T,h=(gt.r1-gt.r0+1)*T,t=performance.now()/1000,open=gt.anim;
 if(open<1){ctx.save();ctx.globalAlpha=1-open;const off=open*h;ctx.fillStyle='rgba(160,90,255,.22)';ctx.fillRect(x,y0-off,T,h);
  for(let b=0;b<3;b++){ctx.fillStyle=`hsl(${270+b*20},90%,${60+Math.sin(t*4+b)*10}%)`;ctx.fillRect(x+6+b*12,y0-off,5,h);}
  ctx.restore();}
 // Cartel con la misión
 const m=G.missions[k],bx=x-T*1.5,by=(gt.r1+1)*T-128,done=k<G.zone;
 ctx.fillStyle='#7a5432';ctx.fillRect(bx-3,by+50,6,78);
 ctx.font='bold 15px system-ui';const text=m.sign,wd=Math.max(130,Math.min(260,ctx.measureText(text).width+24));
 ctx.fillStyle=done?'#e9f7ec':'#fffaf0';ctx.strokeStyle=done?'#3fae5a':'#7a5432';ctx.lineWidth=3;rr(bx-wd/2,by,wd,m.signEmoji?60:52,8);ctx.fill();ctx.stroke();
 ctx.fillStyle='#2b2b2b';ctx.textAlign='center';ctx.fillText(m.signEmoji?`${text} ${m.signEmoji}`:text,bx,by+22,wd-12);
 ctx.font='12px system-ui';ctx.fillStyle=done?'#2f8f47':'#8a5a2b';ctx.fillText(done?'✔ '+m.answer.split(' = ')[0]:`Zona ${k+1} · ${m.options.length} palabras escondidas`,bx,by+42,wd-12);}
function drawSign(L,th){const s=L.start,x=s.c*T+T*2.6,y=(s.r+1)*T;ctx.fillStyle='#7a5432';ctx.fillRect(x-3,y-60,6,60);ctx.fillStyle='#fffaf0';ctx.strokeStyle='#7a5432';ctx.lineWidth=3;rr(x-62,y-92,124,40,8);ctx.fill();ctx.stroke();ctx.fillStyle='#2b2b2b';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('Let\'s go! →',x,y-67);}
function drawExit(L){const e=L.exit,x=e.c*T+T/2,y=(e.r+1)*T,t=performance.now()/1000,open=G.zone>=G.missions.length;ctx.fillStyle='#ddd';ctx.fillRect(x-3,y-150,6,150);ctx.fillStyle=open?'#3fae5a':'#9aa4b5';ctx.beginPath();ctx.moveTo(x+3,y-148);for(let k=0;k<=6;k++)ctx.lineTo(x+3+k*10,y-148+Math.sin(t*5+k)*4*(open?1:.2)+(k===6?14:0));ctx.lineTo(x+3,y-112);ctx.fill();ctx.font='24px serif';ctx.textAlign='center';ctx.fillText('🏁',x,y-156);}
function drawCoin(x,y){const t=performance.now()/1000,sx=Math.abs(Math.cos(t*3+x));ctx.fillStyle='#f5b400';ctx.beginPath();ctx.ellipse(x,y,9*sx+2,11,0,0,7);ctx.fill();ctx.fillStyle='#ffe066';ctx.beginPath();ctx.ellipse(x,y,5*sx+1,7,0,0,7);ctx.fill();}
function drawEnemy(e,th){if(!e.alive){if(e.dead>.4)return;ctx.fillStyle=th.enemy;rr(e.x,e.y+e.h-8,e.w,8,4);ctx.fill();return;}
 const t=performance.now()/1000,b=Math.abs(Math.sin(t*8+e.x))*3;ctx.fillStyle=th.enemy;rr(e.x,e.y-b,e.w,e.h+b,12);ctx.fill();
 ctx.fillStyle='#fff';const dir=e.vx>0?4:-4;ctx.beginPath();ctx.arc(e.x+10+dir,e.y+9-b,5,0,7);ctx.arc(e.x+21+dir,e.y+9-b,5,0,7);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(e.x+11+dir*1.3,e.y+10-b,2.4,0,7);ctx.arc(e.x+22+dir*1.3,e.y+10-b,2.4,0,7);ctx.fill();
 ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(e.x+6,e.y+1-b);ctx.lineTo(e.x+14,e.y+4-b);ctx.moveTo(e.x+25,e.y+1-b);ctx.lineTo(e.x+17,e.y+4-b);ctx.stroke();}
function drawToken(tk){const t=performance.now()/1000,y=tk.y+Math.sin(t*2.5+tk.t)*5,r=24,active=tk.zone===G.zone;
 ctx.save();if(!active)ctx.globalAlpha=.45;
 ctx.fillStyle='rgba(255,215,90,.35)';ctx.beginPath();ctx.arc(tk.x,y,r+6+Math.sin(t*4+tk.t)*2,0,7);ctx.fill();
 ctx.fillStyle='#fff';ctx.strokeStyle=G.def.world==='tobe'?'#b8420f':'#e8453c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(tk.x,y,r,0,7);ctx.fill();ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(tk.emoji){ctx.font='28px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif';ctx.fillText(tk.label,tk.x,y+1);}
 else{const fs=tk.label.length>8?11:tk.label.length>5?13:17;ctx.font=`bold ${fs}px system-ui`;ctx.fillStyle='#1d2b45';
  if(tk.label.length>6&&tk.label.includes(' ')){const [a,...b]=tk.label.split(' ');ctx.fillText(a,tk.x,y-7);ctx.fillText(b.join(' '),tk.x,y+8);}else ctx.fillText(tk.label,tk.x,y+1);}
 ctx.textBaseline='alphabetic';ctx.restore();}
function drawPlayer(p){if(p.inv>0&&Math.floor(p.inv*14)%2)return;const x=p.x,y=p.y,cx=x+p.w/2,t=p.anim,walk=p.ground&&Math.abs(p.vx)>20?Math.sin(t*18):0;
 ctx.save();if(p.pipe){const P=p.pipe,pc=(P.moved?P.to:P.from);ctx.beginPath();ctx.rect(pc.c*T-20,-1e4,T+40,pc.r*T+1e4);ctx.clip();}
 ctx.fillStyle='#24304a';if(p.climb){const k=Math.sin(t*10)*4;ctx.fillRect(cx-8,y+24+k,6,10);ctx.fillRect(cx+2,y+24-k,6,10);}else{ctx.fillRect(cx-8+walk*4,y+24,6,10);ctx.fillRect(cx+2-walk*4,y+24,6,10);}
 ctx.fillStyle='#2f6fd6';rr(x+1,y+12,p.w-2,15,5);ctx.fill();
 ctx.fillStyle='#f1c27d';if(p.climb){ctx.fillRect(x-3,y+6,5,10);ctx.fillRect(x+p.w-2,y+6,5,10);}else{ctx.fillRect(x-2+(p.face<0?0:0),y+14+walk*2,5,9);ctx.fillRect(x+p.w-3,y+14-walk*2,5,9);}
 ctx.beginPath();ctx.arc(cx,y+7,10,0,7);ctx.fill();
 ctx.fillStyle='#e0363f';ctx.beginPath();ctx.arc(cx,y+4,10,Math.PI,0);ctx.fill();ctx.fillRect(cx+(p.face>0?2:-14),y+2,12,4);
 if(!p.climb){ctx.fillStyle='#222';ctx.fillRect(cx+p.face*4-1,y+7,3,4);}
 ctx.restore();}

/* ---------- Menú de niveles ---------- */
function menu(){pause();G=null;if(PlatformFS.isOn())PlatformFS.exit();$('#play').hidden=true;$('#menu').hidden=false;$('#result').hidden=true;$('#stars').textContent='★ '+totalStars();
 for(const world of ['tobe','food'])$(`#levels-${world}`).innerHTML=LEVELS.map((l,i)=>l.world!==world?'':`<button class="level lvl-${l.theme}" data-level="${i}"><small>NIVEL ${i%3+1} · ${esc(l.en)}</small><b>${esc(l.name)}</b><span class="lvl-intro">${esc(l.intro)}</span><small>${progress[l.id]?'★'.repeat(progress[l.id])+'☆'.repeat(3-progress[l.id]):'Por descubrir →'}</small></button>`).join('');
 $$('[data-level]').forEach(b=>b.onclick=()=>startLevel(+b.dataset.level));history.replaceState(null,'',location.pathname+(params.get('mundo')?`?mundo=${params.get('mundo')}`:''));}

/* ---------- Controles ---------- */
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyZ:'jump',KeyK:'jump',KeyJ:'jump'};
function press(k,on){if(k==='jump'){if(on&&!keys.jump)edge.jump=true;keys.jump=on;return;}if(k==='up'&&on&&!keys.up)edge.up=true;keys[k]=on;}
addEventListener('keydown',e=>{const k=KEYMAP[e.code];if(!k||!G||$('#play').hidden)return;if(e.target.closest?.('button')&&e.code==='Space'&&!$('#result').hidden)return;e.preventDefault();if(!e.repeat)press(k,true);});
addEventListener('keyup',e=>{const k=KEYMAP[e.code];if(k)press(k,false);});
$$('.touch [data-key]').forEach(b=>{const k=b.dataset.key,on=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}b.classList.add('down');press(k,true);},off=e=>{e.preventDefault();b.classList.remove('down');press(k,false);};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);b.addEventListener('contextmenu',e=>e.preventDefault());});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(G&&!G.done&&!G.over&&$('#result').hidden)resume();});
$('#btn-menu').onclick=menu;$('#btn-restart').onclick=()=>G&&startLevel(G.i);
const soundBtn=$('#btn-sound');const paintSound=()=>{soundBtn.textContent=muted?'🔇':'🔊';soundBtn.setAttribute('aria-pressed',String(!muted));};paintSound();
soundBtn.onclick=()=>{muted=!muted;try{localStorage.setItem(MUTE,muted?'1':'0');}catch{}paintSound();};
$('#home').onclick=menu;

/* Pantalla nítida en pantallas de alta densidad */
function fit(){const d=Math.min(2,window.devicePixelRatio||1);W=PlatformFS.viewWidth(960,H);if(G)snapCam();canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);if(G)draw();}
addEventListener('resize',fit);PlatformFS.init(fit);
document.querySelector('[data-tool-menu]').onclick=menu;document.querySelector('[data-tool-restart]').onclick=()=>G&&startLevel(G.i);

const params=new URLSearchParams(location.search),lv=LEVELS.findIndex(l=>l.id===params.get('nivel'));
menu();if(lv>=0)startLevel(lv);else if(params.get('mundo')){const el=$(`#world-${params.get('mundo')}`);el?.classList.add('highlight');el?.scrollIntoView({block:'start'});}
window.__adv={get G(){return G;},startLevel,LEVELS};
})();
