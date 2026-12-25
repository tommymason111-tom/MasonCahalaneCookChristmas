import sys
f=sys.argv[1];n=int(sys.argv[2]);only=sys.argv[3].split(',') if len(sys.argv)>3 else None;sec=None
for l in open(f):
    if 'thrown away a picture' in l: sec=l.split(None,2)[2][:110].strip()
    if l.strip().startswith('who > what:') and sec:
        if only and not any(o in sec for o in only): continue
        print('##',sec,'\n  ',' | '.join(x.replace('xmas/','').replace('renderer.renderBufferDirect stereo.js:70','rBD').replace('renderer.render lightvol.js:56','rR') for x in l.strip()[11:].split(' | ')[:n]))
