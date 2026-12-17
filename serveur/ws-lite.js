// WebSocket minimal (RFC 6455), sans dépendance : messages texte courts uniquement.
// attach(server, onConnection(conn, req)) ; chaque connexion offre send(texte), close(),
// et les rappels onmessage(texte) / onclose().
const crypto = require('crypto');

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_PAYLOAD = 16 * 1024;

function frame(opcode, payload) {
  const len = payload.length;
  const head = len < 126 ? Buffer.from([0x80 | opcode, len]) : Buffer.from([0x80 | opcode, 126, len >> 8, len & 0xff]);
  return Buffer.concat([head, payload]);
}

function attach(server, onConnection) {
  server.on('upgrade', (req, socket) => {
    const key = req.headers['sec-websocket-key'];
    if (!key || (req.headers.upgrade || '').toLowerCase() !== 'websocket') {
      socket.destroy();
      return;
    }
    const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
    socket.setNoDelay(true);

    let open = true;
    let pending = Buffer.alloc(0);
    const conn = {
      onmessage: null,
      onclose: null,
      send(text) {
        const payload = Buffer.from(text);
        if (open && payload.length < 65536) socket.write(frame(0x1, payload));
      },
      close() {
        if (!open) return;
        open = false;
        socket.end(frame(0x8, Buffer.alloc(0)));
        conn.onclose?.();
      },
    };

    socket.on('data', (chunk) => {
      pending = Buffer.concat([pending, chunk]);
      while (open && pending.length >= 2) {
        const opcode = pending[0] & 0x0f;
        const fin = pending[0] & 0x80;
        const masked = pending[1] & 0x80;
        let len = pending[1] & 0x7f;
        let offset = 2;
        if (len === 126) {
          if (pending.length < 4) return;
          len = pending.readUInt16BE(2);
          offset = 4;
        }
        // Trames trop longues, fragmentées ou non masquées : hors protocole pour ce jeu.
        if (len === 127 || len > MAX_PAYLOAD || !masked || !fin) return conn.close();
        if (pending.length < offset + 4 + len) return;
        const mask = pending.subarray(offset, offset + 4);
        const payload = Buffer.from(pending.subarray(offset + 4, offset + 4 + len));
        for (let i = 0; i < len; i++) payload[i] ^= mask[i & 3];
        pending = pending.subarray(offset + 4 + len);

        if (opcode === 0x1) conn.onmessage?.(payload.toString('utf8'));
        else if (opcode === 0x8) conn.close();
        else if (opcode === 0x9) socket.write(frame(0xa, payload)); // ping → pong
      }
    });
    socket.on('close', () => {
      if (!open) return;
      open = false;
      conn.onclose?.();
    });
    socket.on('error', () => socket.destroy());

    onConnection(conn, req);
  });
}

module.exports = { attach };
