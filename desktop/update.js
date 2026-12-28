/* The game's files and how they get newer. The app itself (Electron) hardly ever changes; the game does. So the app looks at the branch `main` on GitHub when it
   starts, and fetches only the files that are different from what it has: a copy to main IS the update, nothing else has to be built.
   A version is a folder with files.json {commit, date, files:{path: git blob sha}}. Files are checked against git's own sha before they count, and the new
   version is only switched to when every one is there: a broken download never breaks the game. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const REPO = 'NicolasBienz/Little-Orbit', BRANCH = 'main';
/* what of the repository is the game */
const isGame = p => /^(index\.html|game\.js)$/.test(p) || /^(models|images|sounds|fonts|vendor)\/[\w./ +()-]+$/.test(p) && !p.includes('..');
const blobSha = b => crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const readList = dir => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'files.json'), 'utf8')); } catch (e) { return null; } };

/* get(url) → Response (Electron's net.fetch; a stand-in in the test). root: where downloaded versions go; bundled: the one the app came with.
   say(done, all) while it loads. → the folder to play from */
async function newest({ get, root, bundled, say = () => {}, wait = 6000 }) {
  let cur = bundled, L = readList(bundled);
  try { const d = path.join(root, fs.readFileSync(path.join(root, 'current'), 'utf8').trim()), l = readList(d);
    /* an app installed again can hold a newer game than the last download */
    if (l && (!L || l.date > L.date) && Object.keys(l.files).every(f => fs.existsSync(path.join(d, f)))) { cur = d; L = l; } } catch (e) {}
  try {
    const api = async u => { const r = await get(`https://api.github.com/repos/${REPO}/${u}`, { signal: AbortSignal.timeout(wait), headers: { 'User-Agent': 'desktop-game' } }); if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); };
    const c = await api('commits/' + BRANCH), date = Date.parse(c.commit.committer.date);
    if (L && (c.sha === L.commit || date <= L.date)) return cur;
    const t = await api(`git/trees/${c.sha}?recursive=1`);
    if (t.truncated) throw new Error('list cut off');
    const files = {}, size = {}; for (const f of t.tree) if (f.type === 'blob' && isGame(f.path)) { files[f.path] = f.sha; size[f.path] = f.size; }
    if (!files['index.html'] || !files['game.js']) throw new Error('no game there');
    const name = c.sha.slice(0, 12), dir = path.join(root, name), list = Object.keys(files);
    fs.mkdirSync(dir, { recursive: true });
    const has = f => { try { return blobSha(fs.readFileSync(path.join(dir, f))) === files[f]; } catch (e) { return false; } };
    const need = [];
    for (const f of list) { const to = path.join(dir, f); fs.mkdirSync(path.dirname(to), { recursive: true });
      if (L && L.files[f] === files[f]) { try { fs.copyFileSync(path.join(cur, f), to); } catch (e) {} }
      if (!has(f)) need.push(f); }
    const all = need.reduce((a, f) => a + size[f], 0); let done = 0; say(0, all);
    const one = async f => { for (let n = 0; ; n++) try {
        const r = await get(`https://raw.githubusercontent.com/${REPO}/${c.sha}/${f.split('/').map(encodeURIComponent).join('/')}`, { signal: AbortSignal.timeout(180000) });
        if (!r.ok) throw new Error(f + ' ' + r.status); const b = Buffer.from(await r.arrayBuffer()); if (blobSha(b) !== files[f]) throw new Error(f + ' came broken');
        fs.writeFileSync(path.join(dir, f), b); done += size[f]; say(done, all); return; } catch (e) { if (n >= 2) throw e; } };
    const Q = need.slice(); await Promise.all(Array.from({ length: 6 }, async () => { while (Q.length) await one(Q.shift()); }));
    fs.writeFileSync(path.join(dir, 'files.json'), JSON.stringify({ commit: c.sha, date, files }));
    fs.writeFileSync(path.join(root, 'current.new'), name); fs.renameSync(path.join(root, 'current.new'), path.join(root, 'current'));
    for (const d of fs.readdirSync(root)) if (/^[0-9a-f]{12}$/.test(d) && d !== name) fs.rmSync(path.join(root, d), { recursive: true, force: true });
    return dir;
  } catch (e) { console.warn('no update:', e.message); return cur; }   /* no internet: the game he has */
}
module.exports = { newest, isGame, blobSha };
