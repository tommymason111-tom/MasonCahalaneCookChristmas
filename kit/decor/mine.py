import json,sys
f='/root/.claude/projects/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/subagents/agent-a093cde3e7c2aa98e.jsonl'
n=0
for line in open(f):
    try: j=json.loads(line)
    except Exception: continue
    m=j.get('message') or {}
    c=m.get('content')
    if j.get('type')!='assistant' or not isinstance(c,list): continue
    for b in c:
        if b.get('type')=='tool_use':
            s=json.dumps(b['input']); n+=1
            if any(k in s for k in ('tools/decor','houses.py','tree.py','kit.py','art.py','firs.js')): print(n,b['name'],len(s),j.get('timestamp'),s[:200].replace('\\n',' | '))
