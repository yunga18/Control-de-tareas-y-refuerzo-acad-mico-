// Revisa los datos de Inglés: verbo to be y comidas.
import {createRequire} from 'module';
const require=createRequire(import.meta.url);
const D=require('../juegos/ingles/data.js');
const fail=m=>{console.error('FAIL: '+m);process.exit(1);};
const GROUP={I:'am',You:'are',He:'is',She:'is',It:'is',We:'are',They:'are'};
for(const x of D.BE_SENTENCES){const subj=x.p||x.s;if(GROUP[subj]!==x.v)fail(`«${x.s} ${x.v} ${x.r}»: ${subj} va con ${GROUP[subj]}`);if(!x.es||!x.esn)fail('falta traducción: '+x.s+' '+x.r);
 if(x.p&&GROUP[x.s])fail('sujeto con pronombre duplicado: '+x.s);}
for(let i=0;i<500;i++)for(const x of D.BE_SENTENCES.filter(x=>!x.p)){const o=D.beSubjectOptions(x);if(o.length!==3||new Set(o).size!==3)fail('opciones de sujeto: '+o);if(o.filter(s=>GROUP[s]===x.v).length!==1)fail(`más de un sujeto sirve para «___ ${x.v} ${x.r}»: ${o}`);}
const Q={I:'am',you:'are',he:'is',she:'is',it:'is',we:'are',they:'are','the pizza':'is'};
for(const q of D.BE_QUESTIONS){if(Q[q.s].toLowerCase()!==q.v.toLowerCase())fail('pregunta: '+q.v+' '+q.s);const yes=D.beYes(q),no=D.beNo(q);
 if(D.beYesWrong(q).includes(yes)||D.beNoWrong(q).includes(no))fail('respuesta corta repetida: '+yes);}
if(D.beNeg({s:'She',v:'is',r:'hungry'},true)!=="She isn't hungry."||D.beNeg({s:'I',v:'am',r:'happy'},true)!=="I'm not happy.")fail('negativas');
if(D.beQuestion({s:'My mom',v:'is',r:'a doctor'})!=='Is my mom a doctor?'||D.beQuestion({s:'Pedro',v:'is',r:'ten years old'})!=='Is Pedro ten years old?')fail('preguntas');
const en=new Set(),em=new Set();for(const f of D.FOODS){if(en.has(f.en)||em.has(f.e))fail('comida repetida: '+f.en);en.add(f.en);em.add(f.e);if(!f.es||!f.pr||!D.FOOD_CATS[f.cat])fail('datos incompletos: '+f.en);}
for(const cat of [null,...Object.keys(D.FOOD_CATS)])for(let i=0;i<300;i++){const used=new Set(),{ans,options}=D.foodOptions(cat,4,used);if(options.length!==4||new Set(options).size!==4||!options.includes(ans))fail('opciones de comida');if(cat&&ans.cat!==cat)fail('categoría');}
console.log(`PASS: ${D.BE_SENTENCES.length} oraciones con to be, ${D.BE_QUESTIONS.length} preguntas y ${D.FOODS.length} comidas sin errores; opciones con una sola respuesta correcta.`);
