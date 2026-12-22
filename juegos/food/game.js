'use strict';
/* Inglés · Food: vocabulario de comidas con seis formas de practicar. Datos en ../ingles/data.js */
const say=t=>speakBtn(t);
const byEn=Object.fromEntries(FOODS.map(f=>[f.en,f]));
const pron=f=>`<span class="pron">Se pronuncia más o menos «${escQ(f.pr)}» ${say(f.en)}</span>`;
/* Artículo: a / an / some (some para lo que no se cuenta o va en plural) */
const SOME=new Set(['French fries','popcorn','grapes','pancakes','spaghetti','rice','soup','water','milk','juice','bread','cheese','salad','chicken','fish']);
const art=f=>SOME.has(f.en)?'some':/^[aeiou]/i.test(f.en)?'an':'a';
const withArt=f=>`${art(f)} ${f.en}`;
/* Para «I like…»: lo que no se cuenta va igual; lo que se cuenta, en plural */
const PLURAL={hamburger:'hamburgers',sandwich:'sandwiches',taco:'tacos',donut:'donuts','hot dog':'hot dogs',apple:'apples',banana:'bananas',orange:'oranges',strawberry:'strawberries',watermelon:'watermelons',pineapple:'pineapples',lemon:'lemons',carrot:'carrots',tomato:'tomatoes',potato:'potatoes',egg:'eggs',cookie:'cookies'};
const likeWord=f=>PLURAL[f.en]||f.en;
const pickN=(list,n)=>{const out=[];while(out.length<n)out.push(...shuffleQ(list));return out.slice(0,n);};

function picture(i){const cat=['fast','fruit','meal'][i],used=new Set();return Array.from({length:8},()=>{const {ans,options}=foodOptions(cat,4,used);
 return{type:'choice',prompt:`<p>What is it? · ¿Qué es?</p><div class="food-big" aria-label="${escQ(ans.es)}">${ans.e}</div>`,options:options.map(f=>f.en),answer:ans.en,
  explain:`${ans.e} = <b>${escQ(ans.en)}</b> (${escQ(ans.es)}). ${pron(ans)}`};});}

function drawing(i){const used=new Set();return Array.from({length:8},()=>{const {ans,options}=foodOptions(i===0?null:pickQ(['fast','fruit','meal']),4,used);
 return{type:'choice',cls:'emoji',prompt:`<p>Find the picture · Busca el dibujo de:</p><div class="word-big">${escQ(ans.en)} ${say(ans.en)}</div>`,options:options.map(f=>f.e),answer:ans.e,
  explain:`<b>${escQ(ans.en)}</b> = ${ans.e} ${escQ(ans.es)}.`};});}
const pickQ=a=>a[Math.floor(Math.random()*a.length)];

function pairs(i){return Array.from({length:3},()=>{const list=shuffleQ(FOODS).slice(0,5);
 return{type:'match',cls:i===1?'emoji-left':'',prompt:`<p>${i===0?'Une cada palabra en inglés con su significado.':'Une cada dibujo con su nombre en inglés.'}</p>`,pairs:list.map(f=>i===0?[escQ(f.en),escQ(f.es)]:[f.e,escQ(f.en)]),
  explain:list.map(f=>`${f.e} ${escQ(f.en)} = ${escQ(f.es)}`).join(' · ')};});}

function spell(i){const pool=FOODS.filter(f=>!/\s/.test(f.en)&&(i===0?f.en.length<=5:f.en.length>=6&&f.en.length<=9));return pickN(pool,5).map(f=>{
 const letters=f.en.split('');
 return{type:'order',sep:'',cls:'letters',prompt:`<p>Spell it! · Escribe en inglés:</p><div class="food-big">${f.e}</div><p class="tiny">${escQ(f.es)} · ${letters.length} letras ${say(f.en)}</p>`,
  items:shuffleQ(letters.map(l=>({label:l,value:l}))),answer:letters,explain:`<b>${escQ(f.en)}</b>: ${letters.map(l=>l.toUpperCase()).join(' - ')}. ${pron(f)}`};});}

function restaurant(i){return Array.from({length:6},()=>{const [a,b]=shuffleQ(FOODS).slice(0,2),order=`I want ${withArt(a)} and ${withArt(b)}, please.`;
 const others=shuffleQ(FOODS.filter(f=>f!==a&&f!==b)).slice(0,3),trays=[[a,b],[a,others[0]],[others[1],b],[others[2],a]];
 if(i===0)return{type:'choice',cls:'emoji tray',prompt:`<p>🧑‍🍳 Waiter: <i>What do you want?</i></p><p class="sentence-line">«${escQ(order)}» ${say(order)}</p><p class="tiny">¿Qué bandeja le das?</p>`,options:shuffleQ(trays.map(t=>t[0].e+' '+t[1].e)),answer:a.e+' '+b.e,
  explain:`${escQ(withArt(a))} = ${a.e} ${escQ(a.es)} · ${escQ(withArt(b))} = ${b.e} ${escQ(b.es)}. «Please» = por favor.`};
 const opts=trays.map(t=>`I want ${withArt(t[0])} and ${withArt(t[1])}, please.`);
 return{type:'choice',cls:'stack',prompt:`<p>Quieres pedir esto en el restaurante. ¿Qué dices?</p><div class="food-big">${a.e} ${b.e}</div>`,options:shuffleQ(opts),answer:order,
  explain:`<b>${escQ(order)}</b> ${say(order)} Usamos <b>an</b> antes de vocal (an apple, an egg) y <b>some</b> con comidas que no se cuentan o van en plural (some rice, some French fries).`};});}

