'use strict';
/* Pantalla completa y controles táctiles transparentes para los juegos de plataformas
   (Camino de palabras y Aventura en inglés), al estilo de Blottito Analogías. */
const PlatformFS=(()=>{
 const body=document.body;let onChange=()=>{},native=false;
 const nativeEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const isOn=()=>body.classList.contains('fs');
 async function enter(){body.classList.add('fs');
  const el=document.documentElement;
  try{if(el.requestFullscreen){await el.requestFullscreen({navigationUI:'hide'});native=true;}else if(el.webkitRequestFullscreen){el.webkitRequestFullscreen();native=true;}}catch{native=false;}
  try{await screen.orientation?.lock?.('landscape');}catch{}
  sync();}
 async function exit(){body.classList.remove('fs');
  try{if(nativeEl())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch{}
  native=false;sync();}
 function sync(){const on=isOn();
  document.querySelectorAll('[data-fs]').forEach(b=>{b.textContent=b.classList.contains('tool')?(on?'✕':'⛶'):(on?'✕ Salir de pantalla completa':'⛶ Pantalla completa');b.setAttribute('aria-label',on?'Salir de pantalla completa':'Pantalla completa');b.title=on?'Salir de pantalla completa':'Pantalla completa';});
  onChange();requestAnimationFrame(()=>onChange());setTimeout(()=>onChange(),250);}
 /* Si se sale con Esc o el botón Atrás del teléfono, también se quita el modo de pantalla completa. */
 const changed=()=>{if(!nativeEl()&&native){native=false;body.classList.remove('fs');sync();}};
 document.addEventListener('fullscreenchange',changed);document.addEventListener('webkitfullscreenchange',changed);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&isOn()&&!nativeEl())exit();});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-fs]');if(b){e.preventDefault();isOn()?exit():enter();}});
 /* Pantallas táctiles: mostrar los botones transparentes */
 const markTouch=()=>body.classList.add('touchui');
 if(matchMedia('(hover:none),(pointer:coarse)').matches)markTouch();
 addEventListener('touchstart',markTouch,{once:true,passive:true});
 /* Bloqueo de gestos: sin zoom con doble toque ni desplazamiento mientras se juega */
 document.addEventListener('gesturestart',e=>e.preventDefault());
 document.addEventListener('dblclick',e=>{if(e.target.closest('.stage'))e.preventDefault();});
 document.addEventListener('touchmove',e=>{if((isOn()||e.target.closest('.stage'))&&!e.target.closest('.result-card'))e.preventDefault();},{passive:false});
 document.addEventListener('contextmenu',e=>{if(e.target.closest('.stage'))e.preventDefault();});
 /* Ancho visible del nivel: en pantalla completa se aprovecha toda la pantalla (de 16:9 a 21:9). */
 function viewWidth(base=960,h=540){if(!isOn())return base;const a=innerWidth/Math.max(1,innerHeight);return Math.round(Math.min(h*21/9,Math.max(base,h*a)));}
 return{init(fn){onChange=fn;sync();},enter,exit,isOn,viewWidth};
})();
