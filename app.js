'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Claves de almacenamiento (no cambiar: guardan el progreso) ---------- */
const META='yunga-school-focus-v1',UI='yunga-school-ui-v1';
const KEYS={mcm:'islaMcmProgressV1',fracciones:'fractionMissionV1',operaciones:'yungaOperationsV1',bioexploradores:'bioexploradores-v1',jerarquia:'yungaJerarquiaV1',oraciones:'yungaOracionesV1',endocrino:'yungaEndocrinoV1',multiplicacion:'yungaMultiplicacionV1',romanos:'yungaRomanosV1',sinonimos:'yungaSinonimosV1','camino-palabras':'yungaCaminoPalabrasV1',analogias:'yungaAnalogiasV1','to-be':'yungaToBeV1',food:'yungaFoodV1','aventura-ingles':'yungaAventuraInglesV1'};
const BIO=[['animal','🧫','Célula animal','Arma sus nueve piezas y reconoce sus partes.','cells','animal'],['plant','🌿','Célula vegetal','Descubre la pared celular y los cloroplastos.','cells','plant'],['scope','🔬','Mi microscopio','Coloca sus partes y enfoca una muestra.','scope'],['microbes','🦠','Microorganismos','Clasifica bacterias, protoctistas, hongos y virus.','microbes'],['animals','🐢','Vertebrados e invertebrados','Investiga quién tiene columna vertebral.','animals'],['memory','🦉','Parejas de animales','Une cada animal con su grupo.','memory'],['cycle','🌻','De semilla a planta','Ordena las etapas de crecimiento.','cycle'],['ecoScene','🌳','Descubre el ecosistema','Explora seres vivos y elementos físicos.','ecoScene'],['ecoRoles','🍄','Los roles de la vida','Productores, consumidores y descomponedores.','ecoRoles'],['ecoChains','🔗','Cadenas alimentarias','Conecta la energía en tierra y en el agua.','ecoChains'],['ecoEcuador','🇪🇨','Expedición Ecuador','Explora ecosistemas, flora y fauna del país.','ecoEcuador'],['ecoAdapt','🌵','Adaptaciones','Conecta cada característica con su ventaja.','ecoAdapt']];
const ENDO_IDS=['mapa','parejas','situaciones','verdadero'];
const OPS=['sum','sub','mul','div'].flatMap(op=>Array.from({length:4},(_,i)=>op+'-'+i));
const HIER_IDS=[['ruta',12],['completar',6],['unir',4],['detective',4]].flatMap(([mode,n])=>Array.from({length:n},(_,i)=>mode+'-'+i));
const LANG_IDS=[['identifica',6],['completar',6],['unir',4],['ordenar',4]].flatMap(([mode,n])=>Array.from({length:n},(_,i)=>mode+'-'+i));
const MULT_IDS=[['tabla',9],['mixtas',3],['factor',3],['cifras',4],['problemas',4]].flatMap(([mode,n])=>Array.from({length:n},(_,i)=>mode+'-'+i));
const ROMAN_IDS=[['leer',4],['escribir',4],['valido',2],['ordenar',2]].flatMap(([mode,n])=>Array.from({length:n},(_,i)=>mode+'-'+i));
const SYN_IDS=[['sinonimo',3],['antonimo',3],['clasifica',2],['oracion',2],['intruso',2],['pista',2]].flatMap(([mode,n])=>Array.from({length:n},(_,i)=>mode+'-'+i));
const PATH_IDS=Array.from({length:8},(_,i)=>'nivel-'+i);
const ANALOGY_IDS=['ani','opu','par','ofi','cue','num','boss'];
const TOBE_IDS=[['elige',3],['parejas',3],['negativa',2],['preguntas',2],['ordena',2],['traduce',2]].flatMap(([mode,n])=>Array.from({length:n},(_,i)=>mode+'-'+i));
const FOOD_IDS=[['imagen',3],['dibujo',2],['parejas',2],['deletrea',2],['restaurante',2],['gusta',2]].flatMap(([mode,n])=>Array.from({length:n},(_,i)=>mode+'-'+i));
const ADV_IDS=['tobe-0','tobe-1','tobe-2','food-0','food-1','food-2'];
const IDS={'to-be':TOBE_IDS,food:FOOD_IDS,'aventura-ingles':ADV_IDS,sinonimos:SYN_IDS,'camino-palabras':PATH_IDS,analogias:ANALOGY_IDS,multiplicacion:MULT_IDS,romanos:ROMAN_IDS,mcm:Array.from({length:12},(_,i)=>String(i)),fracciones:Array.from({length:10},(_,i)=>String(i)),operaciones:OPS,bioexploradores:BIO.map(b=>b[0]),endocrino:ENDO_IDS,jerarquia:HIER_IDS,oraciones:LANG_IDS};
const GAMES=[{id:'multiplicacion',name:'Repaso de multiplicaciones',course:'matematicas',kind:'retos'},{id:'mcm',name:'Isla MCM',course:'matematicas',kind:'misiones'},{id:'fracciones',name:'Misión Fracciones',course:'matematicas',kind:'planetas'},{id:'operaciones',name:'Taller de fracciones',course:'matematicas',kind:'retos'},{id:'jerarquia',name:'Jerarquía de operaciones',course:'matematicas',kind:'retos'},{id:'romanos',name:'Números romanos',course:'matematicas',kind:'retos'},{id:'bioexploradores',name:'Bioexploradores',course:'ciencias',kind:'insignias'},{id:'endocrino',name:'Misión Endocrina',course:'ciencias',kind:'retos'},{id:'oraciones',name:'El taller de las oraciones',course:'lengua',kind:'retos'},{id:'sinonimos',name:'Sinónimos y antónimos',course:'lengua',kind:'retos'},{id:'camino-palabras',name:'Camino de palabras',course:'lengua',kind:'niveles'},{id:'analogias',name:'Blottito Analogías',course:'lengua',kind:'mundos'},{id:'to-be',name:'The verb «to be»',course:'ingles',kind:'retos'},{id:'food',name:'Food · Las comidas',course:'ingles',kind:'retos'},{id:'aventura-ingles',name:'Aventura en inglés',course:'ingles',kind:'niveles'}];

