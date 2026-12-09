const C='pfm-v4',APP=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./icon-maskable-512.png'],
FB=['app','auth','database'].map(x=>'https://www.gstatic.com/firebasejs/10.12.2/firebase-'+x+'-compat.js');
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.allSettled([...APP.map(u=>c.add(u)),...FB.map(u=>c.add(new Request(u,{mode:'no-cors'})))])));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));
  self.clients.claim();
});
// Stale-while-revalidate: tampil cepat dari cache, sambil mengambil versi terbaru untuk kunjungan berikutnya.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin&&u.hostname!=='www.gstatic.com')return;
  if(e.request.mode==='navigate'){ // halaman utama: ambil jaringan dulu supaya versi terbaru langsung tampil, cache hanya saat offline
    e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return r}).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit||(e.request.destination==='document'?caches.match('./index.html'):Response.error()));
    return hit||net;
  }));
});
