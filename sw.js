const cache='shah-kamera-pages-11:'+self.registration.scope
const assets=['./','index.html','app.webmanifest','app.mjs','camera-recorder.mjs','analysis.mjs','vision.mjs','chess.mjs','engine.mjs','style.css','192.png','512.png','stockfish/SOURCES.html','stockfish/Copying.txt']
const stockfish=['js','wasm'].map(ext=>'stockfish/bin/stockfish-19-lite-single.'+ext)
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(cache)
 await c.addAll(assets.map(a=>new Request(new URL(a,self.registration.scope),{cache:'reload'})))
 try{await c.addAll(stockfish)}catch{} // Optional, preserve offline fallback
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await self.clients.claim()
 // Keep unrelated caches and local game data untouched.
})())
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(new URL('recorder-assets/',self.registration.scope).href)){
  const response=caches.open(cache).then(async c=>{
   const cached=await c.match(e.request)
   if(cached)return cached
   const r=await fetch(e.request)
   if(r.ok)try{await c.put(e.request,r.clone())}catch{}
   return r
  })
  e.respondWith(response)
  return
 }
 if([...assets,...stockfish].some(a=>new URL(a,self.registration.scope).href===e.request.url))
 e.respondWith(caches.open(cache).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
}








