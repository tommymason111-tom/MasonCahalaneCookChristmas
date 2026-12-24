import sys,json,os; from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
for c in json.load(open(S+'/club/cams.json')):
    f=f"{sys.argv[1]}/{c['n']}.jpg"
    if (sys.argv[2]!='all' and c['n'] not in sys.argv[2].split(',')) or not os.path.exists(f): continue
    a=Image.open(S+'/photos/'+c['file']).convert('RGB'); b=Image.open(f); a=a.resize(b.size,Image.LANCZOS); o=Image.new('RGB',(b.width*2+10,b.height),'white'); o.paste(a,(0,0)); o.paste(b,(b.width+10,0)); o.save(f"{sys.argv[1]}/pair_{c['n']}.jpg",quality=90)
