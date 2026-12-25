import gzip,struct,json
b=gzip.open('assets/things/tewkes.geo.tex').read(); n=struct.unpack('<I',b[:4])[0]; j=json.loads(b[4:4+n]); r=j['things']['out-spruce']; print(str(r)[:600])
