/* PrayerTimes service worker — fast static shell, fresh navigation, offline fallback. */
const CACHE = 'islamtimes-v35';
const SHELL = [
  './','./index.html','./style.css','./app.css','./redesign.css','./features.css',
  './fonts.css','./script.js','./motion.js','./features.js','./manifest.json',
  './favicon-v2.svg','./icons/app-icon.svg','./icons/notification-badge.svg','./share-preview.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/screenshot-narrow.svg'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.all(SHELL.map(async path=>{
      try{const response=await fetch(path,{cache:'reload'});if(response.ok)await cache.put(path,response)}catch(_){}
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith('islamtimes-')&&key!==CACHE).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(/aladhan\.com|bigdatacloud\.net|open-meteo\.com/.test(url.hostname))return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const response=await fetch(request);
        if(response.ok){const cache=await caches.open(CACHE);cache.put('./index.html',response.clone()).catch(()=>{})}
        return response;
      }catch(_){const cache=await caches.open(CACHE);return await cache.match('./index.html')||Response.error()}
    })());
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(request,{ignoreSearch:true});
    if(cached)return cached;
    try{
      const response=await fetch(request);
      if(response.ok)cache.put(request,response.clone()).catch(()=>{});
      return response;
    }catch(_){return Response.error()}
  })());
});