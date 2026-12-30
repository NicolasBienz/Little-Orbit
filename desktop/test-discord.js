/* A Discord that isn't one: it listens on the same pipe, speaks the same frames and is as strict as the real one. Prints ok or WRONG.
     node test-discord.js                                                          discord.js alone, with short times (10 s)
     node pack-game.js; ORBIT_TEST=/tmp/y xvfb-run -a node test-discord.js app      and the real app, with a number that's only for the test put into its copy of the game (2 min; APP = the built program) */
const net = require('net'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process'), { discord, clean } = require('./discord');
const WIN = process.platform === 'win32', ID = '123456789012345678', nap = ms => new Promise(r => setTimeout(r, ms)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let bad = 0; const ok = (what, yes, more) => { if (!yes) bad++; console.log((yes ? 'ok    ' : 'WRONG ') + what + (yes ? '' : ' ' + JSON.stringify(more))); };
const till = async (f, ms = 3000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) return false; await nap(5); } return true; };

/* the frames once more, written apart from discord.js: opcode and length in 4 bytes each, the lowest first, then JSON in UTF-8 */
const le = x => [x & 255, x >> 8 & 255, x >> 16 & 255, x >> 24 & 255], frame = (op, o) => { const t = new TextEncoder().encode(JSON.stringify(o)); return Buffer.from([...le(op), ...le(t.length), ...t]); };
const reader = (got, junk) => { const q = []; return d => { q.push(...d); const num = i => q[i] | q[i + 1] << 8 | q[i + 2] << 16 | q[i + 3] << 24;
  while (q.length >= 8 && q.length >= 8 + num(4)) { const op = num(0), f = q.splice(0, 8 + num(4)).slice(8); let o; try { o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(f))); } catch (e) { junk(); return; } got(op, o); } }; };

/* what the real one checks: docs.discord.com/developers/topics/rpc and /events/gateway-events#activity-object; empty or one-letter texts make it refuse the whole activity */
const wrong = a => { if (a === null) return ''; const str = (o, k, min, max) => o[k] === undefined || typeof o[k] === 'string' && o[k].length >= min && o[k].length <= max ? '' : k + ' ';
  const known = (o, l) => Object.keys(o).filter(k => !l.includes(k)).map(k => k + ' is not allowed ').join(''), s = a.assets || {}, t = a.timestamps || {};
  return known(a, ['name', 'details', 'state', 'timestamps', 'assets']) + known(s, ['large_image', 'large_text']) + known(t, ['start']) + str(a, 'name', 1, 128) + str(a, 'details', 2, 128) + str(a, 'state', 2, 128) + str(s, 'large_image', 1, 256) + str(s, 'large_text', 2, 128) + (t.start === undefined || Number.isInteger(t.start) && t.start > 0 ? '' : 'start '); };
