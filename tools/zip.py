"""Régénère le zip du jeu seul (après tools/build.py).

Usage : python3 tools/zip.py [destination]   (défaut : /mnt/project-files/jeux/chauves-qui-peut.zip)
Contenu : chauves-qui-peut/{public/index.html, public/vendor/three.min.js,
server.js, ws-lite.js, package.json, LISEZ-MOI.txt, JOUER.bat}
"""
import os, sys, zipfile

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dest = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/jeux/chauves-qui-peut.zip'
files = {
    'public/index.html': 'public/index.html',
    'public/vendor/three.min.js': 'vendor/three.min.js',
    'server.js': 'serveur/server.js',
    'ws-lite.js': 'serveur/ws-lite.js',
    'package.json': 'serveur/package.json',
    'LISEZ-MOI.txt': 'tools/zip/LISEZ-MOI.txt',
    'JOUER.bat': 'tools/zip/JOUER.bat',
}
if not os.path.exists(R + '/public/index.html'): sys.exit('Lancer tools/build.py d\'abord')
os.makedirs(os.path.dirname(os.path.abspath(dest)), exist_ok=True)
tmp = dest + '.tmp'
with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as z:
    for arc, src in files.items(): z.write(f'{R}/{src}', 'chauves-qui-peut/' + arc)
os.replace(tmp, dest)
print('zip', dest, os.path.getsize(dest))
