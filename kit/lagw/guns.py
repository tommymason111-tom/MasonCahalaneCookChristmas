import re,os
for f in 'b6_rp B_rp l6_rp L_rp b6_rr B_rr l6_rr L_rr b6_po B_po l6_po L_po b6_cp B_cp B3_cp l6_cp L_cp L3_cp b6_cr B_cr l6_cr L_cr b6_ig l6_ig'.split():
    p=f+'.txt'
    if not os.path.exists(p) or not os.path.getsize(p): print(f,'none'); continue
    L=open(p).read().split('\n')
    for i,l in enumerate(L):
        if 'FIRST GO PROCESSOR' in l:
            mid=re.search(r'middle\s+([\d.]+)',L[i+1]).group(1); w={}
            for q in L[i+1:i+8]:
                if 'longest' in q:
                    for v,g in re.findall(r'([\d.]+)(?: gc [^|]*?)? (?:take out )?(pistol|shotgun|ak|raygun|minigun|rpg)\b',q): w[g]=max(w.get(g,0),float(v))
            print(f.ljust(6),'OLD' if f[0] in 'bB' else 'new','mid',mid,w)
