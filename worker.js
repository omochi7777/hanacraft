const prefix='hanacraft:'+self.registration.scope+':'
const cacheName=prefix+'__VERSION__'
const assets=__FILES__.map(file=>new URL(file,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheName).then(cache=>cache.addAll(assets.map(url=>new Request(url,{cache:'reload'}))))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 if(url.href===self.registration.scope)url.pathname+='index.html'
 if(!assets.includes(url.href))return
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(url.href))||fetch(event.request)))
})