/* ---------- Lectura del progreso ---------- */
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function score(v){return Number.isInteger(v)&&v>=0&&v<=3?v:0;}
function meta(){const m=read(META,{});return{name:typeof m.name==='string'&&m.name.trim()?m.name.trim().slice(0,40):'Exploradora',lastGame:GAMES.some(g=>g.id===m.lastGame)?m.lastGame:null};}
function values(id){const array=id==='mcm'||id==='fracciones',v=read(KEYS[id],array?[]:{});return IDS[id].map((k,i)=>score(array?v?.[i]:v?.[k]));}
/* Progreso de una parte de un juego: todo, un prefijo («sum», «ruta»…) o una clave exacta. */
function part(id,filter){const v=values(id),ids=IDS[id];let done=0,stars=0,total=0;ids.forEach((k,i)=>{if(filter&&k!==filter&&!k.startsWith(filter+'-'))return;total++;stars+=v[i];if(v[i])done++;});return{done,stars,total};}
function summary(id){return part(id);}
function totals(){const v=GAMES.map(g=>summary(g.id));return{done:v.reduce((s,x)=>s+x.done,0),stars:v.reduce((s,x)=>s+x.stars,0),total:v.reduce((s,x)=>s+x.total,0)};}
function saveMeta(m){try{localStorage.setItem(META,JSON.stringify(m));return true;}catch{toast('Este navegador no permite guardar los cambios.');return false;}}
function ui(){const u=read(UI,{});return{drawer:u.drawer!==false,view:u.view==='list'?'list':'card'};}
function saveUi(patch){try{localStorage.setItem(UI,JSON.stringify({...ui(),...patch}));}catch{}}

