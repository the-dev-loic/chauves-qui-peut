"""Copie le jeu construit dans le dépôt du portfolio, avec les deux scripts communs du site.
Usage : python3 tools/build.py && python3 tools/portfolio.py [chemin du dépôt portofolio]"""
import os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(R), 'portofolio')
s = open(R + '/public/index.html', encoding='utf-8').read()
for a, b in (('<meta charset="utf-8">\n', '<meta charset="utf-8"><script src="/jeux/_lib/clavier.js"></script>\n'),
             ('<title>', '<script src="/jeux/_lib/fluide.js" data-auto></script>\n<title>')):
    assert s.count(a) == 1, a
    s = s.replace(a, b)
# balises de partage (description, image) écrites dans le portfolio : à garder
D = P + '/public/jeux/chauves-qui-peut/index.html'
m = re.findall(r'^<meta (?:name="(?:description|twitter:card)"|property="og:).*$', open(D, encoding='utf-8').read(), re.M)
if m and 'property="og:' not in s: s = s.replace('</title>', '</title>\n' + '\n'.join(m), 1)
with open(P + '/public/jeux/chauves-qui-peut/index.html', 'w', encoding='utf-8', newline='\n') as f: f.write(s)
print('copié dans', P)