function likes(i){return Array.from({length:6},()=>{const f=pickQ(FOODS),w=likeWord(f),yes=Math.random()<.5;
 if(i===0){const right=yes?`I like ${w}.`:`I don't like ${w}.`;
  return{type:'choice',cls:'stack',prompt:`<p>¿Qué dice esta persona?</p><div class="food-big">${f.e} ${yes?'😋 👍':'😖 👎'}</div>`,options:shuffleQ([`I like ${w}.`,`I don't like ${w}.`,`I likes ${w}.`,`I not like ${w}.`]),answer:right,
   explain:`<b>${escQ(right)}</b> ${say(right)} «I like» = me gusta · «I don't like» = no me gusta.`};}
 const q=`Do you like ${w}?`,right=yes?'Yes, I do.':"No, I don't.";
 return{type:'choice',cls:'stack',prompt:`<p>Responde ${yes?'que <b>sí</b> 😋':'que <b>no</b> 😖'}:</p><p class="sentence-line">${escQ(q)} ${say(q)}</p><div class="food-big small">${f.e}</div>`,options:shuffleQ(yes?['Yes, I do.','Yes, I am.','Yes, I like.']:["No, I don't.","No, I'm not.","No, I not."]),answer:right,
  explain:`A «Do you like…?» se responde con <b>do</b>: Yes, I do. / No, I don't. ${say(right)}`};});}

QuizApp({key:'yungaFoodV1',eyebrow:'INGLÉS · VOCABULARY',heroTitle:'Food · Las comidas',
 heroText:'Hamburger, French fries, pizza… Aprende cómo se dicen las comidas en inglés, escúchalas y practica cómo pedir en un restaurante.',
 learn:()=>`<section class="learn"><h2>Vocabulary</h2><p>Toca 🔊 para escuchar cada palabra. La pronunciación escrita es aproximada, para leerla como en español.</p>
  ${Object.entries(FOOD_CATS).map(([cat,name])=>`<h3>${name}</h3><div class="food-grid">${FOODS.filter(f=>f.cat===cat).map(f=>`<div class="food-card"><span class="e">${f.e}</span><b>${escQ(f.en)}</b><small>${escQ(f.es)}</small><small class="pr">«${escQ(f.pr)}»</small>${say(f.en)}</div>`).join('')}</div>`).join('')}
  <h2>Useful phrases</h2><div class="rules">
   <div class="rule"><b>En el restaurante</b><em>What do you want?</em> = ¿Qué quieres?<br><em>I want a pizza, please.</em> ${say('I want a pizza, please.')}<br><em>Thank you!</em> = ¡Gracias!</div>
   <div class="rule"><b>Gustos</b><em>I like pizza.</em> 😋 = Me gusta la pizza.<br><em>I don't like soup.</em> 😖 = No me gusta la sopa.<br><em>Do you like apples?</em> — <em>Yes, I do.</em> / <em>No, I don't.</em></div>
   <div class="rule"><b>a, an, some</b><em>a</em> pizza · <em>an</em> apple (antes de vocal) · <em>some</em> rice, <em>some</em> French fries (lo que no se cuenta o va en plural).</div>
   <div class="rule"><b>¿Sabías que…?</b>En Estados Unidos se dice <em>French fries</em>; en Inglaterra, <em>chips</em>. Y el canguil es <em>popcorn</em> 🍿.</div></div></section>
  <section class="learn platform-cta"><h2>🎮 Aventura en inglés</h2><p>Explora la ciudad de la comida rápida, el mercado y la gran cocina: usa tuberías, elevadores y resortes para atrapar la comida correcta.</p><a class="primary" href="../aventura-ingles/index.html?mundo=food">Jugar el mundo «food» →</a></section>`,
 modes:[
  {id:'imagen',name:'What is it?',icon:'🍔',count:3,desc:'Mira el dibujo y elige su nombre en inglés.',levelName:i=>Object.values(FOOD_CATS)[i],make:picture},
  {id:'dibujo',name:'Busca el dibujo',icon:'🔎',count:2,desc:'Lee o escucha la palabra y encuentra el dibujo.',levelName:i=>['Primeras palabras','Todas las comidas'][i],make:drawing},
  {id:'parejas',name:'Une las parejas',icon:'🔗',count:2,desc:'Inglés con español y dibujos con palabras.',levelName:i=>['Inglés y español','Dibujo y palabra'][i],make:pairs},
  {id:'deletrea',name:'Spell it!',icon:'🔤',count:2,desc:'Ordena las letras para escribir la palabra.',levelName:i=>['Palabras cortas','Palabras largas'][i],make:spell},
  {id:'restaurante',name:'En el restaurante',icon:'🧑‍🍳',count:2,desc:'Entiende un pedido y aprende a pedir.',levelName:i=>['Sirve el pedido','Haz tu pedido'][i],make:restaurant},
  {id:'gusta',name:'I like · I don\'t like',icon:'😋',count:2,desc:'Di lo que te gusta y lo que no.',levelName:i=>['Me gusta / no me gusta','Do you like…?'][i],make:likes}]});
