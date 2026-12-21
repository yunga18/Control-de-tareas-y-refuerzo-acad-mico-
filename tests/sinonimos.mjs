import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL('../juegos/sinonimos/data.js',import.meta.url),'utf8')+';globalThis.W=WORDS;',c);
const W=c.W,all=W.flatMap(e=>[e.w,...e.syn,...e.ant]);
assert.equal(new Set(all).size,all.length,'cada palabra aparece una sola vez');
for(const e of W){assert(e.syn.length>=1,e.w);if(e.ex){assert(e.ex.includes('{'+e.w+'}'),e.w);for(const w of e.okSyn||[])assert(e.syn.includes(w),w);for(const w of e.okAnt||[])assert(e.ant.includes(w),w);}}
for(let i=0;i<500;i++)for(const type of ['syn','ant']){const q=vm.runInContext(`makeChoice('${type}',${3+i%2})`,c),list=type==='syn'?q.entry.syn:q.entry.ant;
 assert.equal(q.options.filter(o=>list.includes(o)).length,1,'una sola respuesta correcta');assert(q.options.includes(q.correct));assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.length,3+i%2);}
console.log(`PASS: ${W.length} palabras sin repetir; 2000 preguntas generadas con una sola respuesta correcta.`);
