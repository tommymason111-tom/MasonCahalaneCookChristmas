# put js/finish.js as it stands now into a captured shader, so it can be counted without a run
import re
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
j=open(R+'t/tewkes/js/finish.js').read(); f=open(R+'tspic/sh_new/35.frag.txt').read()
N=re.search(r"const NORM = `#include <normal_fragment_maps>\n(.*?)`;",j,re.S)[1]; H=re.search(r"const SHINE = `\n(.*?)\n\s*#include <envmap_fragment>`;",j,re.S)[1]
a=f.index('      float fiS = 0.0'); b=f.index('#ifdef USE_EMISSIVEMAP',a); f=f[:a]+N+'\n'+f[b:]
a=f.index('      if ( fiS + fiF > 0.0 )'); b=f.index('#ifdef USE_ENVMAP',a); f=f[:a]+H+'\n'+f[b:]
open(R+'sbt/now.frag.txt','w').write(f)
