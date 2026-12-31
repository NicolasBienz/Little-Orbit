/* One meeting point run here for the tests, with the real server program: node servers.js DIR KIND PORT [LOGFILE]
   DIR = an empty folder of your own outside the repo where the programs were installed (README.md); nothing of them belongs in the repo.   KIND: peerjs | tracker | mqtt | stun (own small one, answers how somebody looks from outside)
   LOGFILE: every letter that comes in, a line each [kind, what, text], to see that nothing readable goes through. Kill the process and the meeting point is dead. */
const { createRequire } = require('module'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'), dgram = require('dgram');
const [, , DIR, KIND, PORT, LOG] = process.argv, rq = createRequire(path.join(path.resolve(DIR), 'x.js')), port = +PORT, HOST = process.env.HOST || '127.0.0.1';
const log = (...a) => { if (LOG) fs.appendFileSync(LOG, JSON.stringify([KIND, ...a]) + '\n'); }, load = f => import(pathToFileURL(path.join(path.resolve(DIR), 'node_modules', f)).toString());
const spy = s => s.on('connection', (c, q) => { log('hello', q.url, q.headers.origin || '', q.headers['user-agent'] || ''); c.on('message', d => log('in', Buffer.from(d).toString('latin1'))); });
process.on('uncaughtException', e => { log('error', String(e)); console.log('error', String(e)); });
(async () => {
  if (KIND === 'peerjs') {
    const { PeerServer } = rq('peer'), { WebSocketServer } = rq('ws');
    PeerServer({ port, host: HOST, path: '/', ...(process.env.ALIVE ? { alive_timeout: +process.env.ALIVE } : {}), createWebSocketServer: o => { const s = new WebSocketServer(o); spy(s); return s; } }, () => console.log('ready')).on('error', e => log('error', String(e)));
  } else if (KIND === 'tracker') {
    const { default: Server } = await load('bittorrent-tracker/server.js'), s = new Server({ udp: false, http: false, stats: false, ws: true });
    spy(s.ws); s.on('error', e => log('error', String(e))); s.on('warning', e => log('warning', String(e))); s.listen(port, HOST, () => console.log('ready'));
  } else if (KIND === 'mqtt') {
    const { Aedes } = await load('aedes/aedes.js'), { WebSocketServer, createWebSocketStream } = rq('ws'), a = Aedes.createBroker ? await Aedes.createBroker() : new Aedes(), h = require('http').createServer(), s = new WebSocketServer({ server: h, handleProtocols: p => p.has('mqtt') ? 'mqtt' : false });
    spy(s); s.on('connection', (c, q) => a.handle(createWebSocketStream(c), q)); a.on('clientError', (c, e) => log('error', String(e))); h.listen(port, HOST, () => console.log('ready'));
  } else if (KIND === 'stun') {
    const s = dgram.createSocket('udp4');
    s.on('message', (m, r) => { if (m.length < 20 || m.readUInt16BE(0) !== 1) return; const o = Buffer.alloc(32), ip = r.address.split('.').map(Number); o.writeUInt16BE(0x101, 0); o.writeUInt16BE(12, 2); m.copy(o, 4, 4, 20); o.writeUInt16BE(0x20, 20); o.writeUInt16BE(8, 22); o[25] = 1; o.writeUInt16BE(r.port ^ 0x2112, 26); [0x21, 0x12, 0xa4, 0x42].forEach((x, i) => { o[28 + i] = ip[i] ^ x; }); s.send(o, r.port, r.address); log('asked', r.address + ':' + r.port); });
    s.bind(port, HOST, () => console.log('ready'));
  }
})();
