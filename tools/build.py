"""Assemble le jeu depuis src/ (à lancer depuis n'importe où).

Sorties :
  index.html, sw.js, favicon.svg  à la racine du dépôt (GitHub Pages, PWA)
  public/index.html + public/vendor/three.min.js  (version PC, pour le zip)
Vérifie aussi la syntaxe du JS avec node --check.
"""
import re, os, shutil, sys, hashlib, subprocess, tempfile

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = R + '/src'

def rd(p):
    with open(p, encoding='utf-8') as f: return f.read()

def wr(p, s):
    with open(p, 'w', encoding='utf-8', newline='\n') as f: f.write(s)

logo = rd(S + '/logo.svg')
logo = re.sub(r'<metadata>.*?</metadata>', '', logo, flags=re.S).replace(' xmlns:c2pa="http://c2pa.org/manifest"', '')
html = rd(S + '/head.html').replace('%LOGO%', logo) + ''.join(rd(f'{S}/{f}.js') for f in ('game1', 'game2', 'game3', 'chats', 'game4', 'game5'))

# vérification syntaxe du bloc JS unique
i = html.index('<script>\n{') + 8; j = html.rindex('</script>')
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as t: t.write(html[i:j])
r = subprocess.run(['node', '--check', t.name], capture_output=True, text=True); os.unlink(t.name)
if r.returncode: sys.exit('Erreur de syntaxe JS :\n' + r.stderr)

# version PC (zip)
os.makedirs(R + '/public/vendor', exist_ok=True)
wr(R + '/public/index.html', html)
shutil.copy(R + '/vendor/three.min.js', R + '/public/vendor/three.min.js')

# site GitHub Pages (PWA) à la racine
v = hashlib.sha1(html.encode()).hexdigest()[:10]
reg = "<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script>"
wr(R + '/index.html', html.replace('</body>', reg + '</body>', 1) if '</body>' in html else html + reg)
wr(R + '/favicon.svg', logo.replace(' class="logo" aria-hidden="true"', ''))
wr(R + '/sw.js', rd(R + '/tools/sw.js').replace('%V%', v))
shutil.copy(R + '/tools/manifest.webmanifest', R + '/manifest.webmanifest')
print('ok', v, len(html))
