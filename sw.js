const C='gym-14',F=['./','three.min.js','model.js','anatomy.js','human.js','coach.js','moves.js','yoga.js','gear.js','stage.js','store.js','plan.js','app.js','thumbs.webp','machines.webp','outfit.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// saved copy first, so it opens with no signal; refresh the copy in the background
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 e.respondWith(caches.open(C).then(async c=>{const k=e.request.mode=='navigate'?'./':e.request,h=await c.match(k),n=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)c.put(k,r.clone());return r});if(h){e.waitUntil(n.catch(()=>{}));return h}return n}))});
