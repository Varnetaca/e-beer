const V='bc-v36',SHELL=['./','index.html','db.js','privacy.html','manifest.webmanifest','icon-192.png','icon-512.png','beerhub.png','beerhub-quadrato.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bc-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// solo i file dell'app: Google e il database passano sempre dalla rete
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
