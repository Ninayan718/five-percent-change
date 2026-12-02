const CACHE='five-percent-e42d614d43';
const FILES=['./','./index.html','./apple-touch-icon.png','./manifest.json'];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(
    caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
      if(resp.ok){const cp=resp.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}
      return resp;
    }).catch(()=>caches.match('./index.html')))
  );
});
