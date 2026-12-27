#!/bin/bash
# Arma el sitio completo de plenafit.com.ar en sitio/:
#   /      → web de la marca (carpeta web/: inicio, tienda y notas)
#   /app/  → la app PLENA FIT (compilada con experiments.baseUrl = /app)
set -e
cd "$(dirname "$0")/.."
bash scripts/web.sh
rm -rf sitio && mkdir sitio
cp -r web/. sitio/
cp -r dist sitio/app
rm -f sitio/app/404.html sitio/app/robots.txt
# El link que el profe le manda al alumno (/app/r/?c=CODIGO) abre directo.
for r in r cuenta profe alumno; do mkdir -p sitio/app/$r && cp dist/index.html sitio/app/$r/index.html; done
# Una sola página 404 para todo el sitio (GitHub Pages usa solo la de la raíz):
# si la dirección es de la app, carga la app; si viene de la dirección vieja
# (/plan, /comida…) la lleva a /app/…; si no, vuelve al inicio.
python3 - <<'P'
h = open('dist/404.html').read()
guia = ("<script>(function(){var p=location.pathname;if(p.indexOf('/app')===0)return;"
        "var r=['/bienvenida','/plan','/comida','/progreso','/historial','/guia','/test','/editar'];"
        "for(var i=0;i<r.length;i++){if(p.indexOf(r[i])===0){location.replace('/app'+p+location.search);return}}"
        "location.replace('/')})()</script>")
h = h.replace('<head>', '<head>' + guia, 1)
open('sitio/404.html', 'w').write(h)
P
echo plenafit.com.ar > sitio/CNAME
touch sitio/.nojekyll
echo "listo: sitio/"
