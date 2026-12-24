self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version)
 await c.addAll(files.slice(0,7))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('island-ios-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(!u.href.startsWith(self.registration.scope)||e.request.method!=='GET')return
 const f=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(files.includes(f))e.respondWith(caches.open(version).then(async c=>(await c.match(f))||fetch(e.request)))
})
let job
async function notify(island){for(const client of await self.clients.matchAll({includeUncontrolled:true}))if(client.url.startsWith(self.registration.scope))client.postMessage({island})}
async function fill(){
 const c=await caches.open(version)
 const queue=files.slice()
 let done=0
 async function worker(){while(queue.length){
  const f=queue.shift()
  try{if(!await c.match(f))await c.add(f);done++}catch{}
  if(done%6===0)await notify('保存离线课程 '+Math.floor(done/files.length*100)+'%')
 }}
 await Promise.all(Array.from({length:5},worker))
 await notify(done===files.length?'离线课程已就绪':'部分未保存，点此重试')
}
self.addEventListener('message',e=>{if(e.data==='cache')e.waitUntil(job||(job=fill().finally(()=>job=null)))})
