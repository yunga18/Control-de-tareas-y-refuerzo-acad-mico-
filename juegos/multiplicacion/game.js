'use strict';
/* Repaso de multiplicaciones: tablas, factor que falta, varias cifras y problemas. */
const LEVELS=[[2,5],[6,9],[2,10]],LEVEL_NAMES=['Tablas del 2 al 5','Tablas del 6 al 9','Todas las tablas'];
function tableHint(a,b){const p=a*b;if(b===1)return `Todo número multiplicado por 1 es el mismo número.`;if(b<=5)return `${a} × ${b} es sumar ${b} veces el ${a}: ${Array(b).fill(a).join(' + ')} = ${p}.`;if(b===10)return `Para multiplicar por 10 agregamos un cero: ${a}0.`;return `Si ${a} × ${b-1} = ${a*(b-1)}, suma un ${a} más: ${a*(b-1)} + ${a} = ${p}.`;}
function fact(a,b){const p=a*b;return{text:Math.random()<.5?`${a} × ${b}`:`${b} × ${a}`,answer:p,hint:tableHint(a,b),distract:[p+a,p-a,p+b,p-b,p+1,p-1,(a+1)*b,a*(b+1),p+10,p-10]};}
const pick=(min,max,count)=>Array.from({length:count},()=>[randQ(min,max),randQ(1,10)]);
/* Varias cifras: se descompone el segundo factor (o el primero si el segundo tiene una cifra). */
const DIGIT_LEVELS=[['Dos cifras × una cifra',[[12,99],[2,9]]],['Tres cifras × una cifra',[[102,999],[2,9]]],['Dos cifras × dos cifras',[[12,99],[11,99]]],['Tres cifras × dos cifras',[[102,999],[11,59]]]];
function zerosHint(x,b){const z=String(x).length-1,lead=x/10**z;return z?`${lead} × ${b} = ${lead*b}; como ${x} tiene ${z===1?'un cero':z+' ceros'}, agregamos ${z===1?'un cero':z+' ceros'}: ${x} × ${b} = <b>${x*b}</b>.`:`${x} × ${b} = <b>${x*b}</b>.`;}
function vertical(a,b,rows){return `<div class="vertical"><span>${a}</span><span>× ${b}</span><hr>${rows.map(r=>`<span>${r}</span>`).join('')}</div>`;}
function digitSteps(a,b){const steps=[],p=a*b;
 if(b<10){const parts=String(a).split('').map((d,i,arr)=>+d*10**(arr.length-1-i)).filter(Boolean);
  parts.forEach(x=>steps.push({type:'number',prompt:`<p>Vamos a resolver <b>${a} × ${b}</b> por partes.</p><p>${a} = ${parts.join(' + ')}</p><div class="number-big small">${x} × ${b} = ?</div>`,answer:x*b,explain:zerosHint(x,b)}));
  steps.push({type:'number',prompt:`<p>Ahora suma los resultados parciales:</p><div class="number-big small">${parts.map(x=>x*b).join(' + ')} = ?</div>`,answer:p,explain:`${parts.map(x=>x*b).join(' + ')} = ${p}. Entonces <b>${a} × ${b} = ${p}</b>.`});}
 else{const u=b%10,t=b-u;
  steps.push({type:'number',prompt:`<p>Resuelve <b>${a} × ${b}</b>. Primero multiplica por las unidades:</p>${vertical(a,b,['?'])}<div class="number-big small">${a} × ${u} = ?</div>`,answer:a*u,explain:`${a} × ${u} = ${a*u}.`});
  steps.push({type:'number',prompt:`<p>Ahora multiplica por las decenas (${t}):</p>${vertical(a,b,[a*u,'?'])}<div class="number-big small">${a} × ${t} = ?</div>`,answer:a*t,explain:`${a} × ${t/10} = ${a*t/10}, y por ser decenas agregamos un cero: ${a*t}.`});
  steps.push({type:'number',prompt:`<p>Por último, suma los productos parciales:</p>${vertical(a,b,[a*u,a*t,'?'])}<div class="number-big small">${a*u} + ${a*t} = ?</div>`,answer:p,explain:`${a*u} + ${a*t} = ${p}. Entonces <b>${a} × ${b} = ${p}</b>.`});}
 return steps;}
