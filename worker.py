# worker.py N : runs the tests sent to this computer (branch far-in-N), three at a time, and sends each answer and its pictures back (branch far-out-N)
import os, sys, json, subprocess, time, tarfile, shutil, re
N = sys.argv[1]; REPO = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip(); S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; LIB = '/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs'; W = '/tmp/far'; SLOTS = 3
os.makedirs(W, exist_ok=True); os.makedirs(S, exist_ok=True); os.makedirs(LIB, exist_ok=True); say = lambda *a: print(time.strftime('%H:%M:%S'), *a, flush=True)
def git(*a, ok=False, e=None):
    r = subprocess.run(['git', '-C', REPO, *a], capture_output=True, env=dict(os.environ, **(e or {})))
    if r.returncode and not ok: raise RuntimeError(' '.join(a[:3]) + ': ' + r.stderr.decode()[-300:])
    return r.stdout.decode().strip() if not ok else r.returncode
for name, pk in (('three-0.170.0', 'three@0.170.0'), ('cannon-es-0.20.0', 'cannon-es@0.20.0'), ('meshoptimizer', 'meshoptimizer@0.22.0'), ('iwer', 'iwer@2.8.0')):
    if not os.path.isdir(f'{LIB}/{name}/package'): os.makedirs(f'{LIB}/{name}', exist_ok=True); z = subprocess.check_output(['npm', 'pack', '--silent', pk], cwd=LIB, text=True).strip().split('\n')[-1]; subprocess.check_call(['tar', 'xzf', f'{LIB}/{z}', '-C', f'{LIB}/{name}'])
GR = subprocess.check_output(['npm', 'root', '-g'], text=True).strip(); done = set(); run = {}; tip = None; lastlook = laststart = 0; O = W + '/out'; os.makedirs(O + '/out', exist_ok=True); outtip = None; pend = []
def mem(): return int([l for l in open('/proc/meminfo') if l.startswith('MemAvailable')][0].split()[1]) // 1024
def oom(): return int(([l.split()[1] for l in open('/proc/vmstat') if l.startswith('oom_kill ')] or ['0'])[0])
solo = set(); HEAVY = re.compile('t_jc_play|t_jc_mem')      # (these have the computer to themselves; so does anything that failed while it was out of memory, the second time)
def send():
    global outtip; ix = {'GIT_INDEX_FILE': W + '/ix.out'}; dirs = sorted(os.listdir(O + '/out'), key=lambda d: os.path.getmtime(f'{O}/out/{d}'))
    busy = {q['id'] for q in run.values()}
    for d in [x for x in dirs if x not in busy][:-14]: shutil.rmtree(f'{O}/out/{d}')      # (never the folder of a test that's still going)
    git('--work-tree=' + O, 'add', '-A', '-f', '.', e=ix) if False else subprocess.check_call(['git', '--git-dir=' + git('rev-parse', '--absolute-git-dir'), '--work-tree=' + O, 'add', '-A', '-f', '.'], cwd=O, env=dict(os.environ, **ix)); t = git('write-tree', e=ix); id_ = {k: v for k, v in (('GIT_AUTHOR_NAME', 'Claude'), ('GIT_AUTHOR_EMAIL', 'noreply@anthropic.com'), ('GIT_COMMITTER_NAME', 'Claude'), ('GIT_COMMITTER_EMAIL', 'noreply@anthropic.com'))}
    c = git('commit-tree', t, *(['-p', outtip] if outtip else []), '-m', 'test results', e=id_)
    for k in range(6):
        if git('push', '-q', 'origin', f'{c}:refs/heads/far-out-{N}', ok=True) == 0: outtip = c; return
        time.sleep(3 * (k + 1))
    say('could not send')
if git('fetch', '-q', '--depth', '1', 'origin', f'far-out-{N}', ok=True) == 0: outtip = git('rev-parse', 'FETCH_HEAD'); done = set(x.split('/')[1] for x in git('ls-tree', '-r', '--name-only', outtip, 'out/').split('\n') if x.endswith('/code'))      # (only the finished ones)
# (a runner that was cut off half-way leaves its own lock behind, and every test after it was refused. There's only ever one runner: at its start any lock on its own lists is an old one)
for _ in range(20):      # (whatever git the last one had going finishes first)
    if subprocess.run(['pgrep', '-x', 'git'], capture_output=True).returncode: break
    time.sleep(1)
