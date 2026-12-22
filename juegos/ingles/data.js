'use strict';
/* Datos de Inglés (6.º EGB): el verbo «to be» y las comidas.
   Los usan los juegos de práctica (to-be, food) y el plataformero «Aventura en inglés». */
const pickE=a=>a[Math.floor(Math.random()*a.length)];
const shuffleE=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};

/* ---------- Verbo to be ---------- */
const BE_PRONOUNS=[{en:'I',es:'yo',be:'am',short:"I'm"},{en:'you',es:'tú / usted / ustedes',be:'are',short:"you're"},{en:'he',es:'él',be:'is',short:"he's"},{en:'she',es:'ella',be:'is',short:"she's"},{en:'it',es:'eso (una cosa o un animal)',be:'is',short:"it's"},{en:'we',es:'nosotros / nosotras',be:'are',short:"we're"},{en:'they',es:'ellos / ellas',be:'are',short:"they're"}];
const BE_NEG={am:"'m not",is:"isn't",are:"aren't"};
/* s: sujeto · v: verbo · r: resto · es: traducción · p: pronombre que reemplaza al sujeto */
const BE_SENTENCES=[
 {s:'I',v:'am',r:'ten years old',es:'Yo tengo diez años.',esn:'Yo no tengo diez años.'},
 {s:'I',v:'am',r:'happy',es:'Yo estoy feliz.',esn:'Yo no estoy feliz.'},
 {s:'I',v:'am',r:'a student',es:'Yo soy estudiante.',esn:'Yo no soy estudiante.'},
 {s:'I',v:'am',r:'from Ecuador',es:'Yo soy de Ecuador.',esn:'Yo no soy de Ecuador.'},
 {s:'You',v:'are',r:'my best friend',es:'Tú eres mi mejor amigo.',esn:'Tú no eres mi mejor amigo.'},
 {s:'You',v:'are',r:'very tall',es:'Tú eres muy alto.',esn:'Tú no eres muy alto.'},
 {s:'He',v:'is',r:'my brother',es:'Él es mi hermano.',esn:'Él no es mi hermano.'},
 {s:'He',v:'is',r:'hungry',es:'Él tiene hambre.',esn:'Él no tiene hambre.'},
 {s:'She',v:'is',r:'my teacher',es:'Ella es mi profesora.',esn:'Ella no es mi profesora.'},
 {s:'She',v:'is',r:'in the kitchen',es:'Ella está en la cocina.',esn:'Ella no está en la cocina.'},
 {s:'It',v:'is',r:'a big dog',es:'Es un perro grande.',esn:'No es un perro grande.'},
 {s:'It',v:'is',r:'cold today',es:'Hoy hace frío.',esn:'Hoy no hace frío.'},
 {s:'We',v:'are',r:'in the classroom',es:'Nosotros estamos en el aula.',esn:'Nosotros no estamos en el aula.'},
 {s:'We',v:'are',r:'friends',es:'Nosotros somos amigos.',esn:'Nosotros no somos amigos.'},
 {s:'They',v:'are',r:'at the park',es:'Ellos están en el parque.',esn:'Ellos no están en el parque.'},
 {s:'They',v:'are',r:'my cousins',es:'Ellos son mis primos.',esn:'Ellos no son mis primos.'},
 {s:'My mom',v:'is',r:'a doctor',es:'Mi mamá es doctora.',esn:'Mi mamá no es doctora.',p:'She'},
 {s:'Pedro',v:'is',r:'ten years old',es:'Pedro tiene diez años.',esn:'Pedro no tiene diez años.',p:'He'},
 {s:'The cat',v:'is',r:'black',es:'El gato es negro.',esn:'El gato no es negro.',p:'It'},
 {s:'My friends',v:'are',r:'funny',es:'Mis amigos son divertidos.',esn:'Mis amigos no son divertidos.',p:'They'},
 {s:'Ana and I',v:'are',r:'sisters',es:'Ana y yo somos hermanas.',esn:'Ana y yo no somos hermanas.',p:'We'},
 {s:'The pizza',v:'is',r:'hot',es:'La pizza está caliente.',esn:'La pizza no está caliente.',p:'It'},
 {s:'The apples',v:'are',r:'red',es:'Las manzanas son rojas.',esn:'Las manzanas no son rojas.',p:'They'}];
