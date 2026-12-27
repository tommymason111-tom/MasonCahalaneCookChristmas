# sh.py: how the police's people's shoulders sit, by the family's own tool (tools/shoulders.py) into js/xmas/dream/shoulders. python sh.py <dumps dir> <id ...>
import sys, os; here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(os.path.dirname(here))); sys.path.insert(0, root + '/tools')
import shoulders as S; S.SRC = sys.argv[1]; S.OUT = root + '/js/xmas/dream/shoulders'; os.makedirs(S.OUT, exist_ok=True)
for id in sys.argv[2:]: m = S.load(id); S.write(m, S.solve(m))
