# bump.py <version> <when> <note1> [note2...]: put a new version at the top of menu.js
import sys, re, json
v, when, notes = sys.argv[1], sys.argv[2], sys.argv[3:]
p = 'js/xmas/menu.js'; s = open(p).read()
s = re.sub(r"export const GAME_VERSION = '[^']+';", "export const GAME_VERSION = '%s';" % v, s, count=1)
s = s.replace("const GAME_WHEN = { ", "const GAME_WHEN = { '%s': '%s', " % (v, when), 1)
js = lambda t: "'" + t.replace('\\', '\\\\').replace("'", "\\'") + "'"
s = s.replace("const GAME_UPDATES = [\n", "const GAME_UPDATES = [\n  ['%s', [%s]],\n" % (v, ', '.join(js(n) for n in notes)), 1)
open(p, 'w').write(s)
