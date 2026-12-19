const CACHE="sushi-studio-v55";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
const put=(req,r)=>{if(r&&(r.ok||r.type==="opaque")){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r};
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;
 const page=q.mode==="navigate"||/\/(index\.html)?$/.test(new URL(q.url).pathname);
 if(page){
  /* Seite immer frisch aus dem Netz, nur offline aus dem Speicher */
  e.respondWith(new Promise(res=>{let done=false;const fb=()=>caches.match(q).then(h=>h||caches.match("index.html")).then(h=>{if(!done&&h){done=true;res(h)}});
   const t=setTimeout(fb,4000);
   fetch(q,{cache:"no-cache"}).then(r=>{clearTimeout(t);put(q,r);if(!done){done=true;res(r)}}).catch(()=>{clearTimeout(t);fb().then(()=>{if(!done){done=true;res(Response.error())}})})}));
  return}
 e.respondWith(caches.match(q).then(hit=>{const net=fetch(q).then(r=>put(q,r)).catch(()=>hit);return hit||net}))});