/* Preguntas naturales con su respuesta corta */
const BE_QUESTIONS=[
 {v:'Are',s:'you',r:'hungry',es:'¿Tienes hambre?',a:'I',av:'am'},
 {v:'Is',s:'he',r:'your brother',es:'¿Es él tu hermano?',a:'he',av:'is'},
 {v:'Is',s:'she',r:'your teacher',es:'¿Es ella tu profesora?',a:'she',av:'is'},
 {v:'Is',s:'it',r:'a cat',es:'¿Es un gato?',a:'it',av:'is'},
 {v:'Are',s:'they',r:'at school',es:'¿Están ellos en la escuela?',a:'they',av:'are'},
 {v:'Are',s:'we',r:'late',es:'¿Estamos atrasados?',a:'we',av:'are'},
 {v:'Am',s:'I',r:'your friend',es:'¿Soy tu amigo?',a:'you',av:'are'},
 {v:'Is',s:'the pizza',r:'hot',es:'¿Está caliente la pizza?',a:'it',av:'is'}];
const SHORT={am:"'m",is:"'s",are:"'re"};
const beYes=x=>`Yes, ${x.a} ${x.av}.`,beNo=x=>x.av==='am'?"No, I'm not.":`No, ${x.a} ${BE_NEG[x.av]}.`;
const beYesWrong=x=>[`Yes, ${x.a}${SHORT[x.av]}.`,`Yes, ${x.a} ${x.av==='is'?'are':'is'}.`];
const beNoWrong=x=>[`No, ${x.a} not.`,x.av==='am'?"No, I isn't.":`No, ${x.a} ${BE_NEG[x.av==='is'?'are':'is']}.`];
/* Convierte una oración en pregunta: «My mom is a doctor.» → «Is my mom a doctor?» */
const beQuestion=x=>`${x.v[0].toUpperCase()+x.v.slice(1)} ${x.s==='I'||/^(Pedro|Ana)/.test(x.s)?x.s:x.s[0].toLowerCase()+x.s.slice(1)} ${x.r}?`;
const beFull=x=>`${x.s} ${x.v} ${x.r}.`;
const beNeg=(x,short)=>short?(x.v==='am'?`${x.s}'m not ${x.r}.`:`${x.s} ${BE_NEG[x.v]} ${x.r}.`):`${x.s} ${x.v} not ${x.r}.`;
const beWhy=x=>x.v==='am'?'Con <b>I</b> siempre se usa <b>am</b>.':x.v==='is'?`<b>${x.p||x.s}</b> es una sola persona, animal o cosa (he, she, it): se usa <b>is</b>.${x.p?` («${x.s}» = <b>${x.p}</b>)`:''}`:`<b>${x.p||x.s}</b> se usa con <b>are</b> (you, we, they).${x.p?` («${x.s}» = <b>${x.p}</b>)`:''}`;
/* Sujetos para elegir: el correcto y uno de cada uno de los otros grupos (para que solo uno sirva) */
const BE_GROUP={am:['I'],is:['He','She','It'],are:['You','We','They']};
function beSubjectOptions(x){const others=Object.keys(BE_GROUP).filter(v=>v!==x.v);return shuffleE([x.s,...others.map(v=>pickE(BE_GROUP[v]))]);}

