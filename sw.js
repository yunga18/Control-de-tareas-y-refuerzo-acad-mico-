const CACHE='yunga-school-focus-v10';
const ASSETS=["./", "./index.html", "./app.js", "./styles.css", "./icon.svg", "./manifest.webmanifest", "assets/bio.svg", "assets/isla.svg", "juegos/aula.css", "juegos/bioexploradores/animal.svg", "juegos/bioexploradores/ecosystems.js", "juegos/bioexploradores/game.js", "juegos/bioexploradores/hero.svg", "juegos/bioexploradores/index.html", "juegos/bioexploradores/plant.svg", "juegos/bioexploradores/scope.svg", "juegos/bioexploradores/style.css", "juegos/endocrino/index.html", "juegos/common.css", "juegos/common.js", "juegos/quiz-engine.js", "juegos/plataforma.js", "juegos/plataforma.css", "juegos/quiz.css", "juegos/multiplicacion/index.html", "juegos/multiplicacion/game.js", "juegos/romanos/index.html", "juegos/romanos/data.js", "juegos/romanos/game.js", "juegos/bingo-romano/index.html", "juegos/bingo-romano/bingo.js", "juegos/sinonimos/index.html", "juegos/sinonimos/data.js", "juegos/sinonimos/game.js", "juegos/camino-palabras/index.html", "juegos/camino-palabras/game.js", "juegos/camino-palabras/style.css", "juegos/analogias/index.html", "juegos/ingles/data.js", "juegos/to-be/index.html", "juegos/to-be/game.js", "juegos/food/index.html", "juegos/food/game.js", "juegos/aventura-ingles/index.html", "juegos/aventura-ingles/engine.js", "juegos/aventura-ingles/levels.js", "juegos/aventura-ingles/game.js", "juegos/aventura-ingles/style.css", "juegos/fracciones/game.js", "juegos/fracciones/index.html", "juegos/fracciones/style.css", "juegos/jerarquia/data.js", "juegos/jerarquia/game.js", "juegos/jerarquia/index.html", "juegos/mcm/game.js", "juegos/mcm/index.html", "juegos/mcm/style.css", "juegos/operaciones/data.js", "juegos/operaciones/game.js", "juegos/operaciones/index.html", "juegos/operaciones/style.css", "juegos/oraciones/data.js", "juegos/oraciones/game.js", "juegos/oraciones/index.html"];
const paths=new Set(ASSETS.map(p=>new URL(p,self.location.href).pathname));
// Actualización automática: con internet siempre se pide la versión más nueva
// (red primero); sin conexión se usa la copia guardada.
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(a=>fetch(a,{cache:'no-cache'}).then(r=>r.ok&&c.put(new URL(a,self.location.href).href.split(/[?#]/)[0],r)).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>(k.startsWith('yunga-school-')||k.startsWith('aula-semilla-'))&&k!==CACHE);
 await Promise.all(old.map(k=>caches.delete(k)));
 await self.clients.claim();
 // Si había una versión anterior, recarga las pestañas abiertas para mostrar la nueva.
 if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin||!paths.has(u.pathname))return;
 const key=u.origin+u.pathname;
 e.respondWith((async()=>{
  try{
   const response=await fetch(e.request,{cache:'no-cache'});
   if(response.ok){const copy=response.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)));}
   return response;
  }catch{
   const cached=await caches.match(key);
   if(cached)return cached;
   throw new Error('Sin conexión y sin copia guardada');
  }
 })());
});
