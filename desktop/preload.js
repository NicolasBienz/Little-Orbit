/* window.orbitSaves (see STORE in src/js/00): every save is a file of its own. Only for the game's page. A file is written beside the old one and then takes its
   place, and the version before stays as .bak: pulling the plug never costs a save. */
const { contextBridge } = require('electron'), fs = require('fs'), path = require('path');
const dir = (process.argv.find(a => a.startsWith('--saves=')) || '').slice(8);
if (location.protocol === 'orbit:' && dir) {
  fs.mkdirSync(dir, { recursive: true });
  const name = k => k.replace(/[^a-z0-9._-]/g, c => '%' + c.codePointAt(0).toString(16).padStart(4, '0')) + '.json', key = n => n.slice(0, -5).replace(/%([0-9a-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  const M = new Map();
  for (const n of fs.readdirSync(dir)) if (n.endsWith('.json')) { let t = null; for (const f of [n, n + '.bak']) try { const s = fs.readFileSync(path.join(dir, f), 'utf8'); if (s) { t = s; break; } } catch (e) {} if (t != null) M.set(key(n), t); }
  contextBridge.exposeInMainWorld('orbitSaves', {
    get: k => M.has(k) ? M.get(k) : null,
    set: (k, t) => { t = String(t); if (M.get(k) === t) return; const f = path.join(dir, name(k)), h = fs.openSync(f + '.new', 'w'); try { fs.writeFileSync(h, t); fs.fsyncSync(h); } finally { fs.closeSync(h); } try { fs.copyFileSync(f, f + '.bak'); } catch (e) {} fs.renameSync(f + '.new', f); M.set(k, t); },
    del: k => { M.delete(k); const f = path.join(dir, name(k)); for (const x of [f, f + '.bak']) try { fs.unlinkSync(x); } catch (e) {} },
    keys: () => [...M.keys()]
  });
}