for f in [f'{W}/{x}' for x in os.listdir(W) if re.fullmatch(r'ix\.[a-z0-9]+\.lock', x)] + [git('rev-parse', '--absolute-git-dir') + '/shallow.lock']:
    try:
        if time.time() - os.path.getmtime(f) > 1: os.remove(f); say('an old lock cleared', os.path.basename(f))
    except OSError: pass
# (nothing used to be cleared up, and after two and a half days a computer's disk was full. When it's down to its last 5 GB: no new test starts, the ones going finish, then what's left over from old ones goes: browsers' own folders, pictures more than an hour old, and results that have long been sent)
LOW = 5e9; lasttidy = 0
def space(): return shutil.disk_usage(W).free
def tidy():
    global lasttidy; lasttidy = time.time(); was = space(); hour = time.time() - 3600
    for x in os.listdir('/tmp'):
        if re.match(r'(playwright_chromiumdev_profile-|playwright-artifacts-|\.org\.chromium\.)', x): shutil.rmtree('/tmp/' + x, ignore_errors=True)
    kit = set(git('ls-files', e={'GIT_INDEX_FILE': W + '/ix.kit'}).split('\n')) if os.path.exists(W + '/ix.kit') else None
    for a, ds, fs in os.walk(S) if kit else []:
        for f in fs:
            p = f'{a}/{f}'
            try:
                if f.endswith(('.jpg', '.png')) and os.path.relpath(p, S) not in kit and os.path.getmtime(p) < hour: os.remove(p)
            except OSError: pass
    for k in range(SLOTS):      # (nothing's running when this is asked: the runner's own copies of the game are made fresh for every test)
        if k not in run:
            shutil.rmtree(f'{W}/root{k}', ignore_errors=True)
            for x in (f'{W}/ix.{k}', f'{W}/ix.{k}.lock'):
                if os.path.exists(x): os.remove(x)
    if tip: git('update-ref', 'refs/far/in', tip)
    if outtip: git('update-ref', 'refs/far/out', outtip); git('fetch', '-q', '--depth', '1', 'origin', f'far-out-{N}', ok=True)
    git('reflog', 'expire', '--expire=now', f'refs/remotes/origin/far-out-{N}', ok=True); git('prune', '--expire=10.minutes.ago', ok=True)
    if space() < LOW: git('gc', '-q', '--prune=10.minutes.ago', ok=True)
    say('tidied up:', round(was / 1e9, 1), 'GB free before,', round(space() / 1e9, 1), 'now')
