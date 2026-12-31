// Works without internet: pages come from the network first, voices from the phone first.
const C='salita-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','data.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('salita-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>e.waitUntil((async()=>{const c=await caches.open(C);const have=new Set((await c.keys()).map(r=>r.url)),q=e.data.filter(u=>!have.has(new URL(u,location.href).href));await Promise.all([...Array(8)].map(async()=>{while(q.length){const u=q.shift();try{await c.add(u);}catch(x){}}}));})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.endsWith('.mp3'))e.respondWith((async()=>{const c=await caches.open(C);let m=await c.match(u.href);if(!m){m=await fetch(u.href);if(m.ok)await c.put(u.href,m.clone());}
    const g=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!g||!m.ok)return m; // iPhones ask for a piece of the file
    const b=await m.arrayBuffer(),a=+g[1],z=g[2]?Math.min(+g[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});})());
  else e.respondWith(fetch(r).then(m=>{if(m.ok){const k=m.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,k));}return m;}).catch(()=>caches.match(u.origin+u.pathname)));});
