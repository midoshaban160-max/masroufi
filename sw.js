const V="masrouf-v37";
const SHELL=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  // never cache account data or auth
  if(u.hostname.endsWith("supabase.co")||u.hostname.endsWith("supabase.in"))return;
  if(u.origin===location.origin){
    // app: network first so updates arrive, cache when offline
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./index.html"))));
  }else if(/(fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|unpkg)\./.test(u.hostname)){
    // fonts and icons: cache first
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})));
  }
});
// real notifications from the server (football alerts) — iOS needs a visible notification for every push
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(er){d={title:"مصروفي",body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"مصروفي",{body:d.body||"",tag:d.tag||"masroufi",icon:"./icon-192.png",badge:"./icon-192.png",data:{url:d.url||"./"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{const c=L.find(x=>"focus"in x);
  if(c){c.postMessage({type:"open",url});return c.focus().catch(()=>{}).then(()=>{if(c.navigate&&!c.url.startsWith(url.split("#")[0]))return c.navigate(url).catch(()=>{})})}
  return self.clients.openWindow(url)}))});