/* ---------- Cursos, temas y actividades ---------- */
const act=(type,name,href,desc,game,filter)=>({type,name,href,desc,game,filter});
const COURSES=[
 {id:'matematicas',code:'MAT-6',name:'Matemáticas',category:'6.º EGB · Matemáticas',color:'math',glyph:'123',summary:'Repaso de multiplicaciones, múltiplos y MCM, fracciones, jerarquía de operaciones y números romanos, con un bingo para la clase.',sections:[
  {title:'General',items:[{type:'label',html:'<p><b>Bienvenida al curso.</b> Cada tema tiene una explicación corta y actividades para practicar. No hay cronómetro: puedes usar pistas y repetir todas las veces que quieras. Siempre se guarda tu mejor resultado.</p>'}]},
  {title:'Repaso · Multiplicaciones',summary:'Las tablas del 2 al 10, el factor que falta, la multiplicación de varias cifras y problemas.',items:[
   {type:'label',html:'<p>Multiplicar es sumar el mismo número varias veces: <b>4 × 3 = 3 + 3 + 3 + 3 = 12</b>. El orden de los factores no cambia el producto, y para multiplicar números grandes podemos hacerlo <b>por partes</b>: 14 × 6 = 10 × 6 + 4 × 6 = 60 + 24 = 84.</p>'},
   act('lesson','Explicación y tabla de multiplicar interactiva','juegos/multiplicacion/index.html','Qué es multiplicar, propiedades, trucos y una tabla para explorar con puntos.'),
   act('quiz','Tablas del 2 al 10','juegos/multiplicacion/index.html?modo=tabla','Un reto por cada tabla, con diez preguntas.','multiplicacion','tabla'),
   act('quiz','Tablas mezcladas','juegos/multiplicacion/index.html?modo=mixtas','Escribe el producto de tablas mezcladas.','multiplicacion','mixtas'),
   act('quiz','El factor que falta','juegos/multiplicacion/index.html?modo=factor','¿Qué número completa la multiplicación?','multiplicacion','factor'),
   act('quiz','Multiplicación de varias cifras','juegos/multiplicacion/index.html?modo=cifras','Números grandes paso a paso, por partes.','multiplicacion','cifras'),
   act('quiz','Problemas de multiplicación','juegos/multiplicacion/index.html?modo=problemas','Situaciones de la vida diaria.','multiplicacion','problemas')]},
  {title:'Tema 1 · Múltiplos y mínimo común múltiplo',summary:'Encuentra los múltiplos de dos números, descubre cuáles tienen en común y elige el menor.',items:[act('game','Isla MCM','juegos/mcm/index.html','Enciende faros buscando múltiplos, coincidencias y el menor múltiplo común.','mcm')]},
  {title:'Tema 2 · Operaciones con fracciones',summary:'Suma y resta con el MCM, multiplica, divide y simplifica.',items:[
   {type:'label',html:'<h4>¿Cuándo uso el MCM?</h4><p>Para sumar o restar con denominadores distintos, primero necesitamos partes del mismo tamaño. En la multiplicación multiplicamos numeradores y denominadores; en la división multiplicamos por la fracción inversa. Al final simplificamos.</p>'},
   act('game','Misión Fracciones','juegos/fracciones/index.html','Usa el MCM, transforma piezas y simplifica para llegar a nuevos planetas.','fracciones'),
   act('quiz','Taller: sumar fracciones','juegos/operaciones/index.html?operacion=sum','Piezas del mismo tamaño.','operaciones','sum'),
   act('quiz','Taller: restar fracciones','juegos/operaciones/index.html?operacion=sub','Quitar partes sin cambiar el entero.','operaciones','sub'),
   act('quiz','Taller: multiplicar fracciones','juegos/operaciones/index.html?operacion=mul','Encontrar una parte de otra parte.','operaciones','mul'),
   act('quiz','Taller: dividir fracciones','juegos/operaciones/index.html?operacion=div','Multiplicar por el inverso.','operaciones','div')]},
  {title:'Tema 3 · Jerarquía de operaciones',summary:'Solo suma, resta, multiplicación y división con números naturales.',items:[
   {type:'label',html:'<p>Primero multiplicaciones y divisiones; después sumas y restas. En cada nivel, resuelve de izquierda a derecha.</p><p class="example"><b>8 + 3 × 4 = 8 + 12 = 20.</b> No empezamos por 8 + 3.</p>'},
   act('lesson','Explicación: el orden de las operaciones','juegos/jerarquia/index.html','Lee la regla y prueba el ejemplo interactivo antes de practicar.'),
   act('quiz','Resolver paso a paso','juegos/jerarquia/index.html?modo=ruta','Elige la operación que va primero en cada paso.','jerarquia','ruta'),
   act('quiz','Completar caminos','juegos/jerarquia/index.html?modo=completar','Escribe el resultado que falta en el camino.','jerarquia','completar'),
   act('quiz','Unir resultados','juegos/jerarquia/index.html?modo=unir','Relaciona cada operación con su resultado.','jerarquia','unir'),
   act('quiz','Detectar errores','juegos/jerarquia/index.html?modo=detective','Encuentra el primer paso equivocado.','jerarquia','detective')]},
  {title:'Tema 4 · Números romanos',summary:'Los siete símbolos, sus reglas y cómo leer y escribir números del 1 al 3999.',items:[
   {type:'label',html:'<div class="roman-strip"><span><b>I</b>1</span><span><b>V</b>5</span><span><b>X</b>10</span><span><b>L</b>50</span><span><b>C</b>100</span><span><b>D</b>500</span><span><b>M</b>1000</span></div><p>Un símbolo a la derecha de otro igual o mayor <b>suma</b> (VI = 6); un símbolo menor a la izquierda de uno mayor <b>resta</b> (IV = 4). I, X, C y M se repiten hasta tres veces; V, L y D no se repiten.</p><p class="example"><b>1994 = M + CM + XC + IV = MCMXCIV.</b> Escribe por partes: millares, centenas, decenas y unidades.</p>'},
   act('lesson','Explicación y convertidor de números romanos','juegos/romanos/index.html','Las reglas con ejemplos y un convertidor para comprobar tus respuestas.'),
   act('quiz','Lee el número romano','juegos/romanos/index.html?modo=leer','Mira el número romano y elige su valor.','romanos','leer'),
   act('quiz','Escribe en romano','juegos/romanos/index.html?modo=escribir','Construye el número con los símbolos I, V, X, L, C, D y M.','romanos','escribir'),
   act('quiz','¿Está bien escrito?','juegos/romanos/index.html?modo=valido','Descubre qué números romanos rompen una regla.','romanos','valido'),
   act('quiz','Ordena de menor a mayor','juegos/romanos/index.html?modo=ordenar','Toca los números romanos del menor al mayor.','romanos','ordenar')]},
  {title:'Bingo de números romanos',summary:'Actividad para jugar en clase: los cartones están en romano y se cantan números normales. Solo marcas si sabes cómo se escribe el número en romano.',items:[
   act('bingo','Cómo se juega el Bingo romano','juegos/bingo-romano/index.html','Reglas del juego para estudiantes y docentes.'),
   act('bingo','Mi cartón de bingo','juegos/bingo-romano/index.html?vista=jugar','Juega en pantalla con un cartón de números romanos.'),
   act('bingo','Cantar números (docente)','juegos/bingo-romano/index.html?vista=cantar','Canta números al azar, en voz alta, y verifica cartones por su código.'),
   act('bingo','Imprimir cartones','juegos/bingo-romano/index.html?vista=imprimir','Genera e imprime cartones diferentes para toda la clase.')]}]},
 {id:'ciencias',code:'CN-6',name:'Ciencias Naturales',category:'6.º EGB · Ciencias Naturales',color:'science',glyph:'✳',summary:'Células, microscopio, clasificación de seres vivos, ecosistemas del Ecuador y sistema endocrino.',sections:[
  {title:'General',items:[{type:'label',html:'<p><b>Bienvenida al laboratorio de la vida.</b> Observa, conecta y descubre. Cada actividad de Bioexploradores entrega una insignia; Misión Endocrina tiene cuatro desafíos.</p>'},act('game','Bioexploradores: portada del laboratorio','juegos/bioexploradores/index.html','Entra al laboratorio y elige cualquiera de sus 12 descubrimientos.','bioexploradores')]},
  {title:'Tema 1 · La célula y el microscopio',summary:'Partes de la célula animal y vegetal, y cómo se usa un microscopio.',items:BIO.slice(0,3).map(bioAct)},
  {title:'Tema 2 · Clasificación de los seres vivos',summary:'Microorganismos, vertebrados e invertebrados, y el ciclo de vida de las plantas.',items:BIO.slice(3,7).map(bioAct)},
  {title:'Tema 3 · Los ecosistemas',summary:'Componentes, roles, cadenas alimentarias, ecosistemas del Ecuador y adaptaciones.',items:BIO.slice(7).map(bioAct)},
  {title:'Tema 4 · El sistema endocrino',summary:'Glándulas mensajeras, hormonas y sus funciones.',items:[
   {type:'label',html:'<p>La hipófisis participa en el crecimiento; el páncreas ayuda a controlar el azúcar; las suprarrenales responden al peligro. Lee la guía antes de jugar.</p>'},
   act('lesson','Guía: glándulas y hormonas','juegos/endocrino/index.html','Explicaciones y guía de estudio de Misión Endocrina.'),
   act('quiz','Ubicar glándulas','juegos/endocrino/index.html?modo=mapa','Coloca cada glándula en el cuerpo.','endocrino','mapa'),
   act('quiz','Unir hormonas','juegos/endocrino/index.html?modo=parejas','Relaciona cada glándula con su hormona.','endocrino','parejas'),
   act('quiz','Resolver casos','juegos/endocrino/index.html?modo=situaciones','Aplica lo aprendido a situaciones del cuerpo.','endocrino','situaciones'),
   act('quiz','Verdadero o falso','juegos/endocrino/index.html?modo=verdadero','Decide si cada afirmación es correcta.','endocrino','verdadero')]}]},
 {id:'lengua',code:'LL-6',name:'Lengua y Literatura',category:'6.º EGB · Lengua y Literatura',color:'language',glyph:'Aa',summary:'La oración: sujeto, verbo y complemento. Sinónimos y antónimos, y analogías fáciles, con juegos variados y dos juegos de plataformas.',sections:[
  {title:'General',items:[{type:'label',html:'<p><b>Bienvenida al curso.</b> En estas actividades practicamos un modelo sencillo de oración. En español también hay otros órdenes y oraciones sin complemento.</p>'}]},
  {title:'Tema 1 · Las partes de la oración',summary:'Sujeto, verbo y complemento.',items:[
   {type:'label',html:'<p>Observa una oración:</p><div class="sentence-parts"><span class="subject"><small>Sujeto</small>La niña</span><span class="verb"><small>Verbo</small>lee</span><span class="complement"><small>Complemento</small>un cuento</span></div><p>Hablamos de <b>la niña</b>; <b>lee</b> expresa la acción; <b>un cuento</b> indica qué lee. El predicado completo es <b>lee un cuento</b>.</p>'},
   act('lesson','Explicación interactiva de la oración','juegos/oraciones/index.html','Explora el ejemplo y la concordancia antes de jugar.'),
   act('quiz','Identifica las partes','juegos/oraciones/index.html?modo=identifica','Encuentra el sujeto, el verbo y el complemento.','oraciones','identifica'),
   act('quiz','Completa la oración','juegos/oraciones/index.html?modo=completar','Elige la pieza que falta.','oraciones','completar'),
   act('quiz','Une cada parte','juegos/oraciones/index.html?modo=unir','Relaciona fragmentos con su función.','oraciones','unir'),
   act('quiz','Construye una oración','juegos/oraciones/index.html?modo=ordenar','Organiza sujeto, verbo y complemento.','oraciones','ordenar')]},
  {title:'Tema 2 · Sinónimos y antónimos',summary:'Palabras de significado parecido y palabras de significado contrario.',items:[
   {type:'label',html:'<div class="sentence-parts"><span class="subject"><small>Sinónimos</small>feliz = contento</span><span class="verb"><small>Antónimos</small>feliz ↔ triste</span></div><p>Los <b>sinónimos</b> significan lo mismo o casi lo mismo; los <b>antónimos</b> significan lo contrario. Truco: cambia la palabra en una oración; si dice lo mismo, es un sinónimo.</p>'},
   act('lesson','Explicación: sinónimos y antónimos','juegos/sinonimos/index.html','Qué son, ejemplos y trucos para reconocerlos.'),
   act('quiz','Busca el sinónimo','juegos/sinonimos/index.html?modo=sinonimo','Elige la palabra que significa algo parecido.','sinonimos','sinonimo'),
   act('quiz','Busca el antónimo','juegos/sinonimos/index.html?modo=antonimo','Elige la palabra que significa lo contrario.','sinonimos','antonimo'),
   act('quiz','¿Sinónimos o antónimos?','juegos/sinonimos/index.html?modo=clasifica','Decide qué relación tiene cada par de palabras.','sinonimos','clasifica'),
   act('quiz','Cambia la palabra','juegos/sinonimos/index.html?modo=oracion','Reemplaza una palabra de la oración.','sinonimos','oracion'),
   act('quiz','Encuentra al intruso','juegos/sinonimos/index.html?modo=intruso','Tres sinónimos y un antónimo escondido.','sinonimos','intruso'),
   act('quiz','Adivina con pistas','juegos/sinonimos/index.html?modo=pista','Primera letra y número de letras.','sinonimos','pista'),
   act('game','Camino de palabras (plataformas)','juegos/camino-palabras/index.html','Corre, salta y cruza el arco del sinónimo o antónimo correcto. Para computadora y celular.','camino-palabras')]},
  {title:'Tema 3 · Analogías',summary:'Descubre la relación entre dos palabras y encuentra otra pareja igual.',items:[
   {type:'label',html:'<div class="sentence-parts"><span class="subject"><small>Pareja 1</small>perro : ladrar</span><span class="verb"><small>Pareja 2</small>gato : maullar</span></div><p>Una <b>analogía</b> compara dos parejas de palabras que tienen la <b>misma relación</b>. <i>Perro es a ladrar como gato es a maullar</i>: cada animal con el sonido que hace. Truco: di la relación en voz alta («el perro hace…») y úsala con la segunda pareja.</p>'},
   act('game','Blottito Analogías (plataformas)','juegos/analogias/index.html','Elige un mundo, salta y golpea el bloque con la palabra que completa la analogía. Seis mundos, niveles distintos cada vez y un jefe final. Para computadora y celular.','analogias')]}]},
 {id:'ingles',code:'EN-6',name:'Inglés',category:'6.º EGB · Inglés',color:'english',glyph:'Hi!',summary:'El verbo to be (am, is, are) y las comidas en inglés, con audio, juegos variados y un juego de plataformas.',sections:[
  {title:'General',items:[{type:'label',html:'<p><b>Welcome! Bienvenida al curso de Inglés.</b> En los juegos puedes tocar 🔊 para escuchar la pronunciación. No hay cronómetro y siempre se guarda tu mejor resultado.</p>'}]},
  {title:'Tema 1 · The verb «to be»',summary:'Am, is y are significan ser o estar. Oraciones afirmativas, negativas y preguntas.',items:[
   {type:'label',html:'<div class="sentence-parts"><span class="subject"><small>I</small>am</span><span class="verb"><small>he · she · it</small>is</span><span class="complement"><small>you · we · they</small>are</span></div><p><b>I am</b> ten years old. <b>She is</b> my teacher. <b>They are</b> my friends. Para negar se agrega <b>not</b> (she <b>isn\'t</b> hungry) y para preguntar el verbo va primero (<b>Are</b> you happy?).</p>'},
   act('lesson','Explicación: the verb «to be»','juegos/to-be/index.html','Tabla de pronombres, formas cortas, negativas, preguntas y audio.'),
   act('quiz','am, is o are','juegos/to-be/index.html?modo=elige','Completa la oración con la forma correcta.','to-be','elige'),
   act('quiz','Une las parejas','juegos/to-be/index.html?modo=parejas','Pronombres, formas cortas y sujetos.','to-be','parejas'),
   act('quiz','Oraciones negativas','juegos/to-be/index.html?modo=negativa','isn\'t, aren\'t y \'m not.','to-be','negativa'),
   act('quiz','Preguntas y respuestas','juegos/to-be/index.html?modo=preguntas','Am, Is o Are al inicio y respuestas cortas.','to-be','preguntas'),
   act('quiz','Ordena la oración','juegos/to-be/index.html?modo=ordena','Toca las palabras en el orden correcto.','to-be','ordena'),
   act('quiz','¿Cómo se dice?','juegos/to-be/index.html?modo=traduce','Del español al inglés.','to-be','traduce'),
   act('game','Aventura en inglés · Mundo «to be»','juegos/aventura-ingles/index.html?mundo=tobe','Plataformas con escaleras, elevadores, tuberías y resortes: encuentra am, is o are y abre las barreras. Para computadora y celular.','aventura-ingles','tobe')]},
  {title:'Tema 2 · Food · Las comidas',summary:'Comida rápida, frutas y verduras, desayuno, almuerzo y bebidas.',items:[
   {type:'label',html:'<p class="food-strip">🍔 hamburger · 🍟 French fries · 🍕 pizza · 🌭 hot dog · 🍦 ice cream · 🍎 apple · 🥛 milk</p><p>Aprende el nombre de las comidas en inglés, cómo se pronuncian y frases útiles: <b>I want a pizza, please.</b> · <b>I like apples.</b> · <b>I don\'t like soup.</b></p>'},
   act('lesson','Vocabulario: Food','juegos/food/index.html','Todas las comidas con dibujo, pronunciación y audio, y frases útiles.'),
   act('quiz','What is it?','juegos/food/index.html?modo=imagen','Mira el dibujo y elige su nombre en inglés.','food','imagen'),
   act('quiz','Busca el dibujo','juegos/food/index.html?modo=dibujo','Lee o escucha la palabra y encuentra el dibujo.','food','dibujo'),
   act('quiz','Une las parejas','juegos/food/index.html?modo=parejas','Inglés con español y dibujos con palabras.','food','parejas'),
   act('quiz','Spell it!','juegos/food/index.html?modo=deletrea','Ordena las letras para escribir la palabra.','food','deletrea'),
   act('quiz','En el restaurante','juegos/food/index.html?modo=restaurante','Entiende un pedido y aprende a pedir.','food','restaurante'),
   act('quiz','I like · I don\'t like','juegos/food/index.html?modo=gusta','Di lo que te gusta y lo que no.','food','gusta'),
   act('game','Aventura en inglés · Mundo «food»','juegos/aventura-ingles/index.html?mundo=food','Explora la ciudad de la comida rápida, el mercado y la gran cocina y atrapa la comida correcta. Para computadora y celular.','aventura-ingles','food')]}]}];
