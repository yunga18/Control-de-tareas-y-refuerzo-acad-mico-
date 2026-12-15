'use strict';
/* Números romanos: explicación, convertidor y cuatro formas de practicar. */
const RANGES=[[1,20],[1,50],[1,100],[100,3999]];
const RANGE_NAMES=['Del 1 al 20','Del 1 al 50','Del 1 al 100','Del 100 al 3999'];
const partsText=n=>romanParts(n).map(([r,v])=>`${r} = ${v}`).join(' · ');
const explainRoman=n=>`<b>${n} = ${toRoman(n)}</b><br><small>${partsText(n)}</small>`;
function uniqueNumbers(min,max,count){const set=new Set();while(set.size<Math.min(count,max-min+1))set.add(randQ(min,max));return shuffleQ([...set]);}
/* Distractores típicos: cambiar el orden (IV/VI), sumar o restar un símbolo. */
function confusions(n){const r=toRoman(n),c=[n+1,n-1,n+5,n-5,n+10,n-10];const swapped=fromRoman(r.split('').reverse().join(''));if(swapped)c.push(swapped);if(r.includes('IX'))c.push(n+2);if(r.includes('IV'))c.push(n+2);if(r.includes('XL'))c.push(n+20);if(r.includes('XC'))c.push(n+20);if(r.includes('CD'))c.push(n+200);if(r.includes('CM'))c.push(n+200);return c.filter(x=>x>=1&&x<=3999);}
const INVALID=[['IIII',4],['VV',10],['IL',49],['IC',99],['XM',990],['VX',5],['LC',50],['DM',500],['XXXX',40],['IIX',8],['VIV',9],['CCCC',400],['XIIII',14],['LL',100],['IM',999],['XD',490],['MCMC',1900],['IXI',10]];

