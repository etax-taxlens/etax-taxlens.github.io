/* TAX Lens: start page opens instantly from the cache, then refreshes in the background (CR-2026-081). Data and the app itself are cached by the page. */
const C='tl-shell-v6',SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.indexOf('tl-shell-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const nav=e.request.mode==='navigate',key=nav?'index.html':e.request;
  const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(key,{ignoreSearch:true}).then(hit=>hit||net.catch(()=>caches.match('index.html'))))});