const PROBLEMS=[
 [['En el aula hay 6 filas con 7 pupitres cada una. ¿Cuántos pupitres hay?',42],['Una caja trae 8 lápices. ¿Cuántos lápices hay en 9 cajas?',72],['Cada semana tiene 7 días. ¿Cuántos días hay en 5 semanas?',35]],
 [['Una docena tiene 12 huevos. ¿Cuántos huevos hay en 6 docenas?',72],['Un bus lleva 45 pasajeros. ¿Cuántos pasajeros llevan 4 buses llenos?',180],['Un cuaderno cuesta 3 dólares. ¿Cuánto cuestan 15 cuadernos?',45]],
 [['En una huerta hay 24 filas con 15 plantas de quinua cada una. ¿Cuántas plantas hay?',360],['Un libro tiene 125 páginas. ¿Cuántas páginas tienen 8 libros iguales?',1000],['Una escuela tiene 18 aulas y en cada una hay 32 estudiantes. ¿Cuántos estudiantes hay?',576]],
 [['Un tren recorre 64 km cada hora. ¿Cuántos km recorre en 12 horas?',768],['Una fábrica empaca 236 botellas por hora. ¿Cuántas empaca en 8 horas?',1888],['Un cine tiene 21 filas de 25 butacas. ¿Cuántas butacas tiene?',525]]];