say('ready', 'cores', os.cpu_count(), 'memory', mem())
while True:
    try:
        if time.time() - lastlook > 6 and not pend:
            lastlook = time.time(); r = subprocess.run(['git', '-C', REPO, 'ls-remote', 'origin', f'refs/heads/far-in-{N}'], capture_output=True, text=True).stdout.split('\t')[0]
            if r and r != tip:
                git('fetch', '-q', '--depth', '1', 'origin', f'far-in-{N}'); tip = git('rev-parse', 'FETCH_HEAD'); r = tip; git('read-tree', f'{tip}:kit', e={'GIT_INDEX_FILE': W + '/ix.kit'}); subprocess.check_call(['git', '--git-dir=' + git('rev-parse', '--absolute-git-dir'), '--work-tree=' + S, 'checkout-index', '-a', '-f', '-q'], cwd=S, env=dict(os.environ, GIT_INDEX_FILE=W + '/ix.kit'))
        jobs = [j for j in (git('ls-tree', '--name-only', tip, 'jobs/').split('\n') if tip else []) if j]; jobs = sorted(j.split('/')[-1] for j in jobs); jobs = [j for j in jobs if j not in done and j not in [q['id'] for q in run.values()]]
        free = [k for k in range(SLOTS) if k not in run]
        if space() < LOW and time.time() - lasttidy > 1800:
            if run: jobs = []
            else: tidy()
        go = None
        if jobs and free and time.time() - laststart > 22 and mem() > 6200 and not any(q['heavy'] for q in run.values()):
            i = jobs[0]; j = json.loads(git('show', f'{tip}:jobs/{i}/job.json')); heavy = i in solo or bool(HEAVY.search(j['script']))
            if not heavy or not run: go = i
        if go:      # (does it fit? A test that would fill the disk is sent back, not begun)
            big = sum(int(l.split()[3]) for l in git('ls-tree', '-r', '-l', f'{tip}:jobs/{go}/root').split('\n') if ' blob ' in l)
            if big > min(12e9, space() - 3e9):
                d = f'{O}/out/{go}'; os.makedirs(d, exist_ok=True); open(d + '/log.txt', 'w').write(f'TOO BIG FOR THIS COMPUTER: {big / 1e9:.1f} GB to unpack and {space() / 1e9:.1f} GB free. Not run\n'); tarfile.open(d + '/files.tgz', 'w:gz').close(); open(d + '/code', 'w').write('1'); done.add(go); pend.append(go); say('too big', go, round(big / 1e9, 1), 'GB'); go = None
        if go:
            k = free[0]; R = f'{W}/root{k}'; os.makedirs(R, exist_ok=True); ix = dict(os.environ, GIT_INDEX_FILE=f'{W}/ix.{k}', GIT_WORK_TREE=R, GIT_DIR=git('rev-parse', '--absolute-git-dir')); subprocess.check_call(['git', 'read-tree', '--reset', '-u', f'{tip}:jobs/{i}/root'], cwd=R, env=ix); subprocess.check_call(['git', 'clean', '-fdxq'], cwd=R, env=ix)
            d = f'{O}/out/{i}'; os.makedirs(d, exist_ok=True); mark = time.time(); o0 = oom(); log = open(d + '/log.txt', 'wb'); sc = j['script']; sc = f'{S}/{sc}'
            p = subprocess.Popen(['timeout', str(j.get('TO', 330)), 'node', 'run.cjs', sc, *j['args']], cwd=S + '/vrwork', stdout=log, stderr=subprocess.STDOUT, env=dict(os.environ, NODE_PATH=GR, WORK=S + '/vrwork', ROOT=R, NOTRACK='1', NODRAW='1', **j.get('env', {}))); run[k] = dict(id=i, lab=(j['args'] or [''])[0], p=p, t=mark, d=d, heavy=heavy, oom=o0); laststart = time.time(); say('started', i, sc.split('/')[-1], *j['args'][:2])
        for k in list(run):
            q = run[k]; c = q['p'].poll()
            if c is None: continue
            os.makedirs(q['d'], exist_ok=True); short = oom() - q['oom']
            if short and c and not q['heavy']: solo.add(q['id']); del run[k]; say('out of memory:', q['id'], 'goes again on its own'); continue
            if short: open(q['d'] + '/log.txt', 'a').write(f'\nTHIS COMPUTER RAN OUT OF MEMORY {short} time(s) while this ran\n')
            files = []; size = 0
            for a, ds, fs in os.walk(S):
                for f in fs:
                    p = f'{a}/{f}'
                    try:
                        if f.endswith(('.jpg', '.png', '.txt', '.json', '.log', '.bin', '.csv')) and os.path.getmtime(p) >= q['t'] and os.path.getsize(p) < 12e6: files.append(p)
                    except OSError: pass
            kit = set(git('ls-files', e={'GIT_INDEX_FILE': W + '/ix.kit'}).split('\n')); mine = q['lab']; files = [f for f in files if (lambda r: r not in kit and not (r.startswith('hm/farm/') and r.split('/')[2] != mine))(os.path.relpath(f, S))]      # (never another job's half-made files)
            with tarfile.open(q['d'] + '/files.tgz', 'w:gz') as t:
                for f in sorted(files, key=os.path.getsize):
                    size += os.path.getsize(f)
                    if size > 88e6: break
                    t.add(f, os.path.relpath(f, S))
            open(q['d'] + '/code', 'w').write(str(c)); done.add(q['id']); del run[k]; pend.append(q['id']); say('finished', q['id'], 'code', c, int(time.time() - q['t']), 's', len(files), 'files')
        if pend: send(); pend = []
    except Exception as e: say('trouble', repr(e)[:400]); time.sleep(5)
    time.sleep(1)
