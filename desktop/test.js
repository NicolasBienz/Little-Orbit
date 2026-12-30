/* opens the real app with a folder of its own and looks at it: ORBIT_TEST=/tmp/x xvfb-run -a node test.js [picture.png]. Prints what works; the second start must find the first one's save */
const { _electron } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  if (process.env.MOVE) fs.rmSync(path.join(process.env.ORBIT_TEST, 'saves', 'neon-orbit-extra.json'), { force: true });   /* left by a run that was cut off */
  const pic = process.argv[2], app = await _electron.launch({ executablePath: process.env.APP || require('electron'), args: [...(process.env.APP ? [] : [__dirname]), '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], env: { ...process.env }, timeout: 60000 });
  app.process().stderr.on('data', d => { const s = String(d); if (/no update|Error/.test(s) && !/dbus|gpu|vaapi/i.test(s)) console.log('  ' + s.trim().slice(0, 200)); });
  let w; for (let i = 0; i < 100 && !w; i++) { w = app.windows().find(x => x.url().startsWith('orbit:')); await new Promise(r => setTimeout(r, 500)); }
  if (!w) { console.log('WRONG no game window', app.windows().map(x => x.url())); return app.close(); }
  const er = []; w.on('pageerror', e => er.push(String(e).slice(0, 200))); w.on('console', m => m.type() === 'error' && er.push(m.text().slice(0, 200)));
  const t = Date.now(); await w.waitForFunction(() => window.ASSET && (ASSET.failed || document.querySelector('#tiPlay') && !window.modelsPending && ASSET.gone !== 0 && window.THREEOK !== 0 && document.body.classList.length > 0), null, { timeout: 200000 }).catch(e => console.log('WRONG not ready'));
  await w.waitForTimeout(+(process.env.STAY || 15) * 1000);
  console.log('ready', ((Date.now() - t) / 1000).toFixed(0) + ' s', await w.evaluate(() => ({ failed: String(ASSET.failed || ''), saves: orbitSaves.keys(), node: typeof require + typeof process, twice: orbitSaves.get('neon-orbit-test'), put: (orbitSaves.set('neon-orbit-test', 'Hé ' + 1), orbitSaves.get('neon-orbit-test')) })));
  const row = await w.evaluate(() => { const s = document.querySelector('#menuGfx #sWin'); return s ? s.value + ': ' + [...s.options].map(o => o.text).join() : 'none'; }); console.log((row === 'windowed: Windowed,Borderless,Fullscreen' ? 'ok ' : 'WRONG ') + 'Settings, Graphics, Window ' + row);   /* the window itself: test-window.js */
  if (process.env.MOVE) {   /* Copy save, something changes, Load save: the copied game is back and the other one is kept */
    const till = f => w.waitForFunction(f, null, { timeout: 60000, polling: 500 }).catch(() => console.log('WRONG waited in vain for', String(f)));
    await w.evaluate(() => { orbitSaves.set('neon-orbit-test', 'mine'); document.querySelector('#smvC').click(); }); await till(() => document.querySelector('#smvN').textContent);
    console.log('copied', await w.evaluate(() => document.querySelector('#smvN').textContent), (await app.evaluate(({ clipboard }) => clipboard.readText().length)));
    await w.evaluate(() => { orbitSaves.set('neon-orbit-test', 'changed'); orbitSaves.set('neon-orbit-extra', '1'); document.querySelector('#smvL').click(); }); await till(() => /Click again/.test(document.querySelector('#smvL').textContent));
    await w.evaluate(() => document.querySelector('#smvL').click()); await till(() => window.orbitSaves && orbitSaves.get('neon-orbit-moved-away'));  await w.waitForTimeout(8000);
    const L = await w.evaluate(() => [orbitSaves.get('neon-orbit-test'), orbitSaves.get('neon-orbit-extra'), JSON.parse(orbitSaves.get('neon-orbit-moved-away'))['neon-orbit-test']]); console.log(JSON.stringify(L) === '["mine",null,"changed"]' ? 'ok loaded, the other game kept' : 'WRONG ' + JSON.stringify(L));
  }
  if (pic) await w.screenshot({ path: pic, timeout: 60000 }).catch(e => console.log('no picture'));
  console.log('errors', er.slice(0, 6)); await app.close();
})().catch(e => { console.log('WRONG', e.message.slice(0, 600)); process.exit(1); });
