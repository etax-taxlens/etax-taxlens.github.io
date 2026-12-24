/* TAX Lens: start page opens instantly from the cache, then refreshes in the background (CR-2026-081). Data and the app itself are cached by the page.
   CR-2026-465 (ADR-0045): /t/ is the page a tablet's camera opens to take the app. It is never answered from here and never kept. A browser that still has the worker
   from before shows the start page there once: when this one takes over it sends that window to the right page. */
const C='tl-shell-v7',SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'],TAB=u=>/^\/t(\/|$)/.test(u.pathname);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.indexOf('tl-shell-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>self.clients.matchAll({type:'window'})).then(ws=>Promise.all(ws.map(w=>{const u=new URL(w.url);if(!TAB(u)||u.search)return;u.search='?1';return w.navigate(u.href).catch(()=>{})}))))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||TAB(u))return;
  const nav=e.request.mode==='navigate',key=nav?'index.html':e.request;
  const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(C).then(c=>c.match(key,{ignoreSearch:true})).then(hit=>hit||net.catch(()=>caches.match('index.html'))))});
