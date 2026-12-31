/* network first, cached copy when offline */
const C='os-v11';
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||new URL(r.url).pathname.includes('/api/'))return;
 e.respondWith(fetch(r).then(res=>{if(res.ok&&res.status===200){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(fetch('index.html').then(r=>r.text()).then(h=>caches.open(C).then(c=>c.addAll(['./','index.html','instant.html',...[...h.matchAll(/(?:src|href)="((?:js|css|assets)\/[^"]+)"/g)].map(m=>m[1])]))))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
