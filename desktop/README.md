# The Windows app

Electron round the same game files as online. `main.js` the window and `orbit://game/`, `preload.js` saves as files (`window.orbitSaves`, one file a key, `.bak` = the one before) and `window.orbitApp` (what only the program can do), `window.js` windowed, borderless, fullscreen, `discord.js` what Discord shows, `update.js` newer games, `pack-game.js` puts the built game into `game/` for the installer.

- **An update of the game needs nothing here.** At every start the app looks at `main` on GitHub and fetches the files that changed (checked by git's sha). So "Copy to main" updates everybody's app. Without internet it plays what it has.
- A new installer is only needed when `desktop/` itself changes: `.github/workflows/windows-app.yml` builds it on a Windows machine at each push of `desktop/**` to `main` or the lead's branch, with the game as it stands on `main`, starts it once and puts `Little-Orbit-Setup.exe` in a draft release.
- Test here: `node pack-game.js`, then `ORBIT_TEST=/tmp/x MOVE=1 xvfb-run -a node test.js pic.png` (its own data folder; MOVE = Copy save and Load save) and `NODE_USE_ENV_PROXY=1 node test-update.js` (the updater against GitHub). `test-window.js` and `test-discord.js` say in their first lines how they run; the workflow runs them on a real Windows before it makes the draft release, and keeps pictures of that screen in each mode (`windows-app-screens`): look at them.
- Saves on the player's computer: `%APPDATA%\Little Orbit\saves`. Online account, other players and parties are claude.ai's: the app has none of them. A save moves over with Settings, Gameplay: Copy save online, Load save in the app (src/js/04d).
- Not signed: Windows warns at the first start (More info, Run anyway).
- The bundled game only has to be good enough for the first start: a newer one on `main` replaces it, an older one does not.
- The icon is made in Blender: `blender/appicon/icon.py` (the scene) and `tile.py` (the tile, `icon.png`, and `icon.ico` with simpler pictures for the small sizes). It sits in the installer, so a new icon needs a new installer.

## Windowed, Borderless, Fullscreen

Settings, Graphics, Window (`src/js/13zy-app-window.js`, only in the app). At once, nothing is loaded again. F11 and Alt + Enter: the window and back. `window.json` (`%APPDATA%\Little Orbit`) keeps the mode, the size, the place and whether it was maximized; it is read before the window is made. The first start: maximized.

- Borderless and Fullscreen are both `setFullScreen(true)`: Chromium has no exclusive fullscreen with a resolution of its own, on Windows that call *is* a borderless window over the whole screen. They differ when he goes to another program: Borderless stays, Fullscreen minimizes (not after the Windows key: Win + Shift + S takes a picture).
- Never `setMinimumSize` or `setResizable` while it is big: on Windows that puts the frame back on.
- Esc belongs to the game. It would only end a fullscreen that the page asks for: never use `requestFullscreen` in the game.
- On Windows `resize` comes out of the middle of `setFullScreen`, on Linux later. `test-window.js` has a pretend window that does it the Windows way.
- The page follows the window two frames later. Where a frame takes seconds (the real game under xvfb) a picture taken right after a switch has a strip at the bottom: no fault.

## Discord: "Playing Little Orbit"

By itself, for everybody who has Discord open on the same computer, with the planet he is on and since when. `discord.js` speaks to Discord's local pipe (docs.discord.com/developers/topics/rpc): no login, no key, no package.

- What is shown comes from the game: `src/js/13zy-app-discord.js` holds the number of the application (`DISCORD_ID`, '' = nothing at all) and the texts. Changing them is an ordinary update of the game. Settings, Gameplay, Show on Discord switches it off.
- Nothing personal: no name of a player, no name somebody typed for a planet, no link. Who is logged in to Discord is never looked at.
- No Discord, closed, opened later, a wrong number: nothing happens in the game, it looks again every 20 s (a wrong number: ever later). At most one change in 15 s (Discord takes 5 in 20 s).

Once, on Discord's site (there is no review; the picture is the application's own icon):

1. Open https://discord.com/developers/applications?new_application=true, log in, Name: `Little Orbit`, Create.
2. On the page that opens (General Information) click App Icon, choose `desktop/icon.png`, Save Changes.
3. Copy the Application ID into `DISCORD_ID`. Everybody may see that number. Never copy a Client Secret or a token anywhere.
