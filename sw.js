const cache='shah-kamera-8'
const assets=['./','index.html','app.webmanifest','app.mjs','analysis.mjs','vision.mjs','chess.mjs','engine.mjs','style.css','192.png','512.png','stockfish/SOURCES.html','stockfish/Copying.txt']
const stockfish=['js','wasm'].map(ext=>'stockfish/bin/stockfish-19-lite-single.'+ext)
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(cache)
 await c.addAll(assets)
 try{await c.addAll(stockfish)}catch{} // Optional, preserve offline fallback
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await self.clients.claim()
 await caches.delete('shah-kamera-7')
})())
self.onfetch=e=>{
 if([...assets,...stockfish].some(a=>new URL(a,self.registration.scope).href===e.request.url))
 e.respondWith(caches.open(cache).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
}






