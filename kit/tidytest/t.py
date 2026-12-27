import os, sys, json, subprocess, time, shutil, re
N = 'T'; REPO = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tidytest/repo'; S = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tidytest/s'; W = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tidytest/w'; say = lambda *a: print(*a, flush=True)
def git(*a, ok=False, e=None):
    r = subprocess.run(['git', '-C', REPO, *a], capture_output=True, env=dict(os.environ, **(e or {})))
    if r.returncode and not ok: raise RuntimeError(' '.join(a[:3]) + ': ' + r.stderr.decode()[-300:])
    return r.stdout.decode().strip() if not ok else r.returncode
G = {'GIT_INDEX_FILE': W + '/ix.kit'}
subprocess.check_call(['git', '--git-dir=' + REPO + '/.git', '--work-tree=' + S, 'add', '-f', 'kit'], cwd=S, env=dict(os.environ, **G))
tip = git('rev-parse', 'origin/far-in-T'); outtip = git('rev-parse', 'origin/far-out-T')
# (nothing used to be cleared up, and after two and a half days a computer's disk was full. When it's down to its last 5 GB: no new test starts, the ones going finish, then what's left over from old ones goes: browsers' own folders, pictures more than an hour old, and results that have long been sent)
LOW = 5e9; lasttidy = 0
def space(): return shutil.disk_usage(W).free
def tidy():
    global lasttidy; lasttidy = time.time(); was = space(); hour = time.time() - 3600
    for x in []:
        if re.match(r'(playwright_chromiumdev_profile-|playwright-artifacts-|\.org\.chromium\.)', x): shutil.rmtree('/tmp/' + x, ignore_errors=True)
    kit = set(git('ls-files', e={'GIT_INDEX_FILE': W + '/ix.kit'}).split('\n')) if os.path.exists(W + '/ix.kit') else None
    for a, ds, fs in os.walk(S) if kit else []:
        for f in fs:
            p = f'{a}/{f}'
            try:
                if f.endswith(('.jpg', '.png')) and os.path.relpath(p, S) not in kit and os.path.getmtime(p) < hour: os.remove(p)
            except OSError: pass
    if tip: git('update-ref', 'refs/far/in', tip)
    if outtip: git('update-ref', 'refs/far/out', outtip); git('fetch', '-q', '--depth', '1', 'origin', f'far-out-{N}', ok=True)
    git('reflog', 'expire', '--expire=now', f'refs/remotes/origin/far-out-{N}', ok=True); git('prune', '--expire=10.minutes.ago', ok=True)
    if space() < LOW: git('gc', '-q', '--prune=10.minutes.ago', ok=True)
    say('tidied up:', round(was / 1e9, 1), 'GB free before,', round(space() / 1e9, 1), 'now')
LOW = 1e15; du = lambda: subprocess.check_output(['du', '-sm', REPO + '/.git'], text=True).split()[0]
git('checkout', '-q', '--orphan', 'other'); git('rm', '-rqf', '.', ok=True); [git('branch', '-D', b, ok=True) for b in ('main', 'master')]
print('git MB before', du()); tidy(); print('git MB after', du())
print('results still whole', git('ls-tree', '-r', '--name-only', outtip), git('cat-file', '-s', outtip + ':out/r6.bin'), '| next test list', git('cat-file', '-t', tip))
t = git('commit-tree', git('rev-parse', outtip + '^{tree}'), '-p', outtip, '-m', 'next'); print('next send', git('push', '-q', 'origin', t + ':refs/heads/far-out-T', ok=True))
print('left', sorted(os.listdir(S + '/old')), os.listdir(S + '/kit'))
