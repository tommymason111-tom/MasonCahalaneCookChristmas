# every name imported from one of the game's own files is really exported there
import re,sys,os,subprocess
root=sys.argv[1]; bad=0
def exps(p):
    s=open(p).read(); E=set(re.findall(r"^export (?:async )?(?:function\*?|class|const|let|var) +([\w$]+)",s,re.M))|set(re.findall(r"export (?:async )?(?:function\*?|class|const|let|var) +([\w$]+)",s))
    for m in re.finditer(r"export (?:const|let|var) ([^;]+);",s): E|=set(re.findall(r"(?:^|,\s*)([\w$]+)\s*=",m.group(1)))|set(re.findall(r"([\w$]+)\s*=",m.group(1)))
    for m in re.finditer(r"export \{([^}]*)\}",s): E|={x.split(' as ')[-1].strip() for x in m.group(1).split(',')}
    for m in re.finditer(r"export \* from '([^']+)'",s): E|=exps(os.path.normpath(os.path.join(os.path.dirname(p),m.group(1))))
    return E
for f in sys.argv[2:]:
    p=os.path.join(root,f); s=open(p).read()
    for m in re.finditer(r"import \{([^}]*)\} from '(\.[^']+)'",s):
        q=os.path.normpath(os.path.join(os.path.dirname(p),m.group(2)))
        if not os.path.exists(q): print(f,'NO FILE',q); bad+=1; continue
        E=exps(q)
        for x in m.group(1).split(','):
            x=x.split(' as ')[0].strip()
            if x and x not in E: print(f,'>',m.group(2),'no',x); bad+=1
print('checked',len(sys.argv)-2,'bad',bad)
