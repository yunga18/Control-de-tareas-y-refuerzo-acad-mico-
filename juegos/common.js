'use strict';
// Barra del aula virtual (estilo LMS) y registro de la última actividad abierta.
// Los juegos mantienen sus propios avances locales.
(()=>{
const GAMES={mcm:['Isla MCM','matematicas'],fracciones:['Misión Fracciones','matematicas'],operaciones:['Taller de fracciones','matematicas'],jerarquia:['Jerarquía de operaciones','matematicas'],bioexploradores:['Bioexploradores','ciencias'],endocrino:['Misión Endocrina','ciencias'],oraciones:['El taller de las oraciones','lengua'],multiplicacion:['Repaso de multiplicaciones','matematicas'],romanos:['Números romanos','matematicas'],'bingo-romano':['Bingo romano','matematicas'],sinonimos:['Sinónimos y antónimos','lengua'],'camino-palabras':['Camino de palabras','lengua'],analogias:['Blottito Analogías','lengua'],'to-be':['The verb «to be»','ingles'],food:['Food · Las comidas','ingles'],'aventura-ingles':['Aventura en inglés','ingles']};
const TRACKED=Object.keys(GAMES).filter(g=>g!=='bingo-romano');
const COURSES={matematicas:'Matemáticas',ciencias:'Ciencias Naturales',lengua:'Lengua y Literatura',ingles:'Inglés'};
const id=location.pathname.split('/').filter(Boolean).at(-2),game=GAMES[id];
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let meta;try{meta=JSON.parse(localStorage.getItem('yunga-school-focus-v1')||'{}');}catch{meta={};}
if(!meta||typeof meta!=='object'||Array.isArray(meta))meta={};
const name=typeof meta.name==='string'&&meta.name.trim()?meta.name.trim().slice(0,40):'Exploradora';
const initials=name.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'E';
const bar=document.querySelector('.school-return');
if(bar&&game){
 const course=game[1],root='../../index.html';
 bar.className='school-return ys-lms';
 bar.innerHTML=`<nav class="ys-navbar" aria-label="Aula virtual"><a class="ys-brand" href="${root}#inicio"><span class="ys-mark">YS</span><span class="ys-name">Yunga School</span></a><div class="ys-links"><a href="${root}#inicio">Área personal</a><a class="active" href="${root}#cursos">Mis cursos</a><a href="${root}#progreso">Calificaciones</a></div><a class="ys-user" href="${root}#progreso" title="${E(name)}"><span class="ys-avatar">${E(initials)}</span><span class="ys-username">${E(name)}</span></a></nav><div class="ys-pagebar"><ol class="ys-crumbs" aria-label="Ruta de navegación"><li><a href="${root}#cursos">Mis cursos</a></li><li><a href="${root}#${course}">${COURSES[course]}</a></li><li aria-current="page">${game[0]}</li></ol><a class="ys-back" href="${root}#${course}">← Volver al curso</a></div>`;
 document.body.classList.add('ys-in-lms');
}
if(TRACKED.includes(id))try{meta.lastGame=id;localStorage.setItem('yunga-school-focus-v1',JSON.stringify(meta));}catch{const p=document.createElement('p');p.className='school-save-notice';p.textContent='Este navegador no permite guardar el avance. Puedes jugar, pero tu progreso podría perderse al cerrar.';bar?.after(p);}
})();