QuizApp({key:'yungaMultiplicacionV1',eyebrow:'MATEMÁTICAS · REPASO',heroTitle:'Repaso de multiplicaciones',
 heroText:'Repasa las tablas, encuentra factores escondidos, multiplica números grandes por partes y resuelve problemas de la vida diaria.',
 learn:()=>`<section class="learn"><h2>¿Qué es multiplicar?</h2><p>Multiplicar es una forma rápida de sumar el mismo número varias veces. <b>4 × 3</b> son 4 grupos de 3: 3 + 3 + 3 + 3 = 12. Los números que se multiplican se llaman <b>factores</b> y el resultado es el <b>producto</b>.</p>
 <div class="rules"><div class="rule"><b>El orden no cambia el producto</b>4 × 3 = 3 × 4 = 12. Si sabes una, ¡ya sabes la otra! <em>(propiedad conmutativa)</em></div><div class="rule"><b>Por 1 y por 0</b>Un número por 1 es el mismo número: 7 × 1 = 7. Cualquier número por 0 es 0: 7 × 0 = 0.</div><div class="rule"><b>Por 10, 100 y 1000</b>Agrega uno, dos o tres ceros: 23 × 10 = 230, 23 × 100 = 2300.</div><div class="rule"><b>Por partes</b>Separa un factor: 14 × 6 = 10 × 6 + 4 × 6 = 60 + 24 = 84. <em>(propiedad distributiva)</em></div></div>
 <h2>Tabla de multiplicar interactiva</h2><p class="intro">Toca una casilla para ver el producto y su arreglo de puntos.</p><div class="mult-layout"><div class="mult-grid" role="grid" aria-label="Tabla de multiplicar del 1 al 10">${Array.from({length:11},(_,r)=>Array.from({length:11},(_,c)=>r===0&&c===0?'<span class="corner">×</span>':r===0||c===0?`<span class="head">${r||c}</span>`:`<button data-r="${r}" data-c="${c}" aria-label="${r} por ${c}">${r*c}</button>`).join('')).join('')}</div><div class="mult-info" id="mult-info" aria-live="polite"><p class="tiny">Elige una casilla.</p></div></div>
 <div class="example"><b>Trucos útiles.</b> La tabla del 5 es la mitad de la del 10 (5 × 8 = 80 ÷ 2 = 40). La tabla del 4 es el doble del doble (4 × 7 = 14 × 2 = 28). En la tabla del 9, las cifras del producto suman 9 (9 × 6 = 54 → 5 + 4 = 9).</div></section>`,
 afterLearn(){const info=$q('#mult-info');$$q('.mult-grid button').forEach(b=>b.onclick=()=>{const r=+b.dataset.r,c=+b.dataset.c;$$q('.mult-grid button').forEach(x=>x.classList.toggle('lit',+x.dataset.r===r&&+x.dataset.c<=c||+x.dataset.c===c&&+x.dataset.r<=r));b.classList.add('sel');info.innerHTML=`<div class="number-big small">${r} × ${c} = ${r*c}</div><div class="dots" style="grid-template-columns:repeat(${c},1fr)">${'<i></i>'.repeat(r*c)}</div><p class="tiny">${r} ${r===1?'fila':'filas'} de ${c} ${c===1?'punto':'puntos'}. También ${c} × ${r} = ${r*c}.</p>`;});},
 modes:[
  {id:'tabla',icon:'🔢',name:'Tablas del 2 al 10',desc:'Un reto por cada tabla, con diez preguntas.',count:9,levelName:i=>`Tabla del ${i+2}`,
   make:i=>shuffleQ(Array.from({length:10},(_,k)=>k+1)).map(b=>{const f=fact(i+2,b);return{type:'choice',prompt:`<div class="number-big">${f.text} = ?</div>`,answer:f.answer,options:numberOptions(f.answer,f.distract),explain:f.hint};})},
  {id:'mixtas',icon:'⚡',name:'Tablas mezcladas',desc:'Escribe el producto de tablas mezcladas.',count:3,levelName:i=>LEVEL_NAMES[i],
   make:i=>pick(...LEVELS[i],12).map(([a,b])=>{const f=fact(a,b);return{type:'number',prompt:`<div class="number-big">${f.text} = ?</div>`,answer:f.answer,explain:f.hint};})},
  {id:'factor',icon:'🧩',name:'El factor que falta',desc:'Descubre qué número completa la multiplicación.',count:3,levelName:i=>LEVEL_NAMES[i],
   make:i=>pick(...LEVELS[i],8).map(([a,b])=>({type:'choice',prompt:`<div class="number-big">${a} × <span class="blank">?</span> = ${a*b}</div><p class="tiny">Piensa: ¿${a} por cuánto da ${a*b}?</p>`,answer:b,options:numberOptions(b,[b+1,b-1,b+2,b-2]),explain:`${a} × ${b} = ${a*b}. También puedes dividir: ${a*b} ÷ ${a} = ${b}.`}))},
  {id:'cifras',icon:'🧮',name:'Multiplicación de varias cifras',desc:'Multiplica números grandes paso a paso, por partes.',count:4,levelName:i=>DIGIT_LEVELS[i][0],
   make:i=>{const [[a1,a2],[b1,b2]]=DIGIT_LEVELS[i][1];const noZero=(x,y)=>{let n;do n=randQ(x,y);while(n%10===0);return n;};return Array.from({length:2},()=>digitSteps(noZero(a1,a2),noZero(b1,b2))).flat();}},
  {id:'problemas',icon:'📖',name:'Problemas',desc:'Lee con atención y escribe el resultado.',count:4,levelName:i=>['Problemas con tablas','Problemas con dos cifras','Problemas más grandes','Desafío final'][i],
   make:i=>PROBLEMS[i].map(([t,ans])=>({type:'number',prompt:`<p class="problem">${t}</p>`,answer:ans,explain:`La respuesta es <b>${ans}</b>. Busca cuántos grupos hay y cuántos elementos tiene cada grupo; luego multiplica.`}))}]});
