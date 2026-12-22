'use strict';
/* Inglés · Verbo «to be»: explicación y seis formas de practicar. Datos en ../ingles/data.js */
const say=t=>speakBtn(t);
const line=(html,es)=>`<p class="sentence-line">${html}</p>${es?`<p class="tiny">${escQ(es)}</p>`:''}`;
const pronounSentences=()=>BE_SENTENCES.filter(x=>!x.p),nounSentences=()=>BE_SENTENCES.filter(x=>x.p);
const pickN=(list,n)=>{const out=[];while(out.length<n)out.push(...shuffleQ(list));return out.slice(0,n);};

function chooseBe(i){const pool=i===0?pronounSentences():i===1?nounSentences():BE_SENTENCES;return pickN(pool,8).map(x=>({type:'choice',
 prompt:`<p>Completa con <b>am</b>, <b>is</b> o <b>are</b>:</p>${line(`${escQ(x.s)} <mark>___</mark> ${escQ(x.r)}.`,x.es)}`,options:['am','is','are'],answer:x.v,
 explain:`${beWhy(x)}<span class="sentence-line small">${escQ(beFull(x))} ${say(beFull(x))}</span>`}));}

function pairs(i){return Array.from({length:3},()=>{let list;
 if(i===0)list=shuffleQ(BE_PRONOUNS).slice(0,5).map(p=>[p.en==='I'?'I':p.en,p.es]);
 else if(i===1)list=shuffleQ(BE_PRONOUNS).slice(0,5).map(p=>[`${p.en==='I'?'I':p.en} ${p.be}`,p.short]);
 else{const by={};for(const x of shuffleQ(nounSentences()))by[x.p]??=x;list=Object.values(by).slice(0,5).map(x=>[x.s,x.p]);}
 return{type:'match',prompt:`<p>${i===0?'Une cada pronombre con su significado en español.':i===1?'Une la forma completa con la forma corta (contracción).':'¿Qué pronombre reemplaza a cada sujeto?'}</p>`,pairs:list.map(([a,b])=>[escQ(a),escQ(b)]),
  explain:i===0?'I = yo · you = tú · he = él · she = ella · it = cosa o animal · we = nosotros · they = ellos.':i===1?"El apóstrofo (') reemplaza las letras que se quitan: I am → I'm, she is → she's, they are → they're.":'Una persona: he o she. Una cosa o un animal: it. Varias personas o cosas: they. Yo y otra persona: we.'};});}

function negatives(i){return pickN(BE_SENTENCES,6).map(x=>{const right=beNeg(x,true);
 if(i===0){const wrong=Object.keys(BE_NEG).filter(v=>v!==x.v).map(v=>beNeg({...x,v},true));
  return{type:'choice',cls:'stack',prompt:`<p>¿Cuál es la oración <b>negativa</b> correcta?</p>${line(escQ(beFull(x))+' '+say(beFull(x)),x.es)}`,options:shuffleQ([right,...wrong,`${x.s} not ${x.r}.`]),answer:right,
   explain:`Para negar, agrega <b>not</b> después de <b>${x.v}</b>: ${escQ(beNeg(x,false))} = <b>${escQ(right)}</b> ${say(right)}`};}
 return{type:'choice',prompt:`<p>Completa la oración negativa:</p>${line(`${escQ(x.s)} <mark>___</mark> ${escQ(x.r)}.`,x.esn)}`,options:["'m not","isn't","aren't"],answer:BE_NEG[x.v],
  explain:`${beWhy(x)} En negativo: <b>${escQ(right)}</b> ${say(right)}`};});}

function questions(i){return pickN(BE_QUESTIONS,6).map(x=>{const q=`${x.v} ${x.s} ${x.r}?`;
 if(i===0)return{type:'choice',prompt:`<p>Completa la pregunta:</p>${line(`<mark>___</mark> ${escQ(x.s)} ${escQ(x.r)}?`,x.es)}`,options:['Am','Is','Are'],answer:x.v,
  explain:`En las preguntas, <b>am, is o are</b> va <b>antes</b> del sujeto: <b>${escQ(q)}</b> ${say(q)}`};
 const yes=Math.random()<.5,ans=yes?beYes(x):beNo(x),wrong=yes?beYesWrong(x):beNoWrong(x);
 return{type:'choice',cls:'stack',prompt:`<p>Responde que ${yes?'<b>sí</b> 👍':'<b>no</b> 👎'}:</p>${line(escQ(q)+' '+say(q),x.es)}`,options:shuffleQ([ans,...wrong]),answer:ans,
  explain:`Respuesta corta: <b>${escQ(ans)}</b> ${say(ans)} ${yes?'Con «Yes» la respuesta corta no lleva contracción: no se dice «Yes, she\'s».':'Con «No» se usa la forma corta: isn\'t, aren\'t o \'m not.'}${x.s==='you'||x.s==='I'?' Si te preguntan con «you», respondes con «I» (y al revés).':''}`};});}

