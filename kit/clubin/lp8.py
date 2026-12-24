B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
p=B+'tools/park/clubin_left.py'; s=open(p).read()
a="h.lathe([(.001, .3), (.3, .34), (.16, 1.15), (.03, H - .16), (.001, H)], 8 if far else 12)"; assert s.count(a)==1
s=s.replace(a,"h.lathe([(.001, .36), (.2, .4), (.12, 1.1), (.03, H - .3), (.001, H - .06)], 8 if far else 12)")
s=s.replace("h.wear('plaster', (22, 52, 30), .05); h.lathe([(.001, .36)","h.wear('plaster', (14, 34, 20), 0); h.lathe([(.001, .36)")
open(p,'w').write(s)