/* calls = who called with what; sets = every SET_ACTIVITY with its time; shown = what stands under his name now */
function fake(at, { id = ID, wait = 0, mute = false, refuse = null } = {}) {
  const F = { calls: [], sets: [], errors: [], pongs: [], shown: null, open: new Set(), first: [] };
  F.up = () => new Promise((r, no) => { F.srv = net.createServer(c => { let hello = false; F.open.add(c); const out = (op, o) => { if (!c.destroyed) c.write(frame(op, o)); }; F.out = out; F.sock = c;
    c.on('error', () => {}); c.on('close', () => { F.open.delete(c); if (F.by === c) { F.shown = null; F.gone = Date.now(); } });
    c.on('data', d => { F.raw = Buffer.concat([F.raw || Buffer.alloc(0), d]); }); c.on('data', reader((op, o) => { F.first.push([op, hello]);
      if (op === 0) { hello = true; F.calls.push({ ...o, t: Date.now() }); if (mute) return; if (o.client_id !== id) { out(2, { code: 4000, message: 'Invalid Client ID' }); c.end(); return; }
        setTimeout(() => { F.ready = Date.now(); out(1, { cmd: 'DISPATCH', evt: 'READY', nonce: null, data: { v: 1, config: { cdn_host: 'cdn.discordapp.com', api_endpoint: '//discord.com/api', environment: 'production' }, user: { id: '53908232506183680', username: 'somebody' } } }); }, wait); }
      else if (op === 4) F.pongs.push(o);
      else if (op === 2) c.end();
      else if (op === 1 && o.cmd === 'SET_ACTIVITY') { const e = !hello ? 'no handshake' : o.args.activity === undefined ? 'no activity' : !Number.isInteger(o.args.pid) ? 'pid' : refuse && refuse(o.args.activity) ? 'refused' : wrong(o.args.activity);
        F.sets.push({ t: Date.now(), pid: o.args.pid, a: o.args.activity, nonce: o.nonce }); if (e) { F.errors.push(e); out(1, { cmd: 'SET_ACTIVITY', evt: 'ERROR', nonce: o.nonce, data: { code: 4000, message: e } }); return; }
        F.shown = o.args.activity; F.by = c; out(1, { cmd: 'SET_ACTIVITY', evt: null, nonce: o.nonce, data: o.args.activity }); }
      else F.errors.push('opcode ' + op); }, () => F.errors.push('not a frame'))); });
    F.srv.on('error', no); F.srv.listen(at, r); });
  F.down = () => new Promise(r => { for (const c of F.open) c.destroy(); F.srv.close(r); });
  return F;
}

