import lie,json,gzip,struct,math,re,sys
T=lie.ROOT
def rd(b): b=gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b; k=struct.unpack('<I',b[:4])[0]; return json.loads(b[4:4+k])
def head(i,j):
    key=f'{i},{j}'; L,b,o=lie.pack('near' if key in lie.NEAR else 'rest')
    if key not in L: return None
    a,n=L[key]; return rd(b[o+a:o+a+n])
src=open(T+'/js/xmas/folk/out_people.js').read(); HOUSES={k:tuple(map(float,v.split(','))) for k,v in re.findall(r'(\w+): \[(-?[\d.]+, -?[\d.]+, -?[\d.]+)\]',src[src.index('const HOUSES'):src.index('export const place')])}
SOL=[]; 
for p in 'road roadw roade way green pool back club'.split():
    j=rd(open(f'deck/{p}.tex','rb').read()); at=j['at']; SOL+=[(p,)+tuple(q) for q in j['solids']]
    if p=='road': print('deck solids sample',p,at,j['solids'][:3])
homes=rd(open(T+'/assets/park/homes.tex','rb').read()); print('homes.tex keys',list(homes)[:12]); 
H=head(0,0); print('square 0,0 homes',H['homes'][:2],'t',H['t'][:3],'walls',H['walls'][:2],'sol',H['sol'][:2],'ids',H['ids'][:60])
