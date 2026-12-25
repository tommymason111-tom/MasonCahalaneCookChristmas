p='js/air.js'; s=open(p).read()
for a,b in [("mv.xy += q * iSize * ( 1.02 + min( 0.8, 0.035 * d ) );","q *= 0.84; mv.xy += q * iSize * ( 1.02 + min( 0.6, 0.025 * d ) );      // (the last sixth of it's too faint to see: left off, there's a third less of it to fill in)"),
            ("k *= 0.7636; if ( iMore.z > 0.5 )","k *= 0.7636; q *= 0.95; if ( iMore.z > 0.5 )")]:
    assert a in s,a; s=s.replace(a,b)
open(p,'w').write(s)
