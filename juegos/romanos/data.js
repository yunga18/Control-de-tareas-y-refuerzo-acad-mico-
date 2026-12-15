'use strict';
/* Números romanos del 1 al 3999: conversión, validación y descomposición. */
const ROMAN_VALUES={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
const ROMAN_TABLE=[['M',1000],['CM',900],['D',500],['CD',400],['C',100],['XC',90],['L',50],['XL',40],['X',10],['IX',9],['V',5],['IV',4],['I',1]];
function toRoman(n){if(!Number.isInteger(n)||n<1||n>3999)return null;let out='';for(const [s,v] of ROMAN_TABLE)while(n>=v){out+=s;n-=v;}return out;}
/* Devuelve el valor solo si el número está bien escrito (forma estándar); si no, null. */
function fromRoman(text){const s=String(text||'').trim().toUpperCase();if(!/^[IVXLCDM]+$/.test(s))return null;let total=0;for(let i=0;i<s.length;i++){const v=ROMAN_VALUES[s[i]],nx=ROMAN_VALUES[s[i+1]]||0;total+=v<nx?-v:v;}return toRoman(total)===s?total:null;}
/* Partes por posición: 1994 → [['M',1000],['CM',900],['XC',90],['IV',4]] */
function romanParts(n){const parts=[];for(const place of [1000,100,10,1]){const d=Math.floor(n/place)%10*place;if(d)parts.push([toRoman(d),d]);}return parts;}
/* Motivo por el que una escritura no es válida (para explicar errores). */
function romanProblem(text){const s=String(text||'').toUpperCase();if(!s)return 'Escribe al menos un símbolo.';if(/[^IVXLCDM]/.test(s))return 'Solo se usan I, V, X, L, C, D y M.';if(/(VV|LL|DD)/.test(s)||/V.*V|L.*L|D.*D/.test(s))return 'V, L y D no se repiten.';if(/(IIII|XXXX|CCCC|MMMM)/.test(s))return 'I, X, C y M se repiten como máximo tres veces seguidas.';if(/(V[XLCDM]|L[CDM]|D[M])/.test(s))return 'V, L y D nunca se colocan a la izquierda de un símbolo mayor para restar.';if(/(I[LCDM]|X[DM])/.test(s))return 'Solo se resta I antes de V o X, X antes de L o C, y C antes de D o M.';if(/(II[VX]|XX[LC]|CC[DM])/.test(s))return 'Solo se puede restar un símbolo a la vez.';return 'El orden de los símbolos no es el correcto: escribe primero millares, luego centenas, decenas y unidades.';}
