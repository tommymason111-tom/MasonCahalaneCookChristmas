import re,sys,os,glob
bad=0
for f in sys.argv[1:]:
    s=open(f).read()
    for names,p in re.findall(r"import\s*(?:\*\s*as\s*\w+|\w+|\{([^}]*)\})\s*from\s*'(\.[^']+)'",s):
        q=os.path.normpath(os.path.join(os.path.dirname(f),p))
        if not os.path.exists(q): print(f,'wants',p,'MISSING'); bad+=1; continue
        t=open(q).read()
        for n in [x.split(' as ')[0].strip() for x in names.split(',') if x.strip()]:
            if not re.search(r"export\s+(?:const|let|var|class|function\*?|async function)\s+"+re.escape(n)+r"\b",t) and not re.search(r"export\s*\{[^}]*\b"+re.escape(n)+r"\b",t) and not re.search(r"export\s+(?:const|let)[^;\n]*[,\s]"+re.escape(n)+r"\s*=",t): print(f,p,'has no',n); bad+=1
print('imports wrong:',bad)
