import sys; sys.path.insert(0,'.')
import clubin_art as A; A.art()
import clubin_parts as P
for k in dir(P):
    v=getattr(P,k)
    if isinstance(v,(int,float)) and k.isupper(): print(k,round(v,3),end='; ')
print()
