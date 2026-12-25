#!/bin/sh
# One-time setup in a fresh workspace (run from the repo root): the glb packers' deps,
# Playwright's Chromium, Blender as a Python module (NOBL=1: without Blender), then build, make the test copy and start the server on :8765.
set -e
mkdir -p /tmp/t
(cd tools && [ -d node_modules ] || npm i -s @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer)
python3 -c "import playwright" 2>/dev/null || pip install -q --break-system-packages playwright
python3 -c "import zopfli" 2>/dev/null || pip install -q --break-system-packages zopfli   # build.py --artifact zips smaller with it
[ -x /opt/pw-browsers/chromium ] || python3 -m playwright install chromium >/dev/null 2>&1 || true
[ -n "$NOBL" ] || [ -x /tmp/bl/bin/python ] || (python3 -m venv /tmp/bl && /tmp/bl/bin/pip install -q bpy)
python3 build.py >/dev/null && python3 tools/test_build.py && node --check /tmp/m.mjs
pgrep -f "http.server 8765" >/dev/null || (cd /tmp/t && setsid nohup python3 -m http.server 8765 >/dev/null 2>&1 &)
echo ready: /tmp/t on http://localhost:8765, Blender at /tmp/bl/bin/python
