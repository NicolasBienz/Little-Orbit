pkill -f "tests/serve[.]py"; pkill chrome-headless; for i in $(seq 20); do ps aux | grep -q "tests/serve[.]py" || break; sleep 1; done; sleep 2; : > /tmp/mk/serve.log; (setsid nohup python3 /tmp/tests/serve.py > /tmp/mk/serve.log 2>&1 &)
for i in $(seq 55); do grep -q ready /tmp/mk/serve.log && break; sleep 2; done; tail -1 /tmp/mk/serve.log
