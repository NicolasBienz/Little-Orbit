# Working on Little Orbit

- Never edit `index.html` directly; edit `src/` and run `python3 build.py`. Commit both.
- Find code with grep in `src/js/` and read only the section you need (files have long lines).
- `src/js/*.js` are concatenated into one `<script type="module">`; they share top-level scope.
- Models live in `models/*.glb`, listed in `models/ORDER`; the build embeds them as base64
  `<script id="model-NAME">` tags that the game reads.
- After building: `node --check` on the extracted module, test in headless Chromium if available,
  then republish the artifact (slug 6a952877-fb93-4380-b988-e4069b27e447) and push to `main`.