function bioAct(b){return{...act('game',b[2],`juegos/bioexploradores/index.html?juego=${b[4]}${b[5]?'&variante='+b[5]:''}`,b[3],'bioexploradores',b[0]),emoji:b[1]};}

/* La portada general de Bioexploradores no cuenta: sus 12 retos ya están en los temas. */
const counts=a=>a.game&&!(a.game==='bioexploradores'&&!a.filter);
const activities=c=>c.sections.flatMap((s,si)=>s.items.map((a,ai)=>({...a,course:c,key:`${c.id}-${si}-${ai}`}))).filter(a=>a.type!=='label');
function actProgress(a){return counts(a)?part(a.game,a.filter):null;}
function courseProgress(c){let done=0,total=0,stars=0,acts=0,complete=0;for(const a of activities(c)){const p=actProgress(a);if(!p)continue;done+=p.done;total+=p.total;stars+=p.stars;acts++;if(p.done===p.total)complete++;}return{done,total,stars,acts,complete,pct:total?Math.round(done/total*100):0};}
const courseStatus=p=>p.done===0?'nuevo':p.done===p.total?'completo':'curso';

/* ---------- Pequeños componentes ---------- */
const ICONS={
 game:'<path d="M9 4h6v3a1.5 1.5 0 0 0 3 0V4h2v6h-3a1.5 1.5 0 0 0 0 3h3v7h-6v-3a1.5 1.5 0 0 0-3 0v3H4v-7h3a1.5 1.5 0 0 0 0-3H4V4h5z"/>',
 quiz:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
 lesson:'<path d="M3 5.5C6 4 9 4 12 6c3-2 6-2 9-.5V19c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z"/><path d="M12 6v13.5"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 chevron:'<path d="M9 6l6 6-6 6"/>',
 star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 grid:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 bingo:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/><circle cx="12" cy="12" r="1.3"/>'};
const icon=(n,cls='')=>`<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const TYPE={game:'Juego',quiz:'Práctica',lesson:'Lección',bingo:'Actividad en clase'};
function bar(pct,label){return `<div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"${label?` aria-label="${E(label)}"`:''}><span style="width:${pct}%"></span></div>`;}
function completion(p){if(!p)return '';if(p.done===p.total)return `<span class="completion done">${icon('check')}Hecho</span>`;if(p.done)return `<span class="completion partial">En curso · ${p.done}/${p.total}</span>`;return `<span class="completion todo">Por hacer</span>`;}
function crumbs(items){return `<nav class="breadcrumb" aria-label="Ruta de navegación"><ol>${items.map(([t,h],i)=>i<items.length-1?`<li><a href="${h}">${t}</a></li>`:`<li aria-current="page">${t}</li>`).join('')}</ol></nav>`;}
function courseImage(c){return `<div class="course-image ${c.color}" aria-hidden="true"><span>${c.glyph}</span></div>`;}
function initials(n){return n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'E';}

/* ---------- Área personal ---------- */
function nextActivities(limit){const all=COURSES.flatMap(c=>activities(c).filter(counts).map(a=>({...a,p:actProgress(a)}))).filter(a=>a.p.done<a.p.total);return [...all.filter(a=>a.p.done>0),...all.filter(a=>a.p.done===0)].slice(0,limit);}
function timeline(){const list=nextActivities(6);if(!list.length)return '<p class="empty">¡Completaste todas las actividades! Puedes repetirlas para conseguir más estrellas.</p>';return `<ul class="timeline">${list.map(a=>`<li><span class="act-icon sm ${a.type}">${icon(a.type)}</span><div><a href="${a.href}">${E(a.name)}</a><small>${TYPE[a.type]} · ${a.course.name}</small></div><a class="btn btn-outline btn-sm" href="${a.href}">${a.p.done?'Continuar':'Empezar'}</a></li>`).join('')}</ul>`;}
function courseCard(c){const p=courseProgress(c);return `<article class="course-card" data-name="${E(c.name.toLowerCase())}" data-status="${courseStatus(p)}"><a href="#${c.id}" tabindex="-1" aria-hidden="true">${courseImage(c)}</a><div class="course-card-body"><small class="muted">${c.category}</small><h3><a href="#${c.id}">${c.name}</a></h3>${bar(p.pct,'Progreso en '+c.name)}<small class="muted"><b>${p.pct}%</b> completado</small></div></article>`;}
function home(){const m=meta(),t=totals(),last=m.lastGame&&GAMES.find(g=>g.id===m.lastGame);
 return `<div class="page-header"><h1>¡Hola, ${E(m.name)}! 👋</h1></div>
 <div class="dashboard"><div class="dash-main">
  <section class="block"><h2 class="block-title">Cursos accedidos recientemente</h2><div class="course-grid">${COURSES.map(courseCard).join('')}</div></section>
  <section class="block"><div class="block-head"><h2 class="block-title">${icon('clock')} Línea de tiempo</h2><small class="muted">Siguientes actividades</small></div>${timeline()}</section>
 </div><aside class="dash-side">
  ${last?`<section class="block"><h2 class="block-title">Continuar</h2><p class="muted small">Última actividad abierta</p><p><b>${last.name}</b><br><small class="muted">${COURSES.find(c=>c.id===last.course).name}</small></p><a class="btn btn-primary btn-sm" href="juegos/${last.id}/index.html">Volver a la actividad</a></section>`:''}
  <section class="block"><h2 class="block-title">Mi progreso</h2><dl class="facts"><div><dt>Retos completados</dt><dd>${t.done}<small>/${t.total}</small></dd></div><div><dt>Estrellas</dt><dd>${t.stars}</dd></div><div><dt>Insignias</dt><dd>${summary('bioexploradores').done}<small>/12</small></dd></div></dl><a href="#progreso" class="small">Ver calificaciones</a></section>
  <section class="block"><h2 class="block-title">Actividad en clase</h2><p class="small"><b>Bingo romano.</b> Cartones con números romanos; se cantan números normales.</p><div class="actions"><a class="btn btn-outline btn-sm" href="juegos/bingo-romano/index.html?vista=jugar">Mi cartón</a><a class="btn btn-outline btn-sm" href="juegos/bingo-romano/index.html?vista=cantar">Cantar números</a></div></section>
  <section class="block"><h2 class="block-title">Insignias recientes</h2>${badges(true)}</section>
 </aside></div>`;}
function badges(compact){const bio=read(KEYS.bioexploradores,{});return `<div class="badge-grid${compact?' compact':''}">${BIO.map(b=>{const got=score(bio?.[b[0]]);return `<span class="badge-cell ${got?'':'locked'}" title="${E(b[2])}" aria-label="${E(b[2])}: ${got?'conseguida':'por descubrir'}">${b[1]}${compact?'':`<small>${E(b[2])}</small>`}</span>`;}).join('')}</div>`;}

/* ---------- Mis cursos ---------- */
function myCourses(){const view=ui().view;return `<div class="page-header">${crumbs([['Área personal','#inicio'],['Mis cursos']])}<h1>Mis cursos</h1></div>
 <section class="block"><h2 class="block-title">Vista general de curso</h2>
 <div class="toolbar"><label class="sr-only" for="course-filter">Filtrar cursos</label><select id="course-filter" class="select"><option value="todos">Todos</option><option value="curso">En progreso</option><option value="nuevo">Sin empezar</option><option value="completo">Completados</option></select><label class="sr-only" for="course-search">Buscar</label><input id="course-search" class="input" type="search" placeholder="Buscar"><div class="segmented" role="group" aria-label="Vista"><button data-view="card" aria-pressed="${view==='card'}" aria-label="Tarjeta">${icon('grid')}</button><button data-view="list" aria-pressed="${view==='list'}" aria-label="Lista">${icon('list')}</button></div></div>
 <div class="course-grid ${view==='list'?'as-list':''}" id="course-overview">${COURSES.map(c=>{const p=courseProgress(c);return courseCard(c).replace('</div></article>',`<p class="course-summary">${c.summary}</p><small class="muted">${p.complete} de ${p.acts} actividades completas · ${p.stars} ★</small></div></article>`);}).join('')}</div><p class="empty" id="no-courses" hidden>No hay cursos que coincidan.</p></section>`;}
function filterCourses(){const f=$('#course-filter')?.value||'todos',q=($('#course-search')?.value||'').trim().toLowerCase();let n=0;$$('#course-overview .course-card').forEach(el=>{const show=(f==='todos'||el.dataset.status===f)&&el.dataset.name.includes(q);el.hidden=!show;if(show)n++;});$('#no-courses').hidden=n>0;}

/* ---------- Página de curso ---------- */
function activityRow(a){const p=actProgress(a);return `<li class="activity" id="act-${a.key}"><span class="act-icon ${a.type}">${a.emoji?`<span class="emoji">${a.emoji}</span>`:icon(a.type)}</span><div class="act-body"><small class="act-type">${TYPE[a.type]}</small><a class="act-name" href="${a.href}">${E(a.name)}</a><p>${E(a.desc)}</p></div><div class="act-meta">${completion(p)}${p&&p.stars?`<small class="stars" aria-label="${p.stars} estrellas">${icon('star')} ${p.stars}</small>`:''}</div></li>`;}
function coursePage(c){const p=courseProgress(c);let k=0;
 return `<div class="page-header course-header">${crumbs([['Área personal','#inicio'],['Mis cursos','#cursos'],[c.name]])}<div class="course-title">${courseImage(c)}<div><small class="muted">${c.code} · ${c.category}</small><h1>${c.name}</h1></div></div>
  <nav class="secondary-nav" aria-label="Navegación del curso"><a class="active" href="#${c.id}" aria-current="page">Curso</a><a href="#progreso">Calificaciones</a><a href="#progreso" data-scroll="insignias">Insignias</a></nav></div>
 <div class="course-progress"><div><b>Tu progreso</b><small class="muted">${p.done} de ${p.total} retos · ${p.complete} de ${p.acts} actividades completas</small></div>${bar(p.pct,'Progreso del curso')}<b class="pct">${p.pct}%</b></div>
 <div class="section-tools"><button class="link-btn" data-collapse="all">Contraer todo</button></div>
 ${c.sections.map((s,si)=>{const acts=s.items.filter(counts).map(actProgress),done=acts.filter(x=>x.done===x.total).length;return `<section class="course-section" id="sec-${c.id}-${si}"><h2 class="section-title"><button aria-expanded="true" aria-controls="secbody-${c.id}-${si}" data-toggle-section>${icon('chevron','chev')}<span>${s.title}</span></button>${acts.length?`<small class="muted">${done}/${acts.length} completas</small>`:''}</h2><div class="section-body" id="secbody-${c.id}-${si}">${s.summary?`<p class="section-summary">${s.summary}</p>`:''}<ul class="activities">${s.items.map((a,ai)=>a.type==='label'?`<li class="label-item">${a.html}</li>`:activityRow({...a,course:c,key:`${c.id}-${si}-${ai}`})).join('')}</ul></div></section>`;}).join('')}`;}
function drawer(c){return `<div class="drawer-head"><b>Índice del curso</b><button class="icon-btn" data-close-drawer aria-label="Cerrar el índice">×</button></div><ul class="course-index">${c.sections.map((s,si)=>`<li><button class="index-section" data-scroll="sec-${c.id}-${si}">${s.title}</button><ul>${s.items.map((a,ai)=>{if(a.type==='label')return '';const p=actProgress(a),state=!p?'none':p.done===p.total?'done':p.done?'partial':'todo';return `<li><button class="index-act" data-scroll="act-${c.id}-${si}-${ai}"><span>${E(a.name)}</span><i class="dot ${state}" aria-label="${state==='done'?'Hecho':state==='partial'?'En curso':state==='todo'?'Por hacer':''}"></i></button></li>`;}).join('')}</ul></li>`).join('')}</ul>`;}

/* ---------- Calificaciones ---------- */
function progressPage(){const t=totals();
 return `<div class="page-header">${crumbs([['Área personal','#inicio'],['Calificaciones']])}<h1>Calificaciones</h1><p class="muted">Informe general de tu práctica. Las estrellas muestran práctica completada; no son una calificación escolar oficial.</p></div>
 <div class="facts-row"><div><dt>Retos completados</dt><dd>${t.done}/${t.total}</dd></div><div><dt>Estrellas ganadas</dt><dd>${t.stars}</dd></div><div><dt>Insignias de ciencias</dt><dd>${summary('bioexploradores').done}/12</dd></div><div><dt>Cursos completos</dt><dd>${COURSES.filter(c=>{const p=courseProgress(c);return p.done===p.total;}).length}/${COURSES.length}</dd></div></div>
 ${COURSES.map(c=>{const p=courseProgress(c);return `<section class="block grade-block"><div class="block-head"><h2 class="block-title"><a href="#${c.id}">${c.name}</a></h2><b>${p.pct}%</b></div><div class="table-wrap"><table class="grades"><thead><tr><th scope="col">Actividad</th><th scope="col">Retos</th><th scope="col">Estrellas</th><th scope="col">Progreso</th><th scope="col"><span class="sr-only">Abrir</span></th></tr></thead><tbody>${activities(c).filter(counts).map(a=>{const q=actProgress(a),pc=Math.round(q.done/q.total*100);return `<tr><th scope="row"><span class="act-icon xs ${a.type}">${icon(a.type)}</span>${E(a.name)}</th><td>${q.done}/${q.total}</td><td>${q.stars} / ${q.total*3}</td><td><div class="cell-progress">${bar(pc)}<small>${pc}%</small></div></td><td><a href="${a.href}" class="small">Practicar</a></td></tr>`;}).join('')}</tbody><tfoot><tr><th scope="row">Total del curso</th><td>${p.done}/${p.total}</td><td>${p.stars} / ${p.total*3}</td><td><div class="cell-progress">${bar(p.pct)}<small>${p.pct}%</small></div></td><td></td></tr></tfoot></table></div></section>`;}).join('')}
 <section class="block" id="insignias"><h2 class="block-title">Insignias de Bioexploradores</h2>${badges(false)}</section>
 <section class="block"><h2 class="block-title">Copia de seguridad</h2><p class="muted">El progreso pertenece a este navegador y no se sincroniza entre dispositivos. Guarda una copia de vez en cuando. Una actividad sin terminar vuelve a empezar si cierras su página.</p><div class="actions"><button class="btn btn-primary" data-action="export">Guardar una copia</button><button class="btn btn-outline" data-action="import">Restaurar mi copia</button><button class="btn btn-outline danger-text" data-action="reset">Borrar pruebas o reiniciar</button></div></section>`;}

/* ---------- Enrutado ---------- */
function render(){const route=location.hash.slice(1),course=COURSES.find(c=>c.id===route),page=course?'curso':['cursos','progreso'].includes(route)?route:'inicio',m=meta();
 $$('.primary-nav a').forEach(a=>{const on=a.dataset.route===(course?'cursos':page);a.classList.toggle('active',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');});
 $('#profile-name').textContent=m.name;$('#footer-name').textContent=m.name;$('#avatar').textContent=initials(m.name);
 document.title=(course?course.name:page==='cursos'?'Mis cursos':page==='progreso'?'Calificaciones':'Área personal')+' · Yunga School';
 $('#main').innerHTML=course?coursePage(course):page==='cursos'?myCourses():page==='progreso'?progressPage():home();
 const d=$('#drawer'),tog=$('#drawer-toggle');if(course){d.innerHTML=drawer(course);d.hidden=false;tog.hidden=false;setDrawer(window.innerWidth>=1000&&ui().drawer);}else{d.hidden=true;tog.hidden=true;setDrawer(false);}
 if(page==='cursos'){$('#course-filter').onchange=filterCourses;$('#course-search').oninput=filterCourses;}}
function setDrawer(open){document.body.classList.toggle('drawer-open',open);$('#drawer-toggle').setAttribute('aria-expanded',String(open));$('#drawer-backdrop').hidden=!(open&&window.innerWidth<1000);}
function scrollToId(id){const el=document.getElementById(id);if(!el)return;const sec=el.closest('.course-section');if(sec)toggleSection(sec,true);el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1400);if(window.innerWidth<1000)setDrawer(false);}
function toggleSection(sec,open){const b=sec.querySelector('[data-toggle-section]'),o=open??b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(o));sec.classList.toggle('collapsed',!o);}

/* ---------- Diálogos y avisos ---------- */
let toastTimer;function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').style.display='block';toastTimer=setTimeout(()=>$('#toast').style.display='none',4500);}
function open(html){$('#dialog-content').innerHTML=html;$('#dialog').showModal();}
function profile(){open(`<h2>Editar perfil</h2><p class="muted">Un nombre o un alias para tu aula.</p><form id="profile-form"><div class="field"><label for="student-name">Nombre</label><input id="student-name" class="input" required maxlength="40" autocomplete="off" value="${E(meta().name)}"></div><div class="dialog-actions"><button class="btn btn-primary">Guardar cambios</button></div></form>`);}
function closeMenu(){$('#user-menu').hidden=true;$('#profile-button').setAttribute('aria-expanded','false');}
$('#profile-button').onclick=e=>{e.stopPropagation();const m=$('#user-menu');m.hidden=!m.hidden;$('#profile-button').setAttribute('aria-expanded',String(!m.hidden));};
$('#close-dialog').onclick=()=>$('#dialog').close();
$('#drawer-toggle').onclick=()=>{const open=!document.body.classList.contains('drawer-open');setDrawer(open);if(window.innerWidth>=1000)saveUi({drawer:open});};
$('#drawer-backdrop').onclick=()=>setDrawer(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();if(window.innerWidth<1000)setDrawer(false);}});
document.addEventListener('submit',e=>{if(e.target.id!=='profile-form')return;e.preventDefault();const name=$('#student-name').value.trim();if(!name)return;if(saveMeta({...meta(),name})){render();$('#dialog').close();toast('Perfil actualizado.');}});

