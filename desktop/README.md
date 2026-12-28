# The Windows app

Electron round the same game files as online. `main.js` the window and `orbit://game/`, `preload.js` saves as files (`window.orbitSaves`, one file a key, `.bak` = the one before), `update.js` newer games, `pack-game.js` puts the built game into `game/` for the installer.

- **An update of the game needs nothing here.** At every start the app looks at `main` on GitHub and fetches the files that changed (checked by git's sha). So "Copy to main" updates everybody's app. Without internet it plays what it has.
- A new installer is only needed when `desktop/` itself changes: `.github/workflows/windows-app.yml` builds it on a Windows machine at each push of `desktop/**` to a `claude/**` branch, starts it once and puts `Little-Orbit-Setup.exe` in a draft release.
- Test here: `node pack-game.js`, then `ORBIT_TEST=/tmp/x MOVE=1 xvfb-run -a node test.js pic.png` (its own data folder; MOVE = Copy save and Load save) and `NODE_USE_ENV_PROXY=1 node test-update.js` (the updater against GitHub).
- Saves on the player's computer: `%APPDATA%\Little Orbit\saves`. Online account, other players and parties are claude.ai's: the app has none of them. A save moves over with Settings, Gameplay: Copy save online, Load save in the app (src/js/04d).
- Not signed: Windows warns at the first start (More info, Run anyway).
- The bundled game only has to be good enough for the first start: a newer one on `main` replaces it, an older one does not.
- The icon is made in Blender: `blender/appicon/icon.py` (the scene) and `tile.py` (the tile, `icon.png`, and `icon.ico` with simpler pictures for the small sizes). It sits in the installer, so a new icon needs a new installer.
