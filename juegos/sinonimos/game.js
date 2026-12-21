'use strict';
/* Sinónimos y antónimos: explicación y cinco formas de practicar. */
const NAME={syn:'sinónimo',ant:'antónimo'};
const word=w=>`<b class="w">«${escQ(w)}»</b>`;
function choiceQuestions(type,n){const used=new Set();return Array.from({length:n},()=>{const c=makeChoice(type,4,used);
 return{type:'choice',prompt:`<p>¿Cuál es un <b>${NAME[type].toUpperCase()}</b> de…</p><div class="word-big">${escQ(c.word)}</div>`,answer:c.correct,options:c.options,
  explain:`${c.why(c.correct)}${c.options.filter(o=>o!==c.correct&&(c.entry.syn.includes(o)||c.entry.ant.includes(o))).map(o=>' '+c.why(o)).join('')}`};});}
function classifyQuestions(n){return shuffleQ(WORDS).slice(0,n).map(e=>{const type=e.ant.length&&(Math.random()<.5||!e.syn.length)?'ant':'syn',other=pickW(type==='syn'?e.syn:e.ant);
 return{type:'choice',prompt:`<p>¿Qué relación tienen estas palabras?</p><div class="word-pair"><span>${escQ(e.w)}</span><i>y</i><span>${escQ(other)}</span></div>`,answer:type==='syn'?'Sinónimos':'Antónimos',options:['Sinónimos','Antónimos'],
  explain:type==='syn'?`«${e.w}» y «${other}» significan algo parecido: son <b>sinónimos</b>.`:`«${e.w}» y «${other}» significan lo contrario: son <b>antónimos</b>.`};});}
function sentenceQuestions(n){return shuffleQ(WORDS.filter(e=>e.ex)).slice(0,n).map(e=>{
 const okSyn=e.okSyn||e.syn,okAnt=e.okAnt||e.ant,type=okAnt.length&&Math.random()<.5?'ant':'syn',correct=pickW(type==='syn'?okSyn:okAnt);
 const trap=(type==='syn'?okAnt:okSyn)[0],options=shuffleQ([...new Set([correct,...(trap?[trap]:[]),...unrelated(e,3)])].slice(0,4));if(!options.includes(correct))options[0]=correct;
 const show=w=>escQ(e.ex).replace(escQ('{'+e.w+'}'),`<mark>${escQ(w)}</mark>`);
 return{type:'choice',prompt:`<p>Cambia la palabra marcada por un <b>${NAME[type].toUpperCase()}</b>:</p><p class="sentence-line">${show(e.w)}</p>`,answer:correct,options:shuffleQ(options),
  explain:`La oración queda así: <span class="sentence-line small">${show(correct)}</span> ${type==='syn'?'Mantiene el mismo sentido.':'Ahora dice lo contrario.'}`};});}
function intruderQuestions(n){return shuffleQ(WORDS.filter(e=>e.syn.length>=2&&e.ant.length)).slice(0,n).map(e=>{const intruder=pickW(e.ant);
 return{type:'choice',prompt:`<p>Tres palabras significan algo parecido. ¿Cuál <b>NO</b> pertenece al grupo?</p>`,answer:intruder,options:shuffleQ([e.w,...e.syn.slice(0,2),intruder]),
  explain:`«${e.w}», «${e.syn[0]}» y «${e.syn[1]}» son sinónimos. «${intruder}» es su antónimo.`};});}
function writeQuestions(n){return shuffleQ(WORDS.filter(e=>e.ant.length)).slice(0,n).map(e=>{const type=Math.random()<.5?'syn':'ant',list=type==='syn'?e.syn:e.ant,letters=list[0].length;
 return{type:'choice',prompt:`<p>Completa con un <b>${NAME[type].toUpperCase()}</b> de ${word(e.w)}:</p><div class="word-big hint">${escQ(list[0][0])}${'_ '.repeat(letters-1)}</div><p class="tiny">Tiene ${letters} letras y empieza con «${escQ(list[0][0])}».</p>`,answer:list[0],options:shuffleQ([list[0],pickW(type==='syn'?e.ant:e.syn),...unrelated(e,2)]),
  explain:`${type==='syn'?'Sinónimo':'Antónimo'} de «${e.w}»: <b>${escQ(list[0])}</b>.`};});}

