// Serveur de Chauves qui peut, sans dependance : node server.js
// Sert public/ et relaie la coop en reseau local (WebSocket).
// Le premier joueur connecte est l'hote : il fait tourner la partie, les autres la rejoignent.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { attach } = require('./ws-lite');

const PORT = Number(process.env.PORT) || 3006;
const ROOT = path.join(__dirname, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2',
};

function lanIps() {
  const ips = [];
  for (const list of Object.values(os.networkInterfaces()))
    for (const n of list || []) if (n.family === 'IPv4' && !n.internal) ips.push(n.address);
  return ips;
}

const server = http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(req.url.split('?')[0]); } catch { return res.writeHead(400).end(); }
  if (urlPath === '/info') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' });
    return res.end(JSON.stringify({ ips: lanIps(), port: PORT }));
  }
  const file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(ROOT)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end('404');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('Chauves qui peut est lance.\n');
  console.log(`  Sur ce PC          : http://localhost:${PORT}`);
  for (const ip of lanIps()) console.log(`  Sur le meme reseau : http://${ip}:${PORT}`);
  console.log('');
});
server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Le port ${PORT} est deja utilise : le jeu tourne peut-etre deja.` : err.message);
  process.exit(1);
});

// ---------- Reseau : salons coop (4 max) et duel 1 contre 1 (2 max) ----------
// ws://hote/?room=coop ou ?room=duel. En coop, le premier joueur est l'hote et fait
// tourner la partie ; en duel, chacun simule son chateau et le serveur relaie.
const rooms = {
  coop: { max: 4, clients: new Map(), hostId: null },
  duel: { max: 2, clients: new Map(), hostId: null },
};
let nextId = 1;

attach(server, (conn, req) => {
  let name = 'coop';
  try { if (new URL(req.url, 'http://x').searchParams.get('room') === 'duel') name = 'duel'; } catch {}
  const R = rooms[name];
  if (R.clients.size >= R.max) { conn.send(JSON.stringify({ t: 'full', room: name })); return conn.close(); }
  const sendTo = (cid, msg) => R.clients.get(cid)?.send(JSON.stringify(msg));
  const peers = () => { const m = { t: 'peers', ids: [...R.clients.keys()], hostId: R.hostId }; for (const cid of R.clients.keys()) sendTo(cid, m); };
  const id = nextId++;
  R.clients.set(id, conn);
  if (R.hostId === null) R.hostId = id;
  sendTo(id, { t: 'welcome', id, host: R.hostId === id, room: name });
  peers();
  if (name === 'duel' && R.clients.size === 2) [...R.clients.keys()].forEach((cid, side) => sendTo(cid, { t: 'duelgo', side }));

  conn.onmessage = (text) => {
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    m.from = id;
    if (name === 'coop') {
      // Les invites ne parlent qu'a l'hote (actions) ou a tout le monde (position) ;
      // seuls les messages d'etat de l'hote sont diffuses comme tels.
      if (m.to === 'host') { if (id !== R.hostId) sendTo(R.hostId, m); return; }
      if (['snap', 'towers', 'toast', 'fx'].includes(m.t) && id !== R.hostId) return;
    }
    const s = JSON.stringify(m);
    for (const [cid, c] of R.clients) if (cid !== id) c.send(s);
  };
  conn.onclose = () => {
    R.clients.delete(id);
    if (R.hostId === id) {
      R.hostId = R.clients.size ? R.clients.keys().next().value : null;
      if (R.hostId !== null && name === 'coop') sendTo(R.hostId, { t: 'promote' });
    }
    peers();
  };
});
