// Chauves qui peut : jeu en solo hors connexion
const V='cqp-f1e1301356',CORE=['./','index.html','vendor/three.min.js','manifest.webmanifest','favicon.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='cqp-fonts').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.host)){// polices : gardées après le 1er chargement
    e.respondWith(caches.open('cqp-fonts').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{c.put(e.request,n.clone());return n}))));return}
  if(u.origin!==location.origin)return;
  // page : réseau d'abord (mises à jour), cache si hors ligne ; le reste : cache d'abord
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(n=>{caches.open(V).then(c=>c.put('index.html',n.clone()));return n}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