QuizApp({key:'yungaSinonimosV1',eyebrow:'LENGUA Y LITERATURA · VOCABULARIO',heroTitle:'Sinónimos y antónimos',
 heroText:'Hay palabras que se parecen en su significado y otras que dicen justo lo contrario. Conocerlas te ayuda a escribir mejor y a no repetir siempre la misma palabra.',
 learn:()=>`<section class="learn"><h2>¿Qué son?</h2><div class="rules">
  <div class="rule syn-card"><b>Sinónimos = significado parecido</b>Son palabras distintas que significan lo mismo o casi lo mismo.<span class="ex-row"><em>feliz</em> = <em>contento</em> = <em>alegre</em></span><span class="ex-row"><em>empezar</em> = <em>comenzar</em> = <em>iniciar</em></span></div>
  <div class="rule ant-card"><b>Antónimos = significado contrario</b>Son palabras que significan lo opuesto.<span class="ex-row"><em>feliz</em> ↔ <em>triste</em></span><span class="ex-row"><em>subir</em> ↔ <em>bajar</em></span></div></div>
  <h2>Trucos para reconocerlos</h2><div class="rules">
  <div class="rule"><b>Prueba en una oración</b>Cambia la palabra: si la oración dice lo mismo, es un sinónimo. Si dice lo contrario, es un antónimo.<br><em>El perro corre rápido → El perro corre veloz.</em></div>
  <div class="rule"><b>Antónimos con prefijos</b>A veces basta con agregar <em>in-</em>, <em>im-</em> o <em>des-</em>: cómodo → <em>in</em>cómodo, posible → <em>im</em>posible, ordenado → <em>des</em>ordenado.</div>
  <div class="rule"><b>La misma clase de palabra</b>El sinónimo de un verbo es otro verbo (<em>hablar → conversar</em>); el de un adjetivo, otro adjetivo (<em>bonito → hermoso</em>).</div>
  <div class="rule"><b>¿Para qué sirven?</b>Para no repetir palabras al escribir: «Mi casa es bonita y mi jardín es <em>hermoso</em>».</div></div>
  <div class="example platform-cta"><b>🏃 ¡Nuevo! Camino de palabras.</b> Un juego de plataformas: corre, salta y elige el camino del sinónimo o del antónimo correcto. Si te equivocas… ¡el puente se rompe!<br><a class="primary" href="../camino-palabras/index.html">Jugar Camino de palabras →</a></div></section>`,
 modes:[
  {id:'sinonimo',icon:'🟰',name:'Busca el sinónimo',desc:'Elige la palabra que significa algo parecido.',count:3,levelName:i=>['Primera ronda','Segunda ronda','Tercera ronda'][i],make:()=>choiceQuestions('syn',8)},
  {id:'antonimo',icon:'↔',name:'Busca el antónimo',desc:'Elige la palabra que significa lo contrario.',count:3,levelName:i=>['Primera ronda','Segunda ronda','Tercera ronda'][i],make:()=>choiceQuestions('ant',8)},
  {id:'clasifica',icon:'⚖',name:'¿Sinónimos o antónimos?',desc:'Mira el par de palabras y decide qué relación tienen.',count:2,levelName:i=>i?'Diez pares más':'Diez pares',make:()=>classifyQuestions(10)},
  {id:'oracion',icon:'✏',name:'Cambia la palabra',desc:'Reemplaza la palabra de la oración por un sinónimo o un antónimo.',count:2,levelName:i=>i?'Más oraciones':'Oraciones',make:()=>sentenceQuestions(6)},
  {id:'intruso',icon:'🕵',name:'Encuentra al intruso',desc:'Tres palabras son sinónimos; una es su antónimo.',count:2,levelName:i=>i?'Grupo difícil':'Grupo fácil',make:()=>intruderQuestions(6)},
  {id:'pista',icon:'🔤',name:'Adivina con pistas',desc:'Usa la primera letra y el número de letras para encontrar la palabra.',count:2,levelName:i=>i?'Más pistas':'Pistas',make:()=>writeQuestions(6)}]});