QuizApp({key:'yungaRomanosV1',eyebrow:'MATEMÁTICAS · NÚMEROS ROMANOS',heroTitle:'Números romanos',
 heroText:'Los antiguos romanos escribían los números con siete letras. Todavía los vemos en relojes, capítulos de libros, siglos y nombres de reyes.',
 learn:()=>`<section class="learn"><h2>Los siete símbolos</h2><div class="symbol-table">${Object.entries(ROMAN_VALUES).map(([s,v])=>`<div><b>${s}</b><span>${v}</span></div>`).join('')}</div>
 <h2>Cuatro reglas</h2><div class="rules">
 <div class="rule"><b>1 · Se suman</b>Si un símbolo está a la derecha de otro igual o mayor, se suma: <em>VI = 5 + 1 = 6</em>, <em>XXV = 10 + 10 + 5 = 25</em>.</div>
 <div class="rule"><b>2 · Se restan</b>Si un símbolo menor está a la izquierda de uno mayor, se resta: <em>IV = 5 − 1 = 4</em>, <em>XC = 100 − 10 = 90</em>. Solo I antes de V o X, X antes de L o C, y C antes de D o M.</div>
 <div class="rule"><b>3 · Se repiten hasta tres veces</b>I, X, C y M se pueden repetir hasta tres veces seguidas: <em>III = 3</em>, <em>XXX = 30</em>. Para 4 no escribimos IIII, sino <em>IV</em>.</div>
 <div class="rule"><b>4 · V, L y D no se repiten</b>Nunca escribimos VV ni LL: para 10 usamos <em>X</em> y para 100 usamos <em>C</em>. Tampoco se usan para restar.</div></div>
 <div class="example"><b>Truco: escribe por partes.</b> Separa el número en millares, centenas, decenas y unidades, y escribe cada parte.<br>1994 = 1000 + 900 + 90 + 4 = <em>M + CM + XC + IV</em> = <b>MCMXCIV</b></div>
 <h2>Convertidor</h2><p class="intro">Escribe un número del 1 al 3999 o un número romano.</p><div class="converter"><label class="sr-only" for="conv">Número</label><input id="conv" autocomplete="off" maxlength="15" placeholder="Ejemplo: 2026 o XLVII"><div id="conv-out" class="conv-out" aria-live="polite"><span class="tiny">El resultado aparecerá aquí.</span></div></div>
 <p class="note">Los romanos no tenían cero. Para números mayores a 3999 se dibuja una raya encima del símbolo, que multiplica su valor por 1000. ¿Quieres jugar con tu clase? Prueba el <a href="../bingo-romano/index.html">Bingo romano</a>.</p></section>`,
 afterLearn(){const inp=$q('#conv'),out=$q('#conv-out');inp.oninput=()=>{const v=inp.value.trim().toUpperCase();if(!v){out.innerHTML='<span class="tiny">El resultado aparecerá aquí.</span>';return;}if(/^\d+$/.test(v)){const n=+v;out.innerHTML=n>=1&&n<=3999?`<span class="big">${n} = ${toRoman(n)}</span><small>${partsText(n)}</small>`:'<span>Usa un número del 1 al 3999.</span>';return;}const n=fromRoman(v);out.innerHTML=n?`<span class="big">${v} = ${n}</span><small>${partsText(n)}</small>`:`<span>«${escQ(v)}» no está bien escrito.</span><small>${romanProblem(v)}</small>`;};},
 modes:[
  {id:'leer',icon:'👁',name:'Lee el número',desc:'Mira el número romano y elige su valor.',count:4,levelName:i=>RANGE_NAMES[i],
   make:i=>uniqueNumbers(...RANGES[i],8).map(n=>({type:'choice',prompt:`<p>¿Qué número es?</p><div class="roman-big">${toRoman(n)}</div>`,answer:n,options:numberOptions(n,confusions(n)),explain:explainRoman(n)}))},
  {id:'escribir',icon:'✍',name:'Escribe en romano',desc:'Construye el número romano con los símbolos.',count:4,levelName:i=>RANGE_NAMES[i],
   make:i=>uniqueNumbers(...RANGES[i],6).map(n=>({type:'roman',prompt:`<p>Escribe en números romanos:</p><div class="number-big">${n}</div>`,answer:toRoman(n),explain:explainRoman(n)}))},
  {id:'valido',icon:'🔍',name:'¿Está bien escrito?',desc:'Descubre qué números romanos rompen una regla.',count:2,levelName:i=>i?'Hasta 3999':'Hasta 100',
   make:i=>{const bad=shuffleQ(INVALID.filter(([,v])=>i?v>40:v<=100)).slice(0,4).map(([s,v])=>({type:'choice',prompt:`<p>¿Este número romano está bien escrito?</p><div class="roman-big">${s}</div>`,answer:'Mal escrito',options:['Bien escrito','Mal escrito'],explain:`${romanProblem(s)} Se escribe <b>${toRoman(v)}</b> (${v}).`}));
    const good=uniqueNumbers(i?100:1,i?3999:100,4).map(n=>({type:'choice',prompt:`<p>¿Este número romano está bien escrito?</p><div class="roman-big">${toRoman(n)}</div>`,answer:'Bien escrito',options:['Bien escrito','Mal escrito'],explain:`Sí: ${explainRoman(n)}`}));return shuffleQ([...bad,...good]);}},
  {id:'ordenar',icon:'↗',name:'Ordena de menor a mayor',desc:'Toca los números romanos del menor al mayor.',count:2,levelName:i=>i?'Del 1 al 500':'Del 1 al 50',
   make:i=>Array.from({length:5},()=>{const nums=uniqueNumbers(1,i?500:50,4),sorted=[...nums].sort((a,b)=>a-b);return{type:'order',prompt:'<p>Ordena del <b>menor</b> al <b>mayor</b>:</p>',items:nums.map(n=>({label:toRoman(n),value:n})),answer:sorted,explain:sorted.map(n=>`${toRoman(n)} (${n})`).join(' &lt; ')};})}]});
