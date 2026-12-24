const key='primary-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./index.html','./icon.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
const u=e.request.url,base=self.registration.scope;
if(e.request.method==='GET' && [base,base+'index.html',base+'icon.png'].includes(u))
e.respondWith(caches.open(key).then(c=>c.match(u===base?base+'index.html':u)).then(r=>r||fetch(e.request)));
});