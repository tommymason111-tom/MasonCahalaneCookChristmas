#!/bin/bash
# the live game's own copies of the files the evening changes, for ny_cost.js (packed small, or it isn't sent)
python3 -I - <<'P'
import json,gzip,base64,subprocess as s
g=lambda *a:s.run(['git','-C','/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/night',*a],capture_output=True,text=True,check=True).stdout
L=[f for f in g('diff','--name-only','--diff-filter=M','origin/main','HEAD').split() if f.endswith('.js')]
z=base64.b64encode(gzip.compress(json.dumps({f:g('show','origin/main:'+f) for f in L}).encode(),9)).decode()
open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/ny_base.js','w').write("module.exports = JSON.parse(require('zlib').gunzipSync(Buffer.from('"+z+"', 'base64')).toString());\n"); print(L,len(z))
P