async function alone() {
  const dir = WIN ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'dc-')); let nth = 0;
  const spots = () => { const k = ++nth; return [0, 1, 2].map(i => WIN ? `\\\\?\\pipe\\orbit-${process.pid}-${k}-${i}` : path.join(dir, `${k}-${i}`)); };
  const T = { gap: 400, again: 150, slow: 300, pid: 4242 }, say = (details, more) => ({ id: ID, details, start: 1700000000000, ...more });

  { const [a] = spots(), F = fake(a, { wait: 120 }); await F.up(); const D = discord({ ...T, where: [a] }); D.show(say('In the main menu')); await till(() => F.sets.length);
    ok('handshake first: version 1 and the number', same(F.first[0], [0, false]) && F.calls[0].v === 1 && F.calls[0].client_id === ID && Object.keys(F.calls[0]).length === 3, F.calls);
    ok('byte for byte', F.raw.subarray(0, 48).equals(Buffer.concat([Buffer.from('0000000028000000', 'hex'), Buffer.from('{"v":1,"client_id":"123456789012345678"}')])), F.raw.subarray(0, 48).toString('hex'));
    ok('nothing before READY', F.sets[0].t >= F.ready, [F.sets, F.ready]);
    ok('the activity: his process, the text, since when, nothing else', F.sets[0].pid === 4242 && same(F.shown, { details: 'In the main menu', timestamps: { start: 1700000000000 } }) && typeof F.sets[0].nonce === 'string', F.sets);
    for (let i = 0; i < 40; i++) { D.show(say('Planet ' + i)); await nap(25); } await nap(T.gap * 1.5);
    const gaps = F.sets.slice(1).map((s, i) => s.t - F.sets[i].t);
    ok(`40 changes in ${40 * 25} ms: ${F.sets.length - 1} are sent, never two within ${T.gap} ms`, F.sets.length >= 3 && F.sets.length <= 6 && Math.min(...gaps) >= T.gap - 25, gaps);
    ok('the newest wins', F.shown.details === 'Planet 39', F.shown);
    const n = F.sets.length; D.show(say('Planet 39')); await nap(T.gap * 1.5); ok('the same again is not sent', F.sets.length === n, F.sets.length - n);
    F.out(3, { are: 'you there' }); ok('PING gets its PONG', await till(() => F.pongs.length) && same(F.pongs[0], { are: 'you there' }), F.pongs);
    /* in crumbs, and two at once */const b = Buffer.concat([frame(3, { n: 1 }), frame(3, { n: 2 })]); for (const x of b) { F.sock.write(Buffer.from([x])); await nap(1); } F.sock.write(Buffer.concat([frame(3, { n: 3 }), frame(3, { n: 4 })])); ok('frames in pieces, and several at once', await till(() => F.pongs.length === 5), F.pongs);
    await F.down(); D.show(say('While Discord was closed')); await nap(T.again * 3); const G = fake(a); await G.up();
    ok('Discord closed and opened again: there again, with the newest', await till(() => G.shown) && G.shown.details === 'While Discord was closed', G.shown);
    D.show(null); ok('switched off: gone, and the pipe is closed', await till(() => G.shown === null && !G.open.size) && G.sets.at(-1).a === null, [G.shown, G.open.size, G.sets]);
    await nap(T.again * 4); ok('off stays off', G.calls.length === 1, G.calls);
    D.show(say('Zażółć 惑星 🪐 Bolón')); ok('switched on: there again, in any letters', await till(() => G.shown && G.shown.details === 'Zażółć 惑星 🪐 Bolón'), G.shown);
    D.end(); ok('the app quits: gone', await till(() => G.shown === null && !G.open.size) && G.sets.at(-1).a === null, G.shown);
    D.show(say('Too late')); await nap(T.again * 4); ok('nothing after that', G.calls.length === 2 && !G.errors.length && !F.errors.length, [G.calls, G.errors, F.errors]); await G.down(); }

  { const S = spots(), F = fake(S[1]), D = discord({ ...T, where: S }); D.show(say('Early')); await nap(T.again * 4); await F.up(); ok('Discord opened later, and on the second pipe', await till(() => F.shown), F); D.end(); await nap(50); await F.down(); }

  { const S = spots(), junk = net.createServer(c => { c.on('error', () => {}); c.write('HTTP/1.1 400 Bad Request\r\n\r\n<html>'); }), F = fake(S[2]), M = fake(S[1], { mute: true }); await new Promise(r => junk.listen(S[0], r)); await M.up(); await F.up(); const D = discord({ ...T, where: S }); D.show(say('Third time lucky'));
    ok('something else on the first pipe, silence on the second: the third', await till(() => F.shown) && M.calls.length === 1, F.shown); D.end(); await nap(50); junk.close(); await M.down(); await F.down(); }

  { const [a] = spots(), F = fake(a); await F.up(); const D = discord({ ...T, again: 60, where: [a] }); D.show({ ...say('x1'), id: '99999999999999999' }); await nap(1500); const g = F.calls.slice(1).map((c, i) => c.t - F.calls[i].t);
    ok('a number Discord doesn’t know: asked again, ever later', F.calls.length >= 3 && F.calls.length <= 6 && g.at(-1) > g[0] * 1.5 && !F.sets.length, g); D.show(say('Right')); ok('the right number: at once', await till(() => F.shown, 200), F.shown); D.end(); await nap(50); await F.down(); }

  { const [a] = spots(), F = fake(a, { refuse: x => x && x.details === 'Bad words' }); await F.up(); const D = discord({ ...T, gap: 100, where: [a] }); D.show(say('Bad words')); await till(() => F.errors.length); await nap(300); ok('refused by Discord: not repeated at once', F.sets.length === 1, F.sets.length); D.show(say('Good words')); ok('… and the next one gets through', await till(() => F.shown && F.shown.details === 'Good words'), F.shown); D.end(); await nap(50); await F.down(); }

  { /* what gets past clean() */
    const c = o => { const x = clean({ id: ID, ...o }); return x && x.activity; }, long = 'a'.repeat(127) + '😀b';
    ok('wrong numbers', ![undefined, 123456789012345678, '1234567890123456', '123456789012345678901', '12345678901234567a', ID + '\n', [ID], { toString: () => ID }].some(id => clean({ id })) && !clean(null) && !clean('x') && !clean([]) && clean({ id: ID }));
    ok('texts: 2 to 128 characters, no half emoji, no line breaks, only texts', same(c({ details: long, state: 'x' }), { details: 'a'.repeat(127) }) && c({ details: 'b'.repeat(500) }).details.length === 128 && c({ details: ' a\n\u0000\tb ' }).details === 'a b' && same(c({ details: 5, state: ['ab'], name: { a: 1 } }), {}) && same(c({ details: '' }), {}));
    ok('since when: never in the future, only a time', c({ start: Date.now() + 9e9 }).timestamps.start <= Date.now() && !c({ start: 'now' }).timestamps && !c({ start: 1.5 }).timestamps && !c({ start: 5 }).timestamps && !c({ start: NaN }).timestamps);
    ok('pictures: a name or an https link', same(c({ image: 'planet_1', imageText: 'Bolon' }).assets, { large_image: 'planet_1', large_text: 'Bolon' }) && same(c({ image: 'https://a.example/x.png' }).assets, { large_image: 'https://a.example/x.png' }) && !c({ image: 'http://a.example/x.png' }).assets && !c({ image: 'file:///c' }).assets && !c({ image: 'a b' }).assets && !c({ imageText: 'alone' }).assets);
    ok('nothing else passes', same(c({ details: 'Hi there', buttons: [{ label: 'x', url: 'https://a.example' }], secrets: { join: 'x' }, party: { id: 'x' }, type: 1, url: 'https://a.example', details_url: 'https://a.example', flags: 1, pid: 1, assets: { large_image: 'x' }, timestamps: { start: 1 } }), { details: 'Hi there' })); }

  { const r = spawnSync(process.execPath, ['-e', `const D=require(${JSON.stringify(path.join(__dirname, 'discord.js'))}).discord();D.show({id:'${ID}',details:'Nobody there'});`], { encoding: 'utf8', timeout: 9000, env: { ...process.env, ...(WIN ? {} : { XDG_RUNTIME_DIR: dir, TMPDIR: dir, TMP: dir, TEMP: dir }) } });
    ok('no Discord: not a word, and nothing that keeps the program open', r.status === 0 && !r.stdout && !r.stderr, [r.status, r.signal, r.stdout, r.stderr]); }
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
}

