/* "Playing Little Orbit" in Discord, by itself, for every player who has Discord open on this computer. Discord listens on a local pipe and speaks in frames: int32LE opcode, int32LE length, JSON
   (docs.discord.com/developers/topics/rpc, "RPC over IPC"). First a handshake with the number of the game's application, READY comes back, then SET_ACTIVITY. No login, no key, nothing over the internet.
   Discord also tells who is logged in: that is never looked at.
   What is shown comes from the game (src/js/13zy-app-discord.js), so a game update can change it without a new installer. clean(o) lets through {id, name, details, state, start, image, imageText} and nothing else.
   NOTHING HERE MAY DISTURB THE GAME: no Discord, Discord opened later or closed again, a number it doesn't know, nonsense on the pipe: no message, no log, just another look after a while. No timer or pipe keeps the app open. */
const { createConnection } = require('net'), path = require('path');
const HANDSHAKE = 0, FRAME = 1, CLOSE = 2, PING = 3, PONG = 4;

/* what the page may say; null = show nothing */
const text = v => { if (typeof v !== 'string') return undefined; v = v.replace(/[\s\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 128).replace(/[\ud800-\udbff]$/, '').trim(); return v.length > 1 ? v : undefined; };   /* 2 to 128 characters, or Discord refuses the whole activity */
const picture = v => typeof v === 'string' && (/^[\w-]{1,128}$/.test(v) || /^https:\/\/\S{4,240}$/.test(v)) ? v : undefined;   /* the name of a picture uploaded on Discord's page, or a link. None = the application's own icon */
function clean(o) {
  if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !/^\d{17,20}$/.test(o.id)) return null;
  const a = { name: text(o.name), details: text(o.details), state: text(o.state) }, large_image = picture(o.image), large_text = text(o.imageText);
  if (Number.isInteger(o.start) && o.start > 1e12) a.timestamps = { start: Math.min(o.start, Date.now()) };   /* since when, in ms: Discord counts up from there */
  if (large_image) a.assets = { large_image, large_text };
  return { id: o.id, activity: JSON.parse(JSON.stringify(a)) };   /* without the empty ones */
}

const frame = (op, o) => { const b = Buffer.from(JSON.stringify(o)), h = Buffer.alloc(8); h.writeInt32LE(op, 0); h.writeInt32LE(b.length, 4); return Buffer.concat([h, b]); };
/* bytes come in pieces of any size → got(opcode, object); bad() when it isn't Discord's language */
const reader = (got, bad) => { let b = Buffer.alloc(0); return d => { b = Buffer.concat([b, d]);
  while (b.length >= 8) { const n = b.readInt32LE(4); if (n < 0 || n > 1e6) return bad(); if (b.length < 8 + n) return;
    const op = b.readInt32LE(0), t = b.toString('utf8', 8, 8 + n); b = b.subarray(8 + n); let o; try { o = JSON.parse(t); } catch (e) { return bad(); } got(op, o); } }; };
/* where it may listen: up to ten Discords at once. Linux and macOS only for the tests */
const places = () => (process.platform === 'win32' ? ['\\\\?\\pipe\\'] : [...new Set([process.env.XDG_RUNTIME_DIR, process.env.TMPDIR, process.env.TMP, process.env.TEMP, '/tmp'])].filter(Boolean).map(d => path.join(d, '/')))
  .flatMap(d => Array.from({ length: 10 }, (_, i) => d + 'discord-ipc-' + i));

/* gap: at most one change in that time, the newest wins (Discord takes 5 in 20 s) · again: no Discord, the next look · slow: it answered the call and then says nothing */
function discord({ pid = process.pid, gap = 15000, again = 20000, slow = 60000, where = places() } = {}) {
  let want = null, over = false, pipe = null, id = null, ready = false, sent = null, last = -Infinity, no = 0, n = 0, tCall = null, tPut = null;
  const calm = f => (...a) => { try { return f(...a); } catch (e) {} }, after = (f, ms) => { const t = setTimeout(calm(f), ms); t.unref(); return t; };
  const put = () => {
    clearTimeout(tPut); if (!ready || !want) return;
    const t = JSON.stringify(want.activity), wait = last + gap - performance.now(); if (t === sent) return;
    if (wait > 0) { tPut = after(put, wait); return; }
    last = performance.now(); sent = t; pipe.write(frame(FRAME, { cmd: 'SET_ACTIVITY', args: { pid, activity: want.activity }, nonce: String(++n) }));
  };
  /* one place after the other, from the first */
  const call = (i = 0) => {
    clearTimeout(tCall); tCall = null; if (!want || pipe) return;
    if (i >= where.length) { tCall = after(call, again); return; }
    const c = pipe = createConnection(where[i]); c.unref(); id = want.id; let up = false, refused = false; const t = after(() => c.destroy(), slow);
    c.on('connect', calm(() => { up = true; c.write(frame(HANDSHAKE, { v: 1, client_id: id })); }));
    c.on('data', calm(reader((op, o) => {
      if (c !== pipe) return;
      if (op === PING) c.write(frame(PONG, o));
      else if (op === CLOSE) { if (!ready) { refused = true; no++; } c.destroy(); }
      else if (op === FRAME && o && o.evt === 'READY') { clearTimeout(t); ready = true; no = 0; put(); }
      else if (op === FRAME && o && o.evt === 'ERROR' && ready) { sent = null; clearTimeout(tPut); tPut = after(put, gap * 8); }   /* it didn't take that one: the next change is sent as always, the same again only after a while */
    }, () => c.destroy())));
    c.on('error', () => {});
    c.on('close', calm(() => { clearTimeout(t); if (c !== pipe) return; const was = ready; pipe = null; ready = false; sent = null; clearTimeout(tPut);
      if (was || refused) tCall = after(call, again * 2 ** Math.min(no, 4)); else call(i + 1); }));   /* Discord closed: another look later. It doesn't know the number: ever later. Nobody there, or nobody who answers: the next place */
  };
  /* off: the line under his name goes at once */
  const hang = () => { clearTimeout(tCall); clearTimeout(tPut); tCall = null; const c = pipe, on = ready && sent; pipe = null; ready = false; sent = null; if (!c) return;
    if (on) c.write(frame(FRAME, { cmd: 'SET_ACTIVITY', args: { pid, activity: null }, nonce: String(++n) })); if (c.connecting) c.destroy(); else { c.end(frame(CLOSE, {})); after(() => c.destroy(), 2000); } };
  return {
    show: calm(o => { if (over) return; want = clean(o); if (!want) return hang(); if (want.id !== id) { hang(); no = 0; id = want.id; } if (pipe) put(); else if (!tCall) call(); }),
    end: calm(() => { over = true; want = null; hang(); })
  };
}
module.exports = { discord, clean };
