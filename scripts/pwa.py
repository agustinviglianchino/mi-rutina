import json, os, re, hashlib
from PIL import Image
D = 'dist'; B = json.load(open('app.json'))['expo']['experiments']['baseUrl'].rstrip('/')
for n in (192, 512):
    Image.open('assets/icon.png').resize((n, n), Image.LANCZOS).save(f'{D}/icon-{n}.png')
Image.open('assets/icon.png').resize((180, 180), Image.LANCZOS).save(f'{D}/apple-touch-icon.png')
json.dump({"name": "PLENA FIT", "short_name": "PLENA FIT", "start_url": B + "/", "scope": B + "/", "display": "standalone",
           "background_color": "#0E0E10", "theme_color": "#B8FF3B", "orientation": "portrait",
           "icons": [{"src": B + f"/icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": "any maskable"} for n in (192, 512)]},
          open(f'{D}/manifest.json', 'w'))
archivos = []
for r, _, fs in os.walk(D):
    for f in fs:
        p = os.path.relpath(os.path.join(r, f), D)
        if p in ('sw.js', 'rutina.json', 'metadata.json'): continue
        archivos.append(B + '/' + p.replace(os.sep, '/'))
ver = hashlib.md5(''.join(sorted(archivos)).encode()).hexdigest()[:10]
open(f'{D}/sw.js', 'w').write(f"""const V='remate-{ver}';const A={json.dumps(sorted(archivos) + [B + '/'])};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(V).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
if(u.pathname.endsWith('/rutina.json')){{e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{{ignoreSearch:true}})));return}}
if(e.request.mode==='navigate'){{e.respondWith(fetch(e.request).catch(()=>caches.match('{B}/')));return}}
e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{{const c=res.clone();caches.open(V).then(x=>x.put(e.request,c));return res}})))}});
""")
GUARD = r'''<style>html,body{background:#0E0E10}</style><script>window.__err=[];window.addEventListener('error',function(e){window.__err.push(e.message||String(e))});window.addEventListener('unhandledrejection',function(e){window.__err.push(String(e.reason&&e.reason.message||e.reason))});
setTimeout(function(){var r=document.getElementById('root');if(r&&r.innerText.trim())return;var d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#0E0E10;color:#F4F1EC;font:16px system-ui;padding:28px;display:flex;flex-direction:column;justify-content:center;z-index:9';
d.innerHTML='<b style="font-size:24px">La app no cargó</b><p style="color:#A1A1AA">Tus datos están a salvo. Tocá Reparar para bajar la última versión.</p><button id="rep" style="background:#B8FF3B;color:#0E0E10;border:0;border-radius:14px;padding:16px;font-size:18px;font-weight:800">Reparar</button><p id="det" style="color:#A1A1AA;font-size:12px;margin-top:20px"></p>';
document.body.appendChild(d);document.getElementById('det').textContent='Detalle: '+(window.__err.join(' | ')||'sin error');
document.getElementById('rep').onclick=function(){var p=[];if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)p.push(navigator.serviceWorker.getRegistrations().then(function(a){return Promise.all(a.map(function(x){return x.unregister()}))}));if(window.caches)p.push(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}));Promise.all(p).then(function(){location.reload()},function(){location.reload()})}},12000)</script>'''
h = open(f'{D}/index.html').read()
extra = (f'<meta name="robots" content="noindex,nofollow"><link rel="manifest" href="{B}/manifest.json">'
         f'<link rel="apple-touch-icon" href="{B}/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes">'
         '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
         '<meta name="apple-mobile-web-app-title" content="PLENA FIT"><meta name="theme-color" content="#B8FF3B">')
h = h.replace('</head>', extra + '</head>')
h = h.replace('<head>', '<head>' + GUARD, 1)
h = re.sub(r'<meta name="viewport"[^>]*>', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">', h)
h = h.replace('</head>', '<script data-goatcounter="https://agustinguias.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></head>')
h = h.replace('</body>', f"<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('{B}/sw.js',{{scope:'{B}/'}})</script></body>")
open(f'{D}/index.html', 'w').write(h)
open(f'{D}/robots.txt', 'w').write('User-agent: *\nDisallow: /\n')
open(f'{D}/404.html', 'w').write(h)
open(f'{D}/.nojekyll', 'w').write('')
