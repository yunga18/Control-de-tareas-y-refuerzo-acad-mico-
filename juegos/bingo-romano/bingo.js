'use strict';
/* Bingo romano: los cartones muestran números romanos y se cantan números normales.
   Cada cartón tiene un código (por ejemplo 75-4821) que permite volver a generarlo y verificarlo. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RANGES=[50,75,100],LETTERS=['B','I','N','G','O'],CALLER='yungaBingoRomanoV1',PLAYER='yungaBingoCartonV1';
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f;}catch{return f;}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const newCode=range=>`${range}-${1000+Math.floor(Math.random()*9000)}`;
function parseCode(text){const m=String(text||'').trim().match(/^(50|75|100)\s*-\s*(\d{4})$/);return m?{range:+m[1],seed:+m[2],code:`${m[1]}-${m[2]}`}:null;}
/* Cartón 5×5 por columnas: cada columna usa una quinta parte del rango. El centro es libre. */
function makeCard(code){const {range,seed}=parseCode(code),r=rng(seed*131+range),size=range/5,cells=[];
 for(let c=0;c<5;c++){const pool=Array.from({length:size},(_,i)=>c*size+i+1);for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}pool.slice(0,5).forEach((n,row)=>cells[row*5+c]=n);}
 cells[12]=null;return cells;}
const LINES=[...[0,1,2,3,4].map(r=>[0,1,2,3,4].map(c=>r*5+c)),...[0,1,2,3,4].map(c=>[0,1,2,3,4].map(r=>r*5+c)),[0,6,12,18,24],[4,8,12,16,20]];
const lineName=i=>i<5?`fila ${i+1}`:i<10?`columna ${LETTERS[i-5]}`:'diagonal';
function cardHTML(cells,{marks=[],called=null,code='',interactive=false}={}){
 return `<div class="bingo-card"><div class="bingo-title"><b>BINGO ROMANO</b><small>Cartón ${code}</small></div><div class="bingo-grid">${LETTERS.map(l=>`<span class="bingo-head">${l}</span>`).join('')}${cells.map((n,i)=>{if(n===null)return '<span class="bingo-cell free">LIBRE</span>';const len=' len'+Math.min(toRoman(n).length,8);const cls=[called?(called.includes(n)?'hit':marks.includes(i)?'bad':''):marks.includes(i)?'marked':''].join(' ')+len;const label=toRoman(n);return interactive?`<button class="bingo-cell ${cls}" data-cell="${i}" aria-pressed="${marks.includes(i)}" aria-label="${label}">${label}</button>`:`<span class="bingo-cell ${cls}">${label}${called?`<small>${n}</small>`:''}</span>`;}).join('')}</div></div>`;}

/* ---------- Pestañas ---------- */
function tab(name){$$('[role=tab]').forEach(b=>{const on=b.dataset.tab===name;b.classList.toggle('active',on);b.setAttribute('aria-selected',on);});$$('.panel').forEach(p=>p.hidden=p.id!=='panel-'+name);({jugar:renderPlayer,cantar:renderCaller,imprimir:renderPrint})[name]?.();history.replaceState(null,'','?vista='+name);}

/* ---------- Mi cartón ---------- */
function player(){const p=load(PLAYER,{});if(!parseCode(p.code))return{code:newCode(75),marks:[]};return{code:p.code,marks:Array.isArray(p.marks)?p.marks.filter(i=>Number.isInteger(i)&&i>=0&&i<25):[]};}
function renderPlayer(){const p=player(),cells=makeCard(p.code);store(PLAYER,p);
 $('#player-card').innerHTML=cardHTML(cells,{marks:p.marks,code:p.code,interactive:true});
 $('#player-code').textContent=p.code;
 $$('#player-card [data-cell]').forEach(b=>b.onclick=()=>{const i=+b.dataset.cell,q=player();q.marks=q.marks.includes(i)?q.marks.filter(x=>x!==i):[...q.marks,i];store(PLAYER,q);renderPlayer();});}
function newPlayerCard(){const range=+$('#player-range').value;store(PLAYER,{code:newCode(range),marks:[]});renderPlayer();toast('Tienes un cartón nuevo.');}
function loadPlayerCode(){const c=parseCode($('#player-load').value);if(!c){toast('Escribe un código como 75-4821.');return;}store(PLAYER,{code:c.code,marks:[]});$('#player-load').value='';renderPlayer();toast('Cartón '+c.code+' cargado.');}
function shoutBingo(){const p=player();$('#bingo-msg').hidden=false;$('#bingo-msg').innerHTML=`<b>¡BINGO!</b> Dile a tu docente tu código: <span class="code">${p.code}</span>. Lo verificará en «Cantar números».`;}