function orderQ(i){return pickN(BE_SENTENCES,5).map(x=>{const kind=i===0?'a':Math.random()<.5?'n':'q',text=kind==='a'?beFull(x):kind==='n'?beNeg(x,true):beQuestion(x);
 const words=text.replace(/[.?]$/,'').split(' ');
 return{type:'order',sep:'',cls:'words',prompt:`<p>Ordena las palabras para formar ${kind==='q'?'la <b>pregunta</b>':kind==='n'?'la oración <b>negativa</b>':'la oración'}:</p><p class="tiny">${escQ(kind==='a'?x.es:kind==='n'?x.esn:'¿'+x.es.replace(/\.$/,'')+'?')}</p>`,
  items:shuffleQ(words.map(w=>({label:w,value:w}))),answer:words,
  explain:`<span class="sentence-line small">${escQ(text)} ${say(text)}</span>${kind==='q'?'En la pregunta, el verbo va primero.':''}`};});}

function translate(i){return pickN(BE_SENTENCES,6).map(x=>{const neg=i===1&&Math.random()<.6,right=neg?beNeg(x,true):beFull(x);
 const wrong=['am','is','are'].filter(v=>v!==x.v).map(v=>neg?beNeg({...x,v},true):beFull({...x,v}));
 return{type:'choice',cls:'stack',prompt:`<p>¿Cómo se dice en inglés?</p><p class="sentence-line"><b>${escQ(neg?x.esn:x.es)}</b></p>`,options:shuffleQ([right,...wrong]),answer:right,
  explain:`<b>${escQ(right)}</b> ${say(right)} ${beWhy(x)}`};});}

QuizApp({key:'yungaToBeV1',eyebrow:'INGLÉS · GRAMMAR',heroTitle:'The verb «to be»',
 heroText:'El verbo «to be» significa ser o estar. Es el verbo más usado en inglés: sirve para decir quién eres, cómo estás, dónde estás y cuántos años tienes.',
 learn:()=>`<section class="learn"><h2>I am · You are · He is</h2>
  <div class="table-wrap"><table class="be-table"><thead><tr><th>Sujeto</th><th>to be</th><th>Forma corta</th><th>Negativa</th><th>Español</th></tr></thead><tbody>
  ${BE_PRONOUNS.map(p=>`<tr><td><b>${p.en==='I'?'I':p.en}</b></td><td class="be-${p.be}">${p.be}</td><td>${p.short} ${say(p.short)}</td><td>${p.be==='am'?"I'm not":`${p.en} ${BE_NEG[p.be]}`}</td><td>${p.es}</td></tr>`).join('')}</tbody></table></div>
  <div class="rules">
   <div class="rule"><b>am · is · are</b><em>I</em> → am. <em>He, she, it</em> (una sola persona, animal o cosa) → is. <em>You, we, they</em> → are.<br>My mom <em>is</em> a doctor. · My friends <em>are</em> funny.</div>
   <div class="rule"><b>Negativa: agrega «not»</b>She is <em>not</em> hungry = She <em>isn't</em> hungry.<br>They are <em>not</em> at school = They <em>aren't</em> at school.<br>I am not = <em>I'm not</em>.</div>
   <div class="rule"><b>Preguntas: el verbo va primero</b><em>Are</em> you happy? · <em>Is</em> she your sister?<br>Respuestas cortas: <em>Yes, I am.</em> · <em>No, she isn't.</em></div>
   <div class="rule"><b>¡Cuidado con la edad!</b>En español decimos «tengo diez años», pero en inglés se usa to be: <em>I am ten years old.</em> ${say('I am ten years old.')}<br>Y «tengo hambre» es <em>I am hungry</em>.</div></div>
  <p class="note">Toca 🔊 para escuchar la pronunciación (depende de las voces de tu dispositivo).</p></section>
  <section class="learn platform-cta"><h2>🎮 Aventura en inglés</h2><p>Un juego de plataformas con escaleras, elevadores, tuberías y resortes. Explora cada zona, encuentra <b>am, is o are</b> y abre las barreras.</p><a class="primary" href="../aventura-ingles/index.html?mundo=tobe">Jugar el mundo «to be» →</a></section>`,
 modes:[
  {id:'elige',name:'am, is o are',icon:'🧩',count:3,desc:'Completa la oración con la forma correcta.',levelName:i=>['Con pronombres','Con nombres','Mezcla'][i],make:chooseBe},
  {id:'parejas',name:'Une las parejas',icon:'🔗',count:3,desc:'Pronombres, formas cortas y sujetos.',levelName:i=>['Pronombres','Formas cortas','¿Qué pronombre?'][i],make:pairs},
  {id:'negativa',name:'Oraciones negativas',icon:'🚫',count:2,desc:"isn't, aren't y 'm not.",levelName:i=>['Elige la negativa','Completa'][i],make:negatives},
  {id:'preguntas',name:'Preguntas y respuestas',icon:'❓',count:2,desc:'Am, Is o Are al inicio y respuestas cortas.',levelName:i=>['Haz la pregunta','Responde'][i],make:questions},
  {id:'ordena',name:'Ordena la oración',icon:'🔀',count:2,desc:'Toca las palabras en el orden correcto.',levelName:i=>['Afirmativas','Negativas y preguntas'][i],make:orderQ},
  {id:'traduce',name:'¿Cómo se dice?',icon:'💬',count:2,desc:'Del español al inglés.',levelName:i=>['Afirmativas','Con negativas'][i],make:translate}]});
