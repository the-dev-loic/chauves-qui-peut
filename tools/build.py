import re,os,shutil,sys,hashlib
R=os.path.expanduser('~/cqp');S=R+'/src'
logo=open(S+'/logo.svg').read()
logo=re.sub(r'<metadata>.*?</metadata>','',logo,flags=re.S).replace(' xmlns:c2pa="http://c2pa.org/manifest"','')
h=open(S+'/head.html').read().replace('%LOGO%',logo)
js=''.join(open(f'{S}/game{i}.js').read() for i in range(1,6))
html=h+js
os.makedirs(R+'/public/vendor',exist_ok=True);open(R+'/public/index.html','w').write(html)
i=html.index('<script>\n{')+8;j=html.rindex('</script>');open('/tmp/check.js','w').write(html[i:j])
# site GitHub Pages (PWA)
D=R+'/site';os.makedirs(D+'/vendor',exist_ok=True)
v=hashlib.sha1(html.encode()).hexdigest()[:10]
reg="<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script>"
open(D+'/index.html','w').write(html.replace('</body>',reg+'</body>',1) if '</body>' in html else html+reg)
shutil.copy(S+'/three.min.js',D+'/vendor/three.min.js')
open(D+'/favicon.svg','w').write(logo.replace(' class="logo" aria-hidden="true"',''))
sw=open(R+'/tools/sw.js').read().replace('%V%',v);open(D+'/sw.js','w').write(sw)
shutil.copy(R+'/tools/manifest.webmanifest',D)
print('ok',v,len(html))
