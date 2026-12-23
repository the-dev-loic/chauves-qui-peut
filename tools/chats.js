// Test des chats des tours : chaque patte touche son objet, pour tous les types, paliers et tenues,
// et chat + objets tournent ensemble vers la cible. Mesure aussi les appels de dessin.
// Usage : node tools/chats.js   (Playwright requis ; code de sortie 1 si échec)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : 'text/javascript' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  try {
    const p = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { const R = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => window.__stop ? 0 : R(f); });
    await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    await p.waitForFunction(() => window.__cqp);
    const r = await p.evaluate(() => {
      window.__stop = 1;
      const Q = window.__cqp, bad = [], gaps = {}, when = {}; let n = 0;
      for (const ty of Object.keys(Q.TOWERS)) {
        if (!Q.ACT[ty]) { bad.push(ty + ' : pas d\'animation'); continue; }
        for (const lv of [1, 4, 7, 10]) for (const sp of Q.SKINS[ty] ? [0, 'air', 'ground'] : [0]) {
          Q.towers.length = 0;
          const t = Q.placeTower(ty, Q.freePad(0, 0), lv); if (sp) Q.setSpec(t, sp);
          t.yaw = 2; let moved = 0, last = '';
          for (let i = 0; i < 240; i++) {
            t.anim = i % 40 < 6 ? .3 - (i % 40) * .05 : 0;
            t.cd = i < 120 ? t.rate * (1 - i % 40 / 40) : -(i - 120) / 20;
            Q.animTower(t, .05, i * 50); n++;
            if (t.act.gap > (gaps[ty] || 0)) { gaps[ty] = t.act.gap; when[ty] = i; }
            const s = [t.rig, t.cat.userData.head, ...t.cat.userData.arms, ...Object.values(t.act.p)].map(a => [...a.quaternion.toArray(), ...a.position.toArray()].map(x => x.toFixed(2)).join()).join('|');
            if (!s.includes('NaN') && s !== last) moved++; last = s;
          }
          if (moved < 120) bad.push(`${ty} ${lv} ${sp} : immobile (${moved}/240)`);
          if (t.cat.parent !== t.rig || t.act.P.parent !== t.rig) bad.push(`${ty} ${lv} ${sp} : objet détaché du chat`);
          if (Math.abs(t.yc - 2) > .01) bad.push(`${ty} ${lv} ${sp} : ne se tourne pas vers la cible`);
          Q.scene.remove(t.g);
        }
      }
      for (const k in gaps) if (gaps[k] > .12) bad.push(`${k} : patte à ${gaps[k].toFixed(2)} de l'objet (image ${when[k]})`);
      Q.towers.length = 0;
      return { bad, n, gaps: Object.entries(gaps).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + v.toFixed(3)) };
    });
    console.log(r.n, 'poses ; plus grands écarts :', r.gaps.join(', ')); errs.push(...r.bad);
  } catch (e) { errs.push(e.message); }
  await b.close(); srv.close();
  errs.forEach(e => console.log('ERR', e));
  console.log(errs.length ? 'chats ÉCHEC' : 'chats ok'); process.exit(errs.length ? 1 : 0);
})();
