'use strict';
/* Banco de sinónimos y antónimos para 6.º EGB.
   Cada palabra aparece una sola vez en todo el banco, así los distractores nunca son respuestas correctas por casualidad.
   ex: oración de ejemplo; la palabra va entre llaves. */
const WORDS=[
 {w:'feliz',syn:['contento','alegre'],ant:['triste','apenado'],ex:'Pedro está muy {feliz} con su regalo.'},
 {w:'rápido',syn:['veloz','ágil'],ant:['lento','pausado'],ex:'El perro corrió {rápido} hacia la puerta.'},
 {w:'grande',syn:['enorme','gigante'],ant:['pequeño','diminuto'],ex:'Vimos un árbol {grande} en el parque.'},
 {w:'bonito',syn:['lindo','hermoso'],ant:['feo','horrible'],ex:'Mi abuela tiene un jardín {bonito}.'},
 {w:'empezar',syn:['comenzar','iniciar'],ant:['terminar','acabar'],ex:'La clase va a {empezar} a las siete.'},
 {w:'subir',syn:['ascender','trepar'],ant:['bajar','descender'],ex:'Vamos a {subir} la montaña el sábado.'},
 {w:'valiente',syn:['valeroso','audaz'],ant:['cobarde','miedoso'],ex:'El bombero {valiente} apagó el fuego.'},
 {w:'limpio',syn:['aseado','pulcro'],ant:['sucio','manchado'],ex:'Dejé mi cuarto {limpio} antes de salir.'},
 {w:'caliente',syn:['cálido','ardiente'],ant:['frío','helado'],ex:'Hoy es un día {caliente}.'},
 {w:'fácil',syn:['sencillo','simple'],ant:['difícil','complicado'],ex:'La tarea de hoy fue {fácil}.'},
 {w:'alto',syn:['elevado'],ant:['bajo'],ex:'El edificio es muy {alto}.'},
 {w:'viejo',syn:['antiguo','anciano'],ant:['nuevo','joven'],ex:'Encontré un libro {viejo} en la biblioteca.',okSyn:['antiguo'],okAnt:['nuevo']},
 {w:'abrir',syn:['destapar'],ant:['cerrar','tapar'],ex:'Ayúdame a {abrir} la botella.'},
 {w:'claro',syn:['luminoso','iluminado'],ant:['oscuro','sombrío'],ex:'El salón es {claro} por las mañanas.'},
 {w:'lleno',syn:['repleto','colmado'],ant:['vacío'],ex:'El bus llegó {lleno} de pasajeros.'},
 {w:'amable',syn:['cordial','gentil'],ant:['grosero','descortés'],ex:'El vecino fue {amable} con nosotros.'},
 {w:'cerca',syn:['próximo'],ant:['lejos','distante']},
 {w:'mucho',syn:['bastante','abundante'],ant:['poco','escaso'],ex:'Hoy llovió {mucho} en Quito.',okSyn:['bastante'],okAnt:['poco']},
 {w:'ganar',syn:['vencer','triunfar'],ant:['perder'],ex:'Nuestro equipo va a {ganar}.'},
 {w:'dormir',syn:['descansar','reposar'],ant:['despertar'],ex:'Me gusta {dormir} temprano.'},
 {w:'hablar',syn:['conversar','charlar'],ant:['callar'],ex:'Quiero {hablar} con mi prima.',okAnt:[]},
 {w:'llorar',syn:['sollozar','lagrimear'],ant:['reír'],ex:'El bebé empezó a {llorar}.'},
 {w:'fuerte',syn:['robusto','resistente'],ant:['débil','frágil'],ex:'El puente es muy {fuerte}.'},
 {w:'rico',syn:['adinerado','acaudalado'],ant:['pobre'],ex:'El comerciante {rico} ayudó al pueblo.'},
 {w:'tranquilo',syn:['calmado','sereno'],ant:['nervioso','inquieto'],ex:'Mi hermano estaba {tranquilo} antes del examen.'},
 {w:'mojado',syn:['húmedo','empapado'],ant:['seco'],ex:'Llegué {mojado} por la lluvia.'},
 {w:'dar',syn:['entregar','regalar'],ant:['recibir','quitar'],ex:'Voy a {dar} un regalo.',okSyn:['entregar'],okAnt:['recibir']},
 {w:'entrar',syn:['ingresar'],ant:['salir'],ex:'Podemos {entrar} a las nueve.'},
 {w:'ordenado',syn:['organizado'],ant:['desordenado'],ex:'Mi escritorio está {ordenado}.'},
 {w:'cómodo',syn:['confortable'],ant:['incómodo'],ex:'Este sillón es muy {cómodo}.'},
 {w:'posible',syn:['factible'],ant:['imposible'],ex:'Es {posible} terminar el proyecto hoy.'},
 {w:'alegría',syn:['felicidad','gozo'],ant:['tristeza'],ex:'Sentí mucha {alegría} al verte.',okSyn:['felicidad']},
 {w:'mirar',syn:['observar','contemplar'],ant:[],ex:'Me gusta {mirar} las estrellas.'},
 {w:'caminar',syn:['andar','pasear'],ant:[],ex:'Vamos a {caminar} por el parque.'},
 {w:'casa',syn:['hogar','vivienda'],ant:[],ex:'Mi {casa} tiene un patio con flores.'},
 {w:'maestro',syn:['profesor','docente'],ant:[],ex:'El {maestro} explicó la lección.'}];

const pickW=a=>a[Math.floor(Math.random()*a.length)];
const shuffleW=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
/* Palabras sin relación con e (de otras entradas). */
function unrelated(e,n){return shuffleW(WORDS.filter(x=>x!==e)).slice(0,n).map(x=>pickW([x.w,...x.syn,...x.ant]));}
/* Una decisión: busca un sinónimo o un antónimo de una palabra.
   Opciones: la correcta, la trampa (del tipo contrario, si existe) y palabras sin relación. */
function makeChoice(type,count=3,used=new Set()){
 const pool=WORDS.filter(e=>(type==='syn'?e.syn.length:e.ant.length)&&!used.has(e.w));
 const e=pickW(pool.length?pool:WORDS.filter(x=>type==='syn'?x.syn.length:x.ant.length));used.add(e.w);
 const correct=pickW(type==='syn'?e.syn:e.ant),trapList=type==='syn'?e.ant:e.syn;
 const others=[];if(trapList.length)others.push(pickW(trapList));others.push(...unrelated(e,count));
 const options=shuffleW([correct,...[...new Set(others)].slice(0,count-1)]);
 const why=w=>e.syn.includes(w)?`«${w}» es sinónimo de «${e.w}»: significan algo parecido.`:e.ant.includes(w)?`«${w}» es antónimo de «${e.w}»: significa lo contrario.`:`«${w}» no tiene relación con «${e.w}».`;
 return{type,entry:e,word:e.w,correct,options,why};}
