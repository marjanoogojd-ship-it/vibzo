// সবসময় আগে নেট থেকে নতুন ফাইল আনে, নেট না থাকলে পুরোনোটা দেখায়
self.addEventListener('fetch',e=>{
  const q=e.request;
  if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(fetch(q).then(res=>{
    if(res.ok){const copy=res.clone();caches.open('vibzo').then(c=>c.put(q,copy))}
    return res;
  }).catch(()=>caches.match(q)));
});
