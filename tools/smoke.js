// Test fumée : charge index.html (racine), lance une partie et pose une tour via window.__cqp.
// Usage : node tools/smoke.js   (Playwright requis ; code de sortie 1 si échec)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  let ok = false;
  try {
    const c = await b.newContext({ viewport: { width: 1000, height: 600 }, serviceWorkers: 'block' });
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(url);
    await p.evaluate(() => { localStorage.setItem('cqp-story', '1'); localStorage.setItem('cqp-tuto', '1'); });
    await p.reload();
    await p.waitForFunction(() => window.__cqp, null, { timeout: 30000 });
    for (const s of ['#go', '#oDeck', '#setupGo']) {
      const el = await p.$(s);
      if (el && await el.isVisible()) await el.click().catch(() => {});
      await p.waitForTimeout(700);
    }
    const r = await p.evaluate(() => {
      const Q = window.__cqp, n0 = Q.towers.length;
      let sp = null;
      for (let x = -12; x <= 12 && !sp; x++) for (let z = -30; z <= -10 && !sp; z++) if (Q.canBuild(x, z)) sp = [x, z];
      if (!sp) return { err: 'aucun emplacement constructible' };
      Q.placeTower('archer', Q.freePad(sp[0], sp[1]));
      return { n0, n1: Q.towers.length, sp };
    });
    console.log('tour', JSON.stringify(r));
    ok = !r.err && r.n1 === r.n0 + 1 && !errs.length;
  } catch (e) { errs.push(e.message); }
  await b.close(); srv.close();
  errs.forEach(e => console.log('ERR', e));
  console.log(ok ? 'smoke ok' : 'smoke ÉCHEC');
  process.exit(ok ? 0 : 1);
})();
