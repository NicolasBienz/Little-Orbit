/* the updater against the real GitHub: an "old" game gets the one on main, with one file kept, one changed and one broken; then nothing more to do; then no internet */
const fs = require('fs'), path = require('path'), { newest, blobSha } = require('./update'), T = process.argv[2] || '/tmp/orbup';
(async () => {
  fs.rmSync(T, { recursive: true, force: true }); const b = path.join(T, 'bundled'), root = path.join(T, 'game'); fs.mkdirSync(root, { recursive: true }); fs.cpSync(path.join(__dirname, 'game'), b, { recursive: true });
  const L = JSON.parse(fs.readFileSync(path.join(b, 'files.json'))); L.date = 1; L.commit = 'old'; L.files['fonts/OFL.txt'] = L.files['fonts/OFL.txt'] || 'x'; fs.writeFileSync(path.join(b, 'files.json'), JSON.stringify(L));
  let n = 0, last; const get = (u, o) => { n++; return fetch(u, o); }, say = (a, c) => { last = [a, c]; };
  const t = Date.now(), d = await newest({ get, root, bundled: b, say }); const M = JSON.parse(fs.readFileSync(path.join(d, 'files.json')));
  console.log('updated', d !== b, n + ' requests', last, ((Date.now() - t) / 1000).toFixed(0) + ' s', M.commit, 'every file right', Object.entries(M.files).every(([f, s]) => blobSha(fs.readFileSync(path.join(d, f))) === s));
  n = 0; console.log('again: same folder', await newest({ get, root, bundled: b }) === d, n + ' request');
  console.log('no internet: still plays', await newest({ get: async () => { throw new Error('offline'); }, root, bundled: b }) === d);
  fs.rmSync(path.join(d, 'game.js')); console.log('a file gone: the bundled one', await newest({ get: async () => { throw new Error('offline'); }, root, bundled: b }) === b);
  L.date = Date.now() + 1e9; fs.writeFileSync(path.join(b, 'files.json'), JSON.stringify(L)); console.log('newer than main: kept', await newest({ get, root, bundled: b }) === b);
})();
