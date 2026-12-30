/* How the game's window stands, and that it stands like that again the next time (window.json beside the folder of the saves: mode, big, max, x, y, width, height).
   windowed    a frame, any size from 960 x 540 on, where he put it, maximized or not. The very first time: maximized
   borderless  the whole screen it is on, the taskbar too. It stays there when he clicks on the other screen or Alt+Tabs
   fullscreen  the same, but it makes way (minimizes) when he goes to another program, as games in fullscreen do. Not for the Windows key: then he wants a picture of the screen (Win+Shift+S) or the start menu
   Both big ones are win.setFullScreen(true). Chromium has no fullscreen with a resolution of its own ("exclusive"): on Windows that call takes the frame off, lays the window over the whole screen and keeps it there when the
   screen's resolution or scaling changes (ui/views/win/fullscreen_handler.cc), so it IS the borderless window. Laid there by hand (setBounds) its frame would show on a second screen. Nothing is loaded again, the game goes on.
   Esc never ends it: that only ends a fullscreen the page itself asked for, and the game never asks.
   F11 and Alt+Enter: from the window to the big one he had last, and back. */
const fs = require('fs'), MODES = ['windowed', 'borderless', 'fullscreen'], WIDE = 960, HIGH = 540, FIRST = { width: 1280, height: 720 };

/* in the middle of the screen d, never bigger than it */
const middle = (b, d) => { const a = d.workArea, width = Math.min(b.width, a.width), height = Math.min(b.height, a.height); return { x: a.x + Math.round((a.width - width) / 2), y: a.y + Math.round((a.height - height) / 2), width, height }; };
/* can he take hold of the title bar of b on the screen d? */
const on = (b, d) => { const a = d.workArea; return b.y > a.y - 12 && b.y < a.y + a.height - 40 && Math.min(b.x + b.width, a.x + a.width) - Math.max(b.x, a.x) >= 120; };
/* what stands in the file, made to fit the screens that are there now (all; main = the first one). Nothing or nonsense in it = the very first time */
function read(text, all, main) {
  let o; try { o = JSON.parse(text); } catch (e) {} if (!o || typeof o !== 'object') o = {};
  const n = k => Number.isFinite(o[k]) && Math.abs(o[k]) < 1e5 ? Math.round(o[k]) : null, b = { x: n('x'), y: n('y'), width: n('width'), height: n('height') }, good = !Object.values(b).includes(null), d = good && all.find(d => on(b, d)) || null, a = (d || main).workArea;
  const size = good ? { width: Math.min(Math.max(b.width, WIDE), a.width), height: Math.min(Math.max(b.height, HIGH), a.height) } : FIRST;
  return { mode: MODES.includes(o.mode) ? o.mode : MODES[0], big: [o.mode, o.big].find(m => MODES.indexOf(m) > 0) || MODES[1], max: o.max !== false, bounds: d ? { ...b, ...size } : middle(size, main) };
}

/* small: a test that only looks at the page: a little window nobody sees, nothing is kept */
function standing(file, screen, small) {
  let text = ''; try { text = fs.readFileSync(file, 'utf8'); } catch (e) {} const st = read(text, screen.getAllDisplays(), screen.getPrimaryDisplay()); if (small) st.bounds = { width: 640, height: 360 };
  let win = null, tell = () => {}, busy = false, key = 0, t = null;
  const here = () => screen.getDisplayMatching(win.getBounds()), least = () => { const a = here().workArea; win.setMinimumSize(Math.min(WIDE, a.width), Math.min(HIGH, a.height)); };   /* NEVER while it's big: that call puts the frame back on (HWNDMessageHandler::SizeConstraintsChanged) */
  /* where the window is when it isn't big. Moved to another screen while big or maximized: there, next time. Not while it changes: on Windows a "resize" comes from the middle of the call */
  const keep = () => { if (busy || win.isMinimized()) return; if (st.mode === 'windowed') { st.max = win.isMaximized(); st.bounds = win.getNormalBounds(); if (!st.max) return; } const d = here(); if (!on(st.bounds, d)) st.bounds = middle(st.bounds, d); };
  const save = () => { try { fs.writeFileSync(file + '.tmp', JSON.stringify({ mode: st.mode, big: st.big, max: st.max, ...st.bounds })); fs.renameSync(file + '.tmp', file); } catch (e) {} };
  const grow = () => { least(); win.setFullScreen(true); };
  /* as it was before, and on the screen where he had it big */
  const shrink = () => { win.setFullScreen(false); least(); if (st.max && win.isMaximized() && on(st.bounds, here())) return; if (win.isMaximized()) win.unmaximize(); win.setBounds(st.bounds); if (st.max) win.maximize(); };
  const set = m => {
    if (!win || win.isDestroyed() || !MODES.includes(m) || m === st.mode) return; keep(); busy = true;
    try { if (m === 'windowed') shrink(); else { if (st.mode === 'windowed') grow(); st.big = m; } st.mode = m; } finally { busy = false; }
    if (!small) save(); tell(m);
  };
  return {
    bounds: st.bounds, set, mode: () => st.mode, near: b => middle(b, screen.getDisplayMatching({ x: 0, y: 0, ...st.bounds })),
    take(w, f) {
      win = w; tell = f; if (small) return; win.setBounds(st.bounds);   /* once more: on a second screen with another scaling the first size is wrong */ least(); if (st.mode !== 'windowed') grow();
      win.webContents.on('before-input-event', (e, i) => { if (i.meta || i.key === 'Meta') key = Date.now(); if (i.type !== 'keyDown' || i.key !== 'F11' && !(i.key === 'Enter' && i.alt && !i.control)) return;
        e.preventDefault(); if (!i.isAutoRepeat) set(st.mode === 'windowed' ? st.big : 'windowed'); });
      win.on('blur', () => { clearTimeout(t); t = setTimeout(() => { if (st.mode === 'fullscreen' && Date.now() - key > 1500 && !win.isDestroyed() && !win.isFocused() && win.isEnabled()/* no window of its own that asks something */ && !win.webContents.isDevToolsOpened()) win.minimize(); }, 200); });
      win.on('close', () => { keep(); save(); });
    },
    /* as it stood, before anybody sees it */
    show() { if (small) return; if (st.mode === 'windowed' && st.max) win.maximize(); win.show(); for (const e of ['resize', 'move', 'maximize', 'unmaximize']) win.on(e, keep); }
  };
}
module.exports = { standing, read };
