'use strict';
/* Niveles de «Aventura en inglés». Cada nivel se arma con tramos (A, B, C…) y tiene tres zonas.
   En cada zona hay tres palabras escondidas en lugares distintos; la correcta abre la barrera.
   La leyenda de las baldosas está en engine.js. */
(function(root){
const H=17,GROUND=13;
function seg(w,rows){return Array.from({length:H},(_,r)=>{const s=rows[r]??(r>=GROUND?'#'.repeat(w):'');if(s.length>w)throw Error(`Fila ${r} demasiado larga: «${s}»`);return s.padEnd(w,' ');});}
const SEG={
 start:seg(6,{12:'  @'}),
 /* A · Escalera al balcón */
 A:seg(10,{4:' T o',5:'----H',6:'    H',7:'    H',8:'    H',9:'    H  oo',10:'    H ---',11:'    H',12:'    H'}),
 /* B · Tubería al sótano */
 B:seg(14,{12:'  1      e',13:'##|###########',14:'#            #',15:'# 1  T  o o  #'}),
 /* C · Resorte hasta la nube */
 C:seg(10,{2:'    o',3:'    T',4:'  -----',12:'     S ^^'}),
 /* D · Plataforma móvil sobre el agua */
 D:seg(14,{7:'      T',8:'     --',11:'  mmm>>>>>>',13:'##          ##',14:'##~~~~~~~~~~##'}),
 /* E · Elevador al balcón con un guardia */
 E:seg(12,{3:'        e T',4:'  !  #######',5:'  !',6:'  !',7:'  !   o o',8:'  !',9:'  !',10:'  !',11:'  !',12:'  uu'}),
 /* F · Tubería al cielo */
 F:seg(12,{3:'       o o',4:'       1 T',5:'      ######',12:'  1'}),
 /* G · Puente que se cae sobre pinchos (con escalera para volver) */
 G:seg(14,{5:'           o',6:'           T',7:'          ###H',8:'          ###H',9:'          ###H',10:'  cccccccc###H',11:'          ###H',12:'  ^^^^^^^^###H'}),
 /* H · Torre de escaleras */
 H:seg(12,{3:'    T o',4:'  ------H',5:'        H',6:'        H',7:'     e  H',8:'  H------',9:'  H',10:'  H',11:'  H',12:'  H'}),
 /* I · Valle de los guardias */
 I:seg(14,{7:'      o',8:'      T',9:'     ###',11:'  ##      ##',12:'  ## e  e ##'}),
 /* J · Elevador sobre pinchos */
 J:seg(12,{2:'         T',3:'    !   ----',4:'    !',5:'    !',6:'    !    o',7:'    !',8:'    !',9:'    !',10:'    !',11:'    uu',12:'  ^^^^^^'}),
 /* K · Cadena de plataformas móviles */
 K:seg(18,{8:'        o',9:'        T',10:'       ####',11:' mmm>>>    mmm>>>',13:'#                #',14:'#~~~~~~~~~~~~~~~~#'}),
 /* L · Cuarto secreto con dos tuberías */
 L:seg(16,{3:' BBBBBBBBBB',4:' B        B',5:' B 1  T  2B',6:' BBBBBBBBBB',12:'   1      2'}),
 /* M · Escalones con resorte (tramo final, sin palabra) */
 M:seg(14,{5:'      o o o',6:'     -------',9:'  o',10:' ---',12:'        S  e'}),
 gate:seg(3,Object.fromEntries(Array.from({length:GROUND},(_,r)=>[r,' G']))),
 finish:seg(12,{8:'    o o o',12:'        F'}),
 gap:seg(2,{})
};
/* Une los tramos y cambia los números de las tuberías para que cada pareja sea única. */
function build(def){let rows=Array(H).fill(''),next=1;
 const add=s=>{const map={};const out=s.map(r=>r.replace(/[1-9]/g,d=>{if(!map[d]){if(next>9)throw Error('Demasiadas tuberías');map[d]=String(next++);}return map[d];}));out.forEach((r,i)=>rows[i]+=r);};
 add(SEG.start);def.zones.forEach(z=>{z.forEach((k,i)=>{if(i)add(SEG.gap);add(SEG[k]);});add(SEG.gap);add(SEG.gate);});add(SEG.M);add(SEG.finish);return rows;}

const LEVELS=[
 {id:'tobe-0',world:'tobe',name:'El parque de la escuela',en:'School Park',theme:'park',kind:'be',zones:[['A','C','B'],['I','F','D'],['H','E','G']],
  intro:'Completa cada oración con am, is o are.'},
 {id:'tobe-1',world:'tobe',name:'Los techos de la ciudad',en:'City Rooftops',theme:'city',kind:'beNegQ',zones:[['F','I','J'],['L','A','K'],['B','G','E']],
  intro:'Oraciones negativas (not) y preguntas: Am, Is o Are.'},
 {id:'tobe-2',world:'tobe',name:'El castillo de noche',en:'Night Castle',theme:'night',kind:'beSubject',zones:[['D','H','L'],['J','C','I'],['K','F','G']],
  intro:'Ahora falta el sujeto: ¿I, he, she, it, we, you o they?'},
 {id:'food-0',world:'food',name:'Ciudad de la comida rápida',en:'Fast Food Town',theme:'candy',kind:'foodPic',cat:'fast',zones:[['C','A','F'],['B','I','E'],['D','H','J']],
  intro:'Lee la palabra en inglés y atrapa el dibujo correcto.'},
 {id:'food-1',world:'food',name:'El mercado de frutas',en:'Fruit Market',theme:'market',kind:'foodWord',cat:'fruit',zones:[['I','L','D'],['H','K','C'],['E','B','G']],
  intro:'Mira el dibujo y atrapa su nombre en inglés.'},
 {id:'food-2',world:'food',name:'La gran cocina',en:'The Big Kitchen',theme:'kitchen',kind:'foodEs',cat:'meal',zones:[['G','J','A'],['K','E','L'],['F','D','H']],
  intro:'Lee la comida en español y atrapa la palabra en inglés.'}];
LEVELS.forEach(l=>l.map=build(l));
const api={LEVELS,SEG,build,H,GROUND};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AdvLevels=api;
})(typeof window!=='undefined'?window:globalThis);