/* ---------- Copias de seguridad ---------- */
function snapshot(){const obj=id=>Object.fromEntries(IDS[id].map((k,i)=>[k,values(id)[i]]));return{version:7,name:meta().name,progress:{'to-be':obj('to-be'),food:obj('food'),'aventura-ingles':obj('aventura-ingles'),sinonimos:obj('sinonimos'),'camino-palabras':obj('camino-palabras'),analogias:obj('analogias'),multiplicacion:obj('multiplicacion'),romanos:obj('romanos'),mcm:values('mcm'),fracciones:values('fracciones'),operaciones:obj('operaciones'),bioexploradores:obj('bioexploradores'),endocrino:obj('endocrino'),jerarquia:obj('jerarquia'),oraciones:obj('oraciones')}};}
function exportCopy(){const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='yunga-school-progreso-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Copia descargada. Guárdala para recuperar tu avance.');}
function validateCopy(v){if(![1,2,3,4,5,6,7].includes(v?.version)||typeof v.name!=='string'||!v.name.trim()||v.name.length>40||!v.progress)throw Error('La copia no es de esta versión de Yunga School.');for(const [id,expected]of [['mcm',12],['fracciones',10]]){const a=v.progress[id];if(!Array.isArray(a)||a.length!==expected||a.some(n=>score(n)!==n))throw Error('La copia contiene un avance no válido.');}for(const id of ['operaciones','bioexploradores','jerarquia','oraciones','endocrino','multiplicacion','romanos','sinonimos','camino-palabras','analogias','to-be','food','aventura-ingles']){const keys=IDS[id];if((v.version===1&&['jerarquia','oraciones'].includes(id))||(v.version<3&&id==='endocrino')||(v.version<4&&['multiplicacion','romanos'].includes(id))||(v.version<5&&['sinonimos','camino-palabras'].includes(id))||(v.version<6&&id==='analogias')||(v.version<7&&['to-be','food','aventura-ingles'].includes(id))){v.progress[id]=Object.fromEntries(keys.map((k,i)=>[k,values(id)[i]]));continue;}const a=v.progress[id];if(!a||Array.isArray(a)||typeof a!=='object'||keys.some(k=>score(a[k])!==a[k]))throw Error('La copia está incompleta.');}return v;}
function resetModal(){open(`<h2>Borrar pruebas o empezar de nuevo</h2><p class="muted">Elige el avance que quieres borrar en este navegador. Tu nombre se conserva.</p><div class="field"><label for="reset-section">¿Qué quieres reiniciar?</label><select id="reset-section" class="select"><option value="todo">Todo mi progreso</option>${GAMES.map(g=>`<option value="${g.id}">${g.name}</option>`).join('')}</select></div><p class="alert">Esta acción no se puede deshacer. Guarda una copia si deseas conservar tus estrellas e insignias.</p><div class="dialog-actions"><button class="btn btn-outline" data-action="export">Guardar una copia</button><button class="btn btn-danger" data-action="confirm-reset">Borrar el avance elegido</button></div>`);}
document.addEventListener('click',e=>{
 if(!e.target.closest('.user'))closeMenu();
 const t=e.target.closest('[data-action],[data-scroll],[data-toggle-section],[data-collapse],[data-view],[data-close-drawer]');if(!t)return;
 if(t.dataset.scroll){if(t.tagName==='A'){if(location.hash==='#progreso'){e.preventDefault();scrollToId(t.dataset.scroll);}else setTimeout(()=>scrollToId(t.dataset.scroll),60);}else scrollToId(t.dataset.scroll);return;}
 if(t.hasAttribute('data-toggle-section')){toggleSection(t.closest('.course-section'));return;}
 if(t.dataset.collapse){const secs=$$('.course-section'),open=secs.every(s=>s.classList.contains('collapsed'));secs.forEach(s=>toggleSection(s,open));t.textContent=open?'Contraer todo':'Expandir todo';return;}
 if(t.dataset.view){saveUi({view:t.dataset.view});$('#course-overview').classList.toggle('as-list',t.dataset.view==='list');$$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===t)));return;}
 if(t.hasAttribute('data-close-drawer')){setDrawer(false);saveUi({drawer:false});return;}
 const action=t.dataset.action;closeMenu();
 if(action==='profile')profile();if(action==='export')exportCopy();if(action==='import')$('#import-file').click();if(action==='reset')resetModal();
 if(action==='confirm-reset'){const id=$('#reset-section').value;if(id!=='todo'&&!KEYS[id])return;try{(id==='todo'?Object.values(KEYS):[KEYS[id]]).forEach(k=>localStorage.removeItem(k));if(id==='todo'||meta().lastGame===id)saveMeta({...meta(),lastGame:null});$('#dialog').close();render();toast('Avance borrado. Puedes volver a practicar.');}catch{toast('No se pudo borrar el avance en este navegador.');}}});
