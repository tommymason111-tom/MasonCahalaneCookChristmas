#!/bin/bash
# the live game's own text for every js file changed since it: thg/air_base.json, for the tests that time one against the other on the same computer
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/t/air; python3 - <<'P'
import subprocess, json
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
o={}
for f in subprocess.check_output(['git','diff','--name-only','36e44559d','--','js'],text=True).split():
    r=subprocess.run(['git','show','36e44559d:'+f],capture_output=True,text=True)
    if r.returncode==0: o[f]=r.stdout
open(S+'/thg/air_base.js','w').write('module.exports = '+json.dumps(o)+';'); print(len(o),list(o))
P
