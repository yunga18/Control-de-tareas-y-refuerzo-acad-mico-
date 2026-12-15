import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const r={};vm.createContext(r);vm.runInContext(fs.readFileSync(new URL('../juegos/romanos/data.js',import.meta.url),'utf8'),r);
const known={1:'I',4:'IV',9:'IX',14:'XIV',40:'XL',49:'XLIX',90:'XC',99:'XCIX',400:'CD',444:'CDXLIV',900:'CM',1994:'MCMXCIV',2026:'MMXXVI',3999:'MMMCMXCIX'};
for(const [n,s] of Object.entries(known)){assert.equal(r.toRoman(+n),s);assert.equal(r.fromRoman(s),+n);}
for(let n=1;n<=3999;n++)assert.equal(r.fromRoman(r.toRoman(n)),n);
for(const bad of ['IIII','VV','IL','IC','XM','VX','LC','DM','XXXX','IIX','VIV','CCCC','XIIII','LL','IM','XD','MCMC','IXI','','ABC'])assert.equal(r.fromRoman(bad),null,bad);
assert.equal(r.toRoman(0),null);assert.equal(r.toRoman(4000),null);
assert.deepEqual(JSON.parse(JSON.stringify(r.romanParts(1994))),[['M',1000],['CM',900],['XC',90],['IV',4]]);
console.log('PASS: números romanos del 1 al 3999 ida y vuelta; 20 escrituras inválidas rechazadas.');