/* the real app, its page and its preload: the game as packed, with the test's number, laid out as if it had been downloaded */
async function inApp() {
  const data = process.env.ORBIT_TEST, { _electron } = require('playwright'), APP = process.env.APP, from = APP ? path.join(path.dirname(APP), 'resources', 'game') : path.join(__dirname, 'game'), root = path.join(data, 'game'), name = 'd15c0d000000';
  if (!data) throw new Error('ORBIT_TEST = a folder for the test');
  fs.rmSync(data, { recursive: true, force: true }); fs.cpSync(process.env.GAME || from, path.join(root, name), { recursive: true });
  const js = path.join(root, name, 'game.js'), t = fs.readFileSync(js, 'utf8'), u = t.replace(/const DISCORD_ID='\d*'/, `const DISCORD_ID='${ID}'`); if (u === t) throw new Error('no DISCORD_ID in game.js'); fs.writeFileSync(js, u);
  const list = JSON.parse(fs.readFileSync(path.join(from, 'files.json'), 'utf8')); list.date = Date.now() + 1e11; fs.writeFileSync(path.join(root, name, 'files.json'), JSON.stringify(list)); fs.writeFileSync(path.join(root, 'current'), name);
  const run = path.join(data, 'run'); fs.mkdirSync(run); const F = fake(WIN ? '\\\\?\\pipe\\discord-ipc-0' : path.join(run, 'discord-ipc-0')); await F.up();
  const t0 = Date.now(), app = await _electron.launch({ executablePath: APP || require('electron'), args: [...(APP ? [] : [__dirname]), '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], env: { ...process.env, ...(WIN ? {} : { XDG_RUNTIME_DIR: run }) }, timeout: 60000 });
  let out = ''; for (const s of [app.process().stdout, app.process().stderr]) s.on('data', d => { out += d; });
  let w; for (let i = 0; i < 120 && !w; i++) { w = app.windows().find(x => x.url().startsWith('orbit:')); await nap(500); } if (!w) throw new Error('no game window');
  const er = []; w.on('pageerror', e => er.push(String(e).slice(0, 200))); w.on('console', m => m.type() === 'error' && er.push(m.text().slice(0, 200)));
  await w.waitForFunction(() => window.ASSET && (ASSET.failed || document.querySelector('#tiPlay') && document.querySelector('#sDisc') && !document.querySelector('#boot')), null, { timeout: 200000, polling: 500 });
  ok('app: "In the main menu", since the app was started', await till(() => F.shown, 40000) && F.shown.details === 'In the main menu' && F.shown.timestamps.start >= t0 - 1000 && F.shown.timestamps.start < t0 + 60000, [F.shown, t0]);
  const pid = await app.evaluate(() => process.pid); ok('app: with its own process', F.sets[0].pid === pid, [F.sets[0].pid, pid]);
  const sees = await w.evaluate(() => [typeof require, typeof process, ...Object.entries(orbitApp).map(([k, v]) => k + ' ' + typeof v)].join()); ok('app: the page sees three small functions and a time, and nothing of the program', sees === 'undefined,undefined,discord function,since number,win function,onWin function', sees);
  const row = await w.evaluate(() => { const b = document.querySelector('#sDisc'), l = b.closest('label'); return [l.textContent.trim(), b.checked, l.parentNode.id, l.previousElementSibling.textContent.trim()]; }); ok('app: the switch, on by itself', row[0] === 'Show on Discord' && row[1] === true && row[2] === 'menuGame', row);
  const kept = () => w.evaluate(() => JSON.parse(orbitSaves.get(orbitSaves.keys().find(k => /-settings$/.test(k))) || '{}').discord);
  await w.evaluate(() => document.querySelector('#sDisc').click()); ok('app: switched off: gone, and it is remembered', await till(() => F.shown === null && !F.open.size, 5000) && await kept() === false, [F.shown, F.open.size]);
  await nap(4000); ok('app: … and stays gone', F.calls.length === 1 && F.shown === null, F.calls.length);
  await w.evaluate(() => document.querySelector('#sDisc').click()); ok('app: switched on: there again', await till(() => F.shown && F.shown.details === 'In the main menu', 25000) && await kept() === true, F.shown);
  await F.down(); await w.evaluate(() => document.querySelector('#tiCre').click()); await w.waitForFunction(() => document.querySelector('#title').hidden, null, { timeout: 200000, polling: 500 }); await nap(3000); await F.up(); F.sets.length = 0;
  ok('app: Discord closed, Creative started, Discord opened again: the planet', await till(() => F.shown && F.shown.details === 'On Creative Planet', 90000), F.shown);
  ok('app: only the page itself may speak', await w.evaluate(async () => { const f = document.createElement('iframe'); f.src = 'orbit://game/index.html'; f.hidden = true; const L = new Promise(r => { f.onload = r; setTimeout(r, 4000); }); document.body.appendChild(f); await L; let r = 'closed'; try { r = typeof f.contentWindow.orbitApp; } catch (e) {} f.remove(); return r; }) !== 'object');
  if (process.env.THEN) await require(path.resolve(process.env.THEN))({ app, w, F, ok, till, nap });
  if (process.env.PIC) await w.screenshot({ path: process.env.PIC, timeout: 60000 }).catch(() => {});
  const n = F.sets.length; await app.close(); ok('app: closed: gone', await till(() => F.shown === null && !F.open.size, 5000), F.shown); console.log('      ' + (F.sets.length > n ? 'said goodbye itself' : 'the pipe was closed'));
  const S = F.errors.concat(er); ok('app: no errors', !S.length, S.slice(0, 6)); ok('app: not a word about Discord in its log', !/discord|ipc-\d/i.test(out), out.slice(0, 600)); await F.down();
}

process.on('uncaughtException', e => { console.log('WRONG thrown', e.stack); process.exit(1); }).on('unhandledRejection', e => { console.log('WRONG thrown', e && e.stack || e); process.exit(1); });
(async () => { await (process.argv[2] === 'app' ? inApp() : alone()); console.log(bad ? `WRONG: ${bad}` : 'all ok'); process.exit(bad ? 1 : 0); })();
