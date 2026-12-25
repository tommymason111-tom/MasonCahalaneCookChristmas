exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/pace.js')
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
one("let calmNow = null; export const whenStill","export const feed = () => (next || (play && play()) ? turn(fullOf() || 'mb') : step());\nlet calmNow = null; export const whenStill")
one("//   await picture()   playing:","//   await feed()      the same, for whoever's sending pictures and shapes: it only waits for the last shader to be done if it's just begun one\n//   await picture()   playing:")
save('js/pace.js',s)
s=load('js/xmas/main.js')
import re
m=re.search(r"import \{([^}]*\banother\b[^}]*)\} from '\.\./pace\.js[^']*'",s); print(m.group(0)[:300])
s=s.replace(m.group(0),m.group(0).replace("another","another, feed",1))
one("const restChip = () => (waiting() ? another() : step());","const restChip = () => (waiting() ? feed() : step());")
one("if (AHEAD && W.early) return another(); await nextFrame();","if (AHEAD && W.early) return feed(); await nextFrame();")
one("if (names()) await another(); }","if (names()) await feed(); }")
one("for (let i = 0; i < 400 && await names(); i++) await another();","for (let i = 0; i < 400 && names(); i++) await feed();",2)
save('js/xmas/main.js',s)
