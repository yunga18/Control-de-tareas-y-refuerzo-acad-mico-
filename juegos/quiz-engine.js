'use strict';
/* Motor común de retos por preguntas (Multiplicaciones, Números romanos, Sinónimos e Inglés).
   Tipos: choice (elegir), number (escribir un número), roman, order (ordenar) y match (emparejar).
   Cada juego llama a QuizApp(config). El progreso se guarda como {idDelReto: estrellas 0-3}. */
const $q=s=>document.querySelector(s),$$q=s=>[...document.querySelectorAll(s)];
const escQ=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffleQ=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const randQ=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
/* Opciones numéricas: la respuesta y distractores cercanos, positivos y sin repetir. */
function numberOptions(answer,candidates,count=4){const set=new Set([answer]);for(const c of shuffleQ(candidates))if(set.size<count&&Number.isInteger(c)&&c>0&&c!==answer)set.add(c);let d=1;while(set.size<count){if(answer+d>0)set.add(answer+d);if(set.size<count&&answer-d>0)set.add(answer-d);d++;}return shuffleQ([...set]);}

function QuizApp(cfg){
 const ids=cfg.modes.flatMap(m=>Array.from({length:m.count},(_,i)=>m.id+'-'+i));
 let saved;try{saved=JSON.parse(localStorage.getItem(cfg.key));}catch{}
 const progress={};ids.forEach(id=>progress[id]=Number.isInteger(saved?.[id])&&saved[id]>=0&&saved[id]<=3?saved[id]:0);
 let state=null;
 const total=()=>Object.values(progress).reduce((a,b)=>a+b,0);
 const updateStars=()=>{const el=$q('#stars');if(el)el.textContent='★ '+total();};
 function save(){try{localStorage.setItem(cfg.key,JSON.stringify(progress));return true;}catch{return false;}}

 function home(){state=null;updateStars();
  $q('#app').innerHTML=`<section class="hero"><span class="eyebrow">${cfg.eyebrow}</span><h1>${cfg.heroTitle}</h1><p>${cfg.heroText}</p></section>${cfg.learn()}<h2>Elige cómo practicar</h2><div class="modes">${cfg.modes.map(m=>{const done=Array.from({length:m.count},(_,i)=>progress[m.id+'-'+i]).filter(Boolean).length;return `<button class="mode" data-mode="${m.id}"><span class="glyph">${m.icon}</span><h3>${m.name}</h3><p>${m.desc}</p><small>${done}/${m.count} retos · Entrar →</small></button>`;}).join('')}</div>`;
  $$q('[data-mode]').forEach(b=>b.onclick=()=>map(b.dataset.mode));
  cfg.afterLearn?.();window.scrollTo(0,0);}

 function map(modeId){state=null;const m=cfg.modes.find(x=>x.id===modeId);
  $q('#app').innerHTML=`<div class="top"><button class="plain" id="back">← Explicación y juegos</button><span>${m.name}</span></div><h1>${m.name}</h1><p class="intro">${m.desc} Puedes repetir los retos: siempre se guarda tu mejor resultado.</p><div class="levels">${Array.from({length:m.count},(_,i)=>{const s=progress[m.id+'-'+i];return `<button class="level" data-level="${i}"><small>RETO ${i+1}</small><b>${m.levelName(i)}</b><small>${s?'★'.repeat(s)+'☆'.repeat(3-s):'Por descubrir →'}</small></button>`;}).join('')}</div>`;
  $q('#back').onclick=home;$$q('[data-level]').forEach(b=>b.onclick=()=>start(modeId,+b.dataset.level));window.scrollTo(0,0);}

 function start(modeId,index){const m=cfg.modes.find(x=>x.id===modeId);state={mode:m,index,id:modeId+'-'+index,questions:m.make(index),q:0,errors:0,checked:false,ok:false,built:'',order:[],choice:null};prepare();render();window.scrollTo(0,0);}

 function prepare(){const s=state,q=s.questions[s.q];s.qErr=0;s.match=q.type==='match'?{sel:null,selR:null,done:[],bad:null,right:shuffleQ(q.pairs.map((_,i)=>i))}:null;}
 function answerArea(q){const s=state,dis=s.checked?'disabled':'';
  if(q.type==='choice')return `<div class="choices ${q.cls||''}">${q.options.map(o=>`<button class="choice ${s.choice===String(o)?'selected':''}${s.checked&&String(o)===String(q.answer)?' right':''}${s.checked&&s.choice===String(o)&&!s.ok?' wrong':''}" data-choice="${escQ(o)}" ${dis}>${escQ(o)}</button>`).join('')}</div>`;
  if(q.type==='number')return `<form id="num-form" class="num-form"><label class="sr-only" for="num">Tu respuesta</label><input id="num" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="7" ${dis} value="${escQ(s.typed??'')}" placeholder="?"><button class="primary" ${dis}>Comprobar</button></form>`;
  if(q.type==='roman')return `<div class="roman-built" aria-live="polite">${s.built?escQ(s.built):'<span class="placeholder">Toca los símbolos</span>'}</div><div class="symbol-pad">${['I','V','X','L','C','D','M'].map(c=>`<button class="symbol" data-symbol="${c}" ${dis}><b>${c}</b><small>${ROMAN_VALUES[c]}</small></button>`).join('')}<button class="symbol erase" data-erase ${dis} aria-label="Borrar el último símbolo">⌫</button></div>`;
  if(q.type==='order')return `<div class="order-slots ${q.cls||''}">${q.items.map((_,i)=>`<span class="slot-box">${s.order[i]!==undefined?escQ(q.items[s.order[i]].label):'&nbsp;'}</span>`).join(q.sep??'<span class="lt">&lt;</span>')}</div><div class="choices ${q.cls||''}">${q.items.map((it,i)=>`<button class="choice ${s.order.includes(i)?'used':''}" data-order="${i}" ${s.order.includes(i)||s.checked?'disabled':''}>${escQ(it.label)}</button>`).join('')}</div>${s.order.length&&!s.checked?'<button class="plain" data-reset-order>↺ Volver a ordenar</button>':''}`;
  if(q.type==='match'){const m=s.match;
   const item=(i,side,label)=>{const done=m.done.includes(i),sel=side==='l'?m.sel===i:m.selR===i;return `<button class="choice match-item${done?' matched':''}${sel?' selected':''}${m.bad===i&&side==='r'?' wrong shake':''}" data-m${side}="${i}" ${done||s.checked?'disabled':''}>${label}</button>`;};
   return `<p class="tiny match-help">Toca un elemento de la izquierda y luego su pareja de la derecha.</p><div class="match-grid ${q.cls||''}"><div class="match-col">${q.pairs.map((p,i)=>item(i,'l',p[0])).join('')}</div><div class="match-col">${m.right.map(i=>item(i,'r',q.pairs[i][1])).join('')}</div></div>`;}
  return '';}

 function canCheck(q){const s=state;if(q.type==='choice')return s.choice!==null;if(q.type==='roman')return !!s.built;if(q.type==='order')return s.order.length===q.items.length;return true;}
 function render(){const s=state,q=s.questions[s.q],n=s.questions.length;
  $q('#app').innerHTML=`<div class="play"><div class="top"><button class="plain" id="back">← ${s.mode.name}</button><span>Reto ${s.index+1} · ${s.mode.levelName(s.index)}</span></div><div class="card"><div class="q-head"><small>Pregunta ${s.q+1} de ${n}</small><div class="q-bar"><span style="width:${s.q/n*100}%"></span></div></div><div class="prompt">${q.prompt}</div>${answerArea(q)}${s.checked?`<div class="feedback ${s.ok?'good':''}" role="status"><b>${s.ok?'¡Correcto!':'Casi. Revisa la explicación.'}</b> ${q.explain||''}</div>`:''}<div class="actions"><span class="tiny">Errores: ${s.errors}</span>${s.checked?`<button class="primary" id="next">${s.q+1<n?'Siguiente →':'Ver resultado'}</button>`:q.type==='number'?'':q.type==='match'?'':`<button class="primary" id="check" ${canCheck(q)?'':'disabled'}>Comprobar</button>`}</div></div></div>`;
  $q('#back').onclick=()=>map(s.mode.id);
  $q('#check')?.addEventListener('click',check);$q('#next')?.addEventListener('click',next);
  $$q('[data-choice]').forEach(b=>b.onclick=()=>{s.choice=b.dataset.choice;render();});
  $$q('[data-symbol]').forEach(b=>b.onclick=()=>{if(s.built.length<15){s.built+=b.dataset.symbol;render();}});
  $q('[data-erase]')?.addEventListener('click',()=>{s.built=s.built.slice(0,-1);render();});
  $$q('[data-order]').forEach(b=>b.onclick=()=>{s.order.push(+b.dataset.order);render();});
  $q('[data-reset-order]')?.addEventListener('click',()=>{s.order=[];render();});
  const tryPair=()=>{const m=s.match;if(m.sel===null||m.selR===null)return render();
   if(m.sel===m.selR){m.done.push(m.sel);m.bad=null;if(m.done.length===q.pairs.length){s.checked=true;s.ok=s.qErr===0;}}
   else{s.errors++;s.qErr++;m.bad=m.selR;}
   m.sel=m.selR=null;render();};
  $$q('[data-ml]').forEach(b=>b.onclick=()=>{s.match.sel=+b.dataset.ml;s.match.bad=null;tryPair();});
  $$q('[data-mr]').forEach(b=>b.onclick=()=>{s.match.selR=+b.dataset.mr;s.match.bad=null;tryPair();});
  const f=$q('#num-form');if(f){f.onsubmit=e=>{e.preventDefault();s.typed=$q('#num').value.trim();if(s.typed==='')return;check();};if(!s.checked)$q('#num').focus();}
  if(s.checked)$q('#next')?.focus();}

 function check(){const s=state,q=s.questions[s.q];let given;
  if(q.type==='choice')given=s.choice;else if(q.type==='number')given=String(parseInt(s.typed,10));else if(q.type==='roman')given=s.built;else given=s.order.map(i=>q.items[i].value).join(',');
  s.ok=String(given)===String(Array.isArray(q.answer)?q.answer.join(','):q.answer);if(!s.ok)s.errors++;s.checked=true;render();}
 function next(){const s=state;if(s.q+1<s.questions.length){Object.assign(s,{q:s.q+1,checked:false,ok:false,built:'',order:[],choice:null,typed:''});prepare();render();return;}finish();}
 function finish(){const s=state,n=s.questions.length,stars=s.errors===0?3:s.errors<=Math.ceil(n/5)?2:1,before=progress[s.id];progress[s.id]=Math.max(before,stars);const ok=save();updateStars();
  const m=s.mode,nextIdx=s.index+1<m.count?s.index+1:null;
  $q('#app').innerHTML=`<div class="play result"><div class="card"><span class="eyebrow">RETO ${s.index+1} TERMINADO</span><h1>${stars===3?'¡Excelente!':stars===2?'¡Muy bien!':'¡Reto completado!'}</h1><div class="big-stars" aria-label="${stars} de 3 estrellas">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p>${n} preguntas · ${s.errors} ${s.errors===1?'error':'errores'}. ${stars<3?'Repite el reto para conseguir más estrellas.':'Lo resolviste sin errores.'}</p>${ok?'':'<p class="feedback">Este navegador no permitió guardar el resultado.</p>'}<div class="actions"><button class="secondary" id="again">Repetir</button>${nextIdx!==null?'<button class="primary" id="nextlvl">Siguiente reto →</button>':''}<button class="secondary" id="tomap">Ver todos los retos</button></div></div></div>`;
  $q('#again').onclick=()=>start(m.id,s.index);$q('#tomap').onclick=()=>map(m.id);$q('#nextlvl')?.addEventListener('click',()=>start(m.id,nextIdx));window.scrollTo(0,0);}

 const brand=$q('#home');if(brand)brand.onclick=home;
 const urlMode=new URLSearchParams(location.search).get('modo');
 if(cfg.modes.some(m=>m.id===urlMode))map(urlMode);else home();
 return{progress,home,map};
}
