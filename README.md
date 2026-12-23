# Little Orbit

A cozy Sims-like building game on a tiny spherical planet, playable in the browser.

- Build lots, walls, doors, windows, stairs, connectors and sky bridges
- Walk around in first person: wall run, double jump, hotbar and inventory
- Farm birdseed to fuel your rocket and visit Pip's planet and the noir city of Inkwell

## Play

The game is a page with its files beside it, so it has to come from a web server (double-clicking `index.html` won't work):
run `python3 -m http.server` in this folder and open http://localhost:8000, or enable GitHub Pages (Settings → Pages → deploy from `main`).
It needs nothing from the internet. Saves are stored in your browser's local storage.

## Project layout

`index.html` and `game.js` are **generated**: don't edit them by hand. Edit the files below, then run `python3 build.py`
(the test build: endless credits, everything unlocked). `python3 build.py --release` makes the version for players in `dist/`.

| Path | What's in it |
| --- | --- |
| `src/page.html` | Page markup (menus, HUD, panels) |
| `src/css/style.css` | All styles |
| `src/loader.js` | Fetches the models, pictures and sounds |
| `vendor/three` | three.js r160 (MIT) |
| `src/js/00-core-renderer-sky.js` | Imports, renderer, sun and moon |
| `src/js/01-textures.js` | Procedural textures, Ink & Paper style |
| `src/js/02-models.js` | Furniture, walls, items, trees, stone |
| `src/js/03-planet-lots-water.js` | Planet surface shader, lots, lakes and rivers |
| `src/js/04-world-state-saves.js` | World state, starting world, save slots, themes |
| `src/js/05-camera-tools-editing.js` | Camera, build tools, wall editing, object menu |
| `src/js/06-input-hud.js` | Mouse/keyboard input, levels, HUD |
| `src/js/07-rocket-hoe.js` | Rocket, cockpit computer, roadrunner engine, hoe |
| `src/js/08-blueprints-alien-pins-fish.js` | Blueprints, alien helper, map pins, winged fish, first landfall |
| `src/js/09-character-settings.js` | Rubber-hose character and animation, settings, Esc menu |
| `src/js/10-bridges-connectors-storage.js` | Sky bridges, connectors, rocket storage, copy/paste |
| `src/js/11-walking.js` | First-person movement and collision |
| `src/js/12-inventory-hotbar-intro.js` | Inventory, crafting, hotbar, crash intro |
| `src/js/12b-log-builds.js` | Log builds: walls, floors, stairs, bridges, connectors, sky bridges and lot foundations made from the Blender logs |
| `src/js/13-loop.js` | Main loop |
| `src/js/14-other-worlds.js` | Pip's planet, Inkwell, friends, telescope, flights |
| `models/*.glb` | 3D models (made in Blender) |
| `blender/make_logs.py` | Generates `logs.blend` / `logs.glb` (bark logs and split half-logs, with their textures): run with Blender's Python |

The JS files are joined in order into one module, so they share one scope: a function or variable
from one file can be used in any other.

Built with [three.js](https://threejs.org/).
