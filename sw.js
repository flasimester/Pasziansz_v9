const root=new URL('./',self.location.href)
const prefix='pasziansz:'+root.pathname+':'
const cacheName=prefix+'83'
const urls=['index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','icon-32.png'].map(f=>new URL(f,root).href)
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(urls)))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const target=new URL(event.request.url)
 target.hash=target.search=''
 const key=target.href===root.href?urls[0]:target.href
 if(!urls.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const response=await fetch(event.request)
   if(response.ok){
    try{await cache.put(key,response.clone())}catch{}
    return response
   }
   return await cache.match(key)||response
  }catch{
   return await cache.match(key)||Response.error()
  }
 })())
})
