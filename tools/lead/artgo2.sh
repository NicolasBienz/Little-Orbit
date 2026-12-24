cd /home/user/Little-Orbit; python3 -m http.server 8831 -d dist-artifact >/dev/null 2>&1 & PID=$!; sleep 1; timeout 280 python3 /tmp/tests/art2.py; kill $PID
