"""Two homes and an internet inside this computer (network namespaces, as root), for homes.js:   python3 homes.py up|down   ·   python3 homes.py run   ·   python3 homes.py in PLACE command ...
   a and a2 = two computers in home A (behind router ra), b = one in home B (router rb), net = the internet with the meeting points at 203.0.113.1. The routers do what a router at home does: one address outside, nothing comes in that wasn't asked for.
   run = the cables between them, in Python: delay, speed, a queue that fills up, loss. Hears lines of JSON on stdin: {"a": {"ms": 15, "up": 10, "down": 50, "queue": 256, "loss": 0.01, "cut": 0}, "b": ...}   ms one way, up and down in Mbit/s, queue in KB, cut 1 = the cable is out
   IP = path of the program ip (iproute2) if it isn't installed, IPLIB = its libraries."""
import os, sys, json, time, socket, struct, fcntl, select, heapq, random, subprocess, ctypes
IP, LIB = os.environ.get('IP', 'ip'), os.environ.get('IPLIB', '')
def ip(s, ok=True): return subprocess.run([IP, *s.split()], check=ok, capture_output=not ok, env={**os.environ, **({'LD_LIBRARY_PATH': LIB} if LIB else {})})
def enter(n):
    f = os.open('/run/netns/ln-' + n, os.O_RDONLY); assert ctypes.CDLL(None, use_errno=True).setns(f, 0x40000000) == 0, os.strerror(ctypes.get_errno()); os.close(f)
def inside(n, *c): return subprocess.run([sys.executable, __file__, 'in', n, *c], check=True)
def plain(dev):
    """no unfinished checksums and no giant packets: they go through our own cable"""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    for cmd in (0x15, 0x17, 0x19, 0x1f, 0x24, 0x2c):
        b = ctypes.create_string_buffer(struct.pack('II', cmd, 0)); r = struct.pack('16sP', dev.encode(), ctypes.addressof(b))
        try: fcntl.ioctl(s, 0x8946, r)
        except OSError: pass
def down():
    for n in ('a', 'a2', 'b', 'ra', 'rb', 'net'): ip('netns del ln-' + n, False)
def up():
    down()
    for n in ('a', 'a2', 'b', 'ra', 'rb', 'net'): ip('netns add ln-' + n); ip(f'-n ln-{n} link set lo up')
    ip('-n ln-net link add sv0 type veth peer name ps'); ip('-n ln-net addr add 203.0.113.1/24 dev sv0'); ip('-n ln-net link set sv0 up'); ip('-n ln-net link set ps up')
    for h, k, homes in (('a', 1, ('a', 'a2')), ('b', 2, ('b',))):
        r = 'ln-r' + h; ip(f'-n ln-net link add p{h} type veth peer name up0 netns {r}'); ip(f'-n ln-net link set p{h} up'); ip(f'-n {r} link set up0 up'); ip(f'-n {r} addr add 203.0.113.1{k}/24 dev up0'); ip(f'-n {r} route add default via 203.0.113.1')
        ip(f'-n {r} link add br0 type bridge'); ip(f'-n {r} addr add 10.0.{k}.1/24 dev br0'); ip(f'-n {r} link set br0 up')
        for j, c in enumerate(homes): ip(f'-n {r} link add in{j} type veth peer name eth0 netns ln-{c}'); ip(f'-n {r} link set in{j} master br0'); ip(f'-n {r} link set in{j} up'); ip(f'-n ln-{c} addr add 10.0.{k}.{j + 2}/24 dev eth0'); ip(f'-n ln-{c} link set eth0 up'); ip(f'-n ln-{c} route add default via 10.0.{k}.1')
    for n, L in (('net', ('sv0', 'ps', 'pa', 'pb')), ('ra', ('up0', 'in0', 'in1')), ('rb', ('up0', 'in0')), ('a', ('eth0',)), ('a2', ('eth0',)), ('b', ('eth0',))): inside(n, sys.executable, __file__, 'plain', *L)
    for h in 'ab': nat(h, '')
def nat(h, how):
    """how: '' an ordinary router (one door outside per program) or --random-fully (another door for everybody he talks to: 'symmetric')"""
    t = 'iptables-nft'; sh = f"echo 1 > /proc/sys/net/ipv4/ip_forward; {t} -t nat -F; {t} -F; {t} -t nat -A POSTROUTING -o up0 -j MASQUERADE {how}; {t} -A FORWARD -i up0 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT; {t} -A FORWARD -i up0 -j DROP; {t} -A INPUT -i up0 -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT; {t} -A INPUT -i up0 -j DROP"
    inside('r' + h, 'sh', '-ec', sh)
def run():
    enter('net'); S = {}; C = {h: dict(ms=0, up=0, down=0, queue=256, loss=0, cut=0) for h in 'ab'}; mac = {}; Q = []; n = 0; busy = {}
    for p in ('pa', 'pb', 'ps'): s = socket.socket(socket.AF_PACKET, socket.SOCK_RAW, socket.htons(3)); s.bind((p, 0)); s.setblocking(False); s.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 1 << 22); S[s.fileno()] = (p[1], s)
    out = {p: s for p, s in S.values()}; IGN = 4; print('ready', flush=True); poll = select.poll(); [poll.register(f, select.POLLIN) for f in S]; poll.register(0, select.POLLIN); rest = b''; st = dict(sent=0, full=0, lost=0)
    def way(h, d, t, size):
        """when it is through this home's cable, or None"""
        c = C[h]
        if c['cut'] or c['loss'] and random.random() < c['loss']: st['lost'] += 1; return None
        r = c[d]
        if r:
            k = (h, d); w = max(busy.get(k, 0), t)
            if (w - t) * r * 125000 > c['queue'] * 1024: st['full'] += 1; return None
            busy[k] = t = w + size / (r * 125000)
        return t + c['ms'] / 1000
    while True:
        t = time.monotonic(); w = max(0, Q[0][0] - t) * 1000 if Q else 1000
        for f, _ in poll.poll(0 if w < .3 else w):
            if f == 0:
                d = os.read(0, 65536)
                if not d: return
                rest += d; *L, rest = rest.split(b'\n')
                for l in L:
                    if not l.strip(): print(json.dumps(st), flush=True); continue
                    for h, c in json.loads(l).items(): C[h].update(c)
                continue
            p, s = S[f]
            for _ in range(64):
                try: d, a = s.recvfrom(65536)
                except BlockingIOError: break
                if a[2] == IGN: continue
                mac[d[6:12]] = p; q = mac.get(d[:6]); t = time.monotonic()
                for o in ([q] if q else [x for x in 'abs' if x != p]):
                    if o == p: continue
                    e = t
                    if p in C: e = way(p, 'up', e, len(d))
                    if e is not None and o in C: e = way(o, 'down', e, len(d))
                    if e is not None: n += 1; heapq.heappush(Q, (e, n, o, d))
        t = time.monotonic()
        while Q and Q[0][0] <= t:
            _, _, o, d = heapq.heappop(Q); st['sent'] += 1
            try: out[o].send(d)
            except OSError: pass
if __name__ == '__main__':
    c, a = sys.argv[1], sys.argv[2:]
    if c == 'in': enter(a[0]); os.execvp(a[1], a[1:])
    elif c == 'plain': [plain(d) for d in a]
    elif c == 'nat': nat(a[0], a[1] if len(a) > 1 else '')
    else: {'up': up, 'down': down, 'run': run}[c]()
