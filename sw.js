/* Masar service worker — network-first for same-origin GETs so the in-page
   auto-updater always gets fresh HTML/assets when online, with a cached copy
   kept only as an offline fallback. version.json is never cached. */
const CACHE = 'masar-shell-v1';
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var req = e.request;
  var url;
  try { url = new URL(req.url); } catch(_) { return; }
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.indexOf('version.json') !== -1) return;
  e.respondWith(
    fetch(req).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ try { c.put(req, copy); } catch(_){} });
      return res;
    }).catch(function(){ return caches.match(req); })
  );
});