/* ---------- Comidas ---------- */
/* cat: fast (comida rápida), fruit (frutas y verduras), meal (desayuno, almuerzo y bebidas) · pr: cómo se pronuncia, aproximado */
const FOODS=[
 {en:'hamburger',es:'hamburguesa',e:'🍔',cat:'fast',pr:'JÁM-bur-guer'},
 {en:'French fries',es:'papas fritas',e:'🍟',cat:'fast',pr:'french FRÁIS'},
 {en:'pizza',es:'pizza',e:'🍕',cat:'fast',pr:'PÍT-sa'},
 {en:'hot dog',es:'hot dog (perro caliente)',e:'🌭',cat:'fast',pr:'JAT dog'},
 {en:'sandwich',es:'sánduche',e:'🥪',cat:'fast',pr:'SÁND-uich'},
 {en:'popcorn',es:'canguil',e:'🍿',cat:'fast',pr:'PÁP-corn'},
 {en:'taco',es:'taco',e:'🌮',cat:'fast',pr:'TÁ-co'},
 {en:'ice cream',es:'helado',e:'🍦',cat:'fast',pr:'ÁIS crim'},
 {en:'donut',es:'dona',e:'🍩',cat:'fast',pr:'DÓU-nat'},
 {en:'chicken',es:'pollo',e:'🍗',cat:'fast',pr:'CHÍ-ken'},
 {en:'apple',es:'manzana',e:'🍎',cat:'fruit',pr:'Á-pol'},
 {en:'banana',es:'guineo',e:'🍌',cat:'fruit',pr:'ba-NÁ-na'},
 {en:'orange',es:'naranja',e:'🍊',cat:'fruit',pr:'Ó-ranch'},
 {en:'strawberry',es:'frutilla',e:'🍓',cat:'fruit',pr:'STRÓ-be-ri'},
 {en:'grapes',es:'uvas',e:'🍇',cat:'fruit',pr:'GRÉIPS'},
 {en:'watermelon',es:'sandía',e:'🍉',cat:'fruit',pr:'UÓ-ter-me-lon'},
 {en:'pineapple',es:'piña',e:'🍍',cat:'fruit',pr:'PÁIN-a-pol'},
 {en:'lemon',es:'limón',e:'🍋',cat:'fruit',pr:'LÉ-mon'},
 {en:'carrot',es:'zanahoria',e:'🥕',cat:'fruit',pr:'KÉ-rot'},
 {en:'tomato',es:'tomate',e:'🍅',cat:'fruit',pr:'to-MÉI-tou'},
 {en:'corn',es:'choclo',e:'🌽',cat:'fruit',pr:'CORN'},
 {en:'potato',es:'papa',e:'🥔',cat:'fruit',pr:'po-TÉI-tou'},
 {en:'bread',es:'pan',e:'🍞',cat:'meal',pr:'BRED'},
 {en:'cheese',es:'queso',e:'🧀',cat:'meal',pr:'CHÍIS'},
 {en:'egg',es:'huevo',e:'🥚',cat:'meal',pr:'EG'},
 {en:'milk',es:'leche',e:'🥛',cat:'meal',pr:'MILK'},
 {en:'juice',es:'jugo',e:'🧃',cat:'meal',pr:'YÚUS'},
 {en:'water',es:'agua',e:'💧',cat:'meal',pr:'UÓ-ter'},
 {en:'rice',es:'arroz',e:'🍚',cat:'meal',pr:'RÁIS'},
 {en:'soup',es:'sopa',e:'🍲',cat:'meal',pr:'SÚUP'},
 {en:'salad',es:'ensalada',e:'🥗',cat:'meal',pr:'SÁ-lad'},
 {en:'cake',es:'pastel',e:'🍰',cat:'meal',pr:'KÉIK'},
 {en:'cookie',es:'galleta',e:'🍪',cat:'meal',pr:'KÚ-ki'},
 {en:'fish',es:'pescado',e:'🐟',cat:'meal',pr:'FISH'},
 {en:'spaghetti',es:'tallarines',e:'🍝',cat:'meal',pr:'spa-GUÉ-ti'},
 {en:'pancakes',es:'panqueques',e:'🥞',cat:'meal',pr:'PÁN-keiks'}];
const FOOD_CATS={fast:'Comida rápida',fruit:'Frutas y verduras',meal:'Desayuno, almuerzo y bebidas'};
/* La comida correcta y otras de la misma categoría (o de cualquiera si faltan) */
function foodOptions(cat,count,used){const pool=FOODS.filter(f=>!cat||f.cat===cat),fresh=pool.filter(f=>!used?.has(f.en));const ans=pickE(fresh.length?fresh:pool);used?.add(ans.en);
 const others=shuffleE(pool.filter(f=>f!==ans)).slice(0,count-1);while(others.length<count-1){const f=pickE(FOODS);if(f!==ans&&!others.includes(f))others.push(f);}return{ans,options:shuffleE([ans,...others])};}

/* ---------- Escuchar en inglés ---------- */
function sayEn(text){try{const s=window.speechSynthesis;if(!s)return false;s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.85;const v=s.getVoices().find(v=>/^en(-|_)US/i.test(v.lang))||s.getVoices().find(v=>/^en/i.test(v.lang));if(v)u.voice=v;s.speak(u);return true;}catch{return false;}}
const speakBtn=(text,label='Escuchar')=>`<button type="button" class="speak" data-say="${String(text).replace(/"/g,'&quot;')}" aria-label="${label}: ${String(text).replace(/"/g,'&quot;')}">🔊</button>`;
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b){e.preventDefault();e.stopPropagation();sayEn(b.dataset.say);}},true);
if(typeof module!=='undefined'&&module.exports)module.exports={BE_PRONOUNS,BE_SENTENCES,BE_QUESTIONS,beYes,beNo,beYesWrong,beNoWrong,beQuestion,BE_GROUP,BE_NEG,beFull,beNeg,beSubjectOptions,FOODS,FOOD_CATS,foodOptions,shuffleE,pickE};