document.addEventListener('change',async e=>{if(e.target.id!=='import-file')return;const file=e.target.files[0];if(!file)return;try{if(file.size>1024*1024)throw Error('Elige una copia de hasta 1 MB.');const v=validateCopy(JSON.parse(await file.text()));open(`<h2>Restaurar mi copia</h2><p>Esta copia reemplazará el progreso actual de los juegos incluidos en ella en este navegador por el de <strong>${E(v.name)}</strong>.</p>${v.version===1?'<p>Esta copia anterior conserva el avance actual de Jerarquía y Oraciones.</p>':''}${v.version<3?'<p>También se conserva tu progreso actual de Misión Endocrina.</p>':''}${v.version<4?'<p>Se conserva tu progreso actual de Multiplicaciones y Números romanos.</p>':''}${v.version<5?'<p>Se conserva tu progreso actual de Sinónimos y antónimos y de Camino de palabras.</p>':''}${v.version<7?'<p>Se conserva tu progreso actual de Inglés.</p>':''}<div class="dialog-actions"><button class="btn btn-outline" data-action="export">Guardar primero mi avance actual</button><button class="btn btn-primary" id="confirm-import">Restaurar esta copia</button></div>`);$('#confirm-import').onclick=()=>{const before=Object.fromEntries([...Object.values(KEYS),META].map(k=>[k,localStorage.getItem(k)]));try{for(const id of Object.keys(KEYS))localStorage.setItem(KEYS[id],JSON.stringify(v.progress[id]));localStorage.setItem(META,JSON.stringify({name:v.name.trim(),lastGame:null}));$('#dialog').close();render();toast('Copia restaurada. ¡Tu aventura continúa!');}catch{try{for(const[k,value]of Object.entries(before))value===null?localStorage.removeItem(k):localStorage.setItem(k,value);}catch{}toast('No se pudo restaurar la copia. Revisa el almacenamiento del navegador.');}};}catch(error){toast(error.message||'No se pudo leer esa copia.');}e.target.value='';});

window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);$('#main').focus({preventScroll:true});});
window.addEventListener('storage',()=>render());window.addEventListener('pageshow',e=>{if(e.persisted)render();});
let lastWide=window.innerWidth>=1000;window.addEventListener('resize',()=>{const wide=window.innerWidth>=1000;if(wide!==lastWide&&!$('#drawer').hidden)setDrawer(wide&&ui().drawer);lastWide=wide;});
render();
try{localStorage.setItem('yunga-school-storage-test','1');localStorage.removeItem('yunga-school-storage-test');}catch{const p=document.createElement('p');p.className='alert';p.textContent='Este navegador no permite guardar el progreso. Puedes practicar, pero tus logros podrían perderse al cerrar.';$('#main').prepend(p);}
/* Actualización automática: busca una versión nueva al abrir y al volver a la pestaña,
   y recarga sola cuando la nueva versión toma el control. */
if('serviceWorker'in navigator){const hadController=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloaded){reloaded=true;location.reload();}});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{reg.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{});});}).catch(()=>{});}
