import json,sys
base="L.at0();L.T.side=1;"; P=json.loads(sys.argv[1]); L=[]
for n,d in P.items():
    js=base+"Object.assign(L.TB.POSES.curl,"+json.dumps(d)+");L.run(3.5,{pose:'curl'})"
    L+= [dict(n=n+"1",js=js,eye=[1.0,0.9,1.3],at=[0.05,0.08,0.05]),dict(n=n+"2",eye=[0.05,1.9,0.1],at=[0.05,0.08,0.05]),dict(n=n+"3",eye=[1.7,0.4,-0.6],at=[0.05,0.08,0.05]),dict(n=n+"4",eye=[-1.3,0.6,1.2],at=[0.05,0.08,0.05])]
json.dump(L,open(sys.argv[2],'w'))