/* ---------- Cantar números (docente) ---------- */
function caller(){const c=load(CALLER,{});const range=RANGES.includes(c.range)?c.range:75;return{range,called:Array.isArray(c.called)?c.called.filter(n=>Number.isInteger(n)&&n>=1&&n<=range):[],reveal:!!c.reveal,voice:c.voice!==false};}
function renderCaller(){const c=caller(),last=c.called.at(-1);
 $('#caller-range').value=c.range;$('#caller-reveal').checked=c.reveal;$('#caller-voice').checked=c.voice;
 $('#current').innerHTML=last?`<span class="current-num">${last}</span><span class="current-roman ${c.reveal?'':'hidden-roman'}" id="current-roman">${toRoman(last)}</span>${c.reveal?'':'<button class="secondary small" id="reveal-now">Mostrar en romano</button>'}`:'<span class="tiny">Presiona «Cantar número» para empezar.</span>';
 $('#reveal-now')?.addEventListener('click',()=>{$('#current-roman').classList.remove('hidden-roman');$('#reveal-now').remove();});
 $('#called-count').textContent=`${c.called.length} de ${c.range} números cantados`;
 $('#board').style.setProperty('--cols',c.range===50?10:c.range===75?15:20);
 $('#board').innerHTML=Array.from({length:c.range},(_,i)=>`<span class="${c.called.includes(i+1)?'on':''}${i+1===last?' last':''}" title="${toRoman(i+1)}">${i+1}</span>`).join('');
 $('#history').innerHTML=c.called.length?c.called.slice().reverse().map(n=>`<li>${n}${c.reveal?` · ${toRoman(n)}`:''}</li>`).join(''):'<li class="tiny">Todavía no hay números.</li>';
 $('#call').disabled=c.called.length>=c.range;}
function callNext(){const c=caller(),left=Array.from({length:c.range},(_,i)=>i+1).filter(n=>!c.called.includes(n));if(!left.length)return;const n=left[Math.floor(Math.random()*left.length)];c.called.push(n);store(CALLER,c);renderCaller();
 if(c.voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(n));u.lang='es-ES';u.rate=.9;speechSynthesis.speak(u);}}
function resetCaller(){if(caller().called.length&&!confirm('¿Empezar una partida nueva? Se borrarán los números cantados.'))return;const c=caller();store(CALLER,{...c,range:+$('#caller-range').value,called:[]});$('#verify-out').innerHTML='';renderCaller();}
function verify(){const code=parseCode($('#verify-code').value),out=$('#verify-out'),c=caller();
 if(!code){out.innerHTML='<p class="feedback">Escribe un código como 75-4821.</p>';return;}
 if(code.range!==c.range){out.innerHTML=`<p class="feedback">Ese cartón es del 1 al ${code.range}, pero la partida es del 1 al ${c.range}.</p>`;return;}
 const cells=makeCard(code.code),ok=i=>cells[i]===null||c.called.includes(cells[i]),lines=LINES.map((l,i)=>l.every(ok)?i:-1).filter(i=>i>=0),full=cells.every((_,i)=>ok(i)),missing=cells.filter(n=>n!==null&&!c.called.includes(n));
 out.innerHTML=`<div class="verify-grid">${cardHTML(cells,{called:c.called,code:code.code})}<div>${full?'<p class="feedback good"><b>¡Cartón lleno!</b> Todos los números fueron cantados.</p>':lines.length?`<p class="feedback good"><b>¡Línea válida!</b> Completa: ${lines.map(lineName).join(', ')}.</p>`:'<p class="feedback">Todavía no hay una línea completa.</p>'}<p class="tiny">En verde están los números ya cantados. ${missing.length?`Faltan ${missing.length}: ${missing.map(n=>`${toRoman(n)} (${n})`).join(', ')}.`:''}</p></div></div>`;}

/* ---------- Imprimir ---------- */
function renderPrint(){const n=Math.min(40,Math.max(1,+$('#print-count').value||1)),range=+$('#print-range').value,codes=new Set();while(codes.size<n)codes.add(newCode(range));
 $('#print-area').innerHTML=[...codes].map(code=>cardHTML(makeCard(code),{code})).join('');
 $('#print-list').textContent='Códigos: '+[...codes].join(', ');}

let toastTimer;function toast(t){const el=$('#toast');clearTimeout(toastTimer);el.textContent=t;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,3500);}
$$('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));$$('[data-goto]').forEach(b=>b.onclick=()=>tab(b.dataset.goto));
$('#new-card').onclick=newPlayerCard;$('#load-card').onclick=loadPlayerCode;$('#player-load').onkeydown=e=>{if(e.key==='Enter')loadPlayerCode();};
$('#clear-marks').onclick=()=>{store(PLAYER,{...player(),marks:[]});renderPlayer();};
$('#shout').onclick=shoutBingo;
$('#call').onclick=callNext;$('#new-game').onclick=resetCaller;
$('#caller-range').onchange=()=>{const c=caller();if(c.called.length){toast('El rango cambiará al empezar una partida nueva.');return;}store(CALLER,{...c,range:+$('#caller-range').value});renderCaller();};
$('#caller-reveal').onchange=e=>{store(CALLER,{...caller(),reveal:e.target.checked});renderCaller();};
$('#caller-voice').onchange=e=>{store(CALLER,{...caller(),voice:e.target.checked});};
$('#verify').onclick=verify;$('#verify-code').onkeydown=e=>{if(e.key==='Enter')verify();};
$('#make-print').onclick=renderPrint;$('#do-print').onclick=()=>window.print();
$('#home').onclick=()=>tab('como');
const v=new URLSearchParams(location.search).get('vista');tab(['jugar','cantar','imprimir'].includes(v)?v:'como');
