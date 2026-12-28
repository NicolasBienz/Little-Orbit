/* copies the built game (repo root, after build.py) into desktop/game, with files.json: the version the installer comes with */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { isGame, blobSha } = require('./update');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'game'), git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' });
fs.rmSync(out, { recursive: true, force: true });
const files = {}; for (const f of git('ls-files', '-z').split('\0')) if (isGame(f)) { const b = fs.readFileSync(path.join(root, f)), to = path.join(out, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, b); files[f] = blobSha(b); }
fs.writeFileSync(path.join(out, 'files.json'), JSON.stringify({ commit: git('rev-parse', 'HEAD').trim(), date: +git('log', '-1', '--format=%ct') * 1000, files }));
console.log(Object.keys(files).length + ' files');
