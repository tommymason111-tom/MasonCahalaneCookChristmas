# Asks for the lines in table.json, once each and never twice: a mark's left in <out>/log before each one's sent, so nothing that might have been charged for is ever sent again.
#   python3 tools/voices/make.py <out> <how many credits it may have spent in all> [--first] [who ...]      (--first: only each person's first line, to see what they cost)
# (TABLE=rude.json in front of it: the swearing instead, tools/voices/rude.mjs. Give it an <out> of its own.)
# There's no key in here: it goes out through something that puts one on. <out>/spent.txt is the running total, and it stops before going over.
import sys, os, json, re, urllib.request, urllib.error, threading
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(H + '/' + os.environ.get('TABLE', 'table.json'))); C = json.load(open(H + '/cast.json')); D, CAP = sys.argv[1], int(sys.argv[2]); A = sys.argv[3:]; MODEL = 'eleven_turbo_v2_5'
NAMES = re.compile(r"\b(tommy|charli|karen|paul|lisa|michael|sophie|jimmy|joan|robert|rob|cook|masons?|cahalanes?|tasha|teddy|max|archie|ronnie|sandy bay|tewkes|canvey|southend)\b|[{}\d]", re.I)
for d in ('raw', 'log'): os.makedirs(f'{D}/{d}', exist_ok=True)
RARE = ['shot', 'back', 'bang', 'inside', 'tree', 'dark', 'juke', 'fan', 'bells', 'gift']      # (asked for last: if it runs out, it's these that go without)
L = sorted(T['lines'], key=lambda o: (o['who'] in ('hettie', 'ivy', 'len', 'harold', 'winnie', 'pearl', 'reg', 'queenie', 'cyril', 'marge', 'olive', 'clive', 'norman') and o['bank'] in RARE))
only = [a for a in A if a != '--first']; L = [o for o in L if not only or o['who'] in only]
if '--first' in A: seen = set(); L = [o for o in L if not (o['who'] in seen or seen.add(o['who']))]
lock = threading.Lock(); stop = []
def cost(f): t = open(f).read().split(); return float(t[1]) if len(t) > 1 and t[0] == 'cost' else float(t[1]) if len(t) > 1 else 0      # ("asked <most it could be>" until the answer comes)
total = [sum(cost(f'{D}/log/{f}') for f in os.listdir(D + '/log'))]
def one(o):
    n = f"{o['who']}_{o['id']}"; mark = f'{D}/log/{n}'; v, _, st, sty = C[o['who']]; say = o['say']; most = len(say) * .56 + 1.5      # (half a credit a letter at the most; most voices come out at under a quarter)
    if NAMES.search(say): stop.append('a name in ' + n); return
    with lock:
        if stop or os.path.exists(mark): return
        if total[0] + most > CAP: stop.append('that is as much as it may spend'); return
        open(mark, 'w').write(f'asked {most}'); total[0] += most
    r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{v}?output_format=mp3_44100_128', data=json.dumps({'text': say, 'model_id': MODEL, 'language_code': 'en', 'voice_settings': {'stability': st, 'similarity_boost': .8, 'style': sty, 'use_speaker_boost': True}}).encode(), headers={'xi-api-key': 'none', 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    try:
        with urllib.request.urlopen(r, timeout=50) as f: b = f.read(); c = float(f.headers.get('character-cost') or most)
        open(f'{D}/raw/{n}.mp3', 'wb').write(b); open(mark, 'w').write(f'cost {c} {len(say)}')
        with lock: total[0] += c - most; open(D + '/spent.txt', 'w').write(f'{total[0]:.0f}\n')
        if c > most + 1: stop.append(f'{n} cost {c} for {len(say)} letters')
        if '--first' in A: print(n, len(say), 'letters cost', c, len(b), flush=True)
    except urllib.error.HTTPError as e: t = e.read().decode()[:300]; open(mark, 'w').write('refused 0 ' + t); total[0] -= most; stop.append(f'{n} refused {e.code} {t}')
    except Exception as e: stop.append(f'{n} no answer {e!r}: it may have been charged for, so it stays marked')
if '--one' in os.environ.get('VO', ''): L = L[:1]
with ThreadPoolExecutor(3) as P: list(P.map(one, L))
print(f"{len(os.listdir(D + '/raw'))} there, spent {total[0]:.0f}", *stop, sep='\n')
