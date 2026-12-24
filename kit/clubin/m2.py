import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/clubin'); from at import *
p=lambda n,v:print(f'{n:44s} u {v[0]:6.2f}  y {v[1]:5.2f}  w {v[2]:5.2f}')
for w in (5.2,5.6,6.0,6.4):
    a=on(*z1(1057,835),w=w); b=on(*z1(1244,835),w=w); print('taps at w',w,a,b,'pitch',(b[0]-a[0])/7)
# back rail foot, bar front of the real bar: foot rail on the floor view: brass rail at z3 (440..830, 400..375)
for q in [(450,405),(820,372),(1030,352)]: 
    for w in (4.9,5.2): p(f'foot rail w{w}',on(*z3(*q),w=w))
for w in (7.2,7.6,8.0):
    print('back bar at w',w); 
    for n,q in [('unit left edge',(500,700)),('till L',(598,790)),('till R',(692,870)),('rack1 L',(585,610)),('rack1 R',(700,770)),('shelves1 L',(712,560)),('shelves1 R',(918,790)),('mid post',(930,620)),('shelves2 L',(945,610)),('shelves2 R',(1130,790)),('rack2 L',(1180,625)),('rack2 R',(1260,790)),('unit3 L',(1280,620)),('unit3 R',(1385,780)),('top rail',(850,580)),('top of unit3',(1340,612)),('shelf top',(800,675)),('shelf mid',(800,787)),('ledge',(800,885)),('lights over',(780,545))]: p('  '+n,on(*z1(*q),w=w))
for w in (5.4,6.2,7.0): p(f'TV-L lower right w{w}',on(*z1(660,612),w=w)); p(f'TV-L top right w{w}',on(*z1(668,490),w=w)); p(f'TV-L left low w{w}',on(*z1(460,605),w=w)); p(f'TV-R low right w{w}',on(*z1(1210,650),w=w)); p(f'TV-R top right w{w}',on(*z1(1215,540),w=w)); p(f'TV-R left w{w}',on(*z1(1025,635),w=w)); p(f'TV-R left top w{w}',on(*z1(1030,530),w=w)); p(f'aircon {w}',on(*z1(1050,490),w=w))
for q in [(460,480),(460,390),(900,460)]: p('dark ceiling front (y2.55)',on(*z1(*q),y=2.5))
p('coffee machine w6.6 L',on(*z1(1365,860),w=6.6)); p('coffee machine w6.6 R',on(*z1(1510,860),w=6.6)); p('coffee top',on(*z1(1365,780),w=6.6))
# sun streaks on the near table (y .76)
for q in [(870,700),(1690,615),(880,790),(1690,690)]: p('streak z3',on(*z3(*q),y=.76))
for q in [(700,790),(1690,790)]: pass
for q in [(210,690),(860,650),(0,745),(960,665),(180,830),(700,740)]: p('streak z4',on(*z4(*q),y=.76))
for q in [(1290,935),(1640,890),(1250,1010),(1640,950),(1300,1075),(1640,1010)]: p('floor streak z4',on(*z4(*q),y=0))
# chairs' top rails
for n,q in [('A',(90,275)),('A2',(490,300)),('B',(580,300)),('B2',(1200,350)),('C',(540,255)),('C2',(970,280)),('D',(1000,270)),('D2',(1590,300)),('E',(1060,225)),('E2',(1430,235)),('F',(1180,207)),('F2',(1500,220)),('G',(1310,180)),('G2',(1550,190)),('H',(1500,222)),('fc1',(720,168)),('fc1b',(825,168)),('fc2',(865,168)),('fc2b',(955,168))]: p('chair '+n,on(*z4(*q),y=.88))
p('table2 near L',on(*z4(560,400),y=.76)); p('table2 R low',on(*z4(1640,500),y=.76)); p('table2 far',on(*z4(1200,375),y=.76)); p('hc foot',on(*z4(410,595),y=0)); p('hc foot2',on(*z4(580,625),y=0)); p('hc top',on(*z4(450,165),y=.78)); p('hc top R',on(*z4(690,165),y=.78))
p('end counter foot',on(*z4(1270,370),w=3.55)); p('fridge',on(*z1(105,240),w=3.75)); p('end counter R',on(*z4(1340,95),y=1.09)); p('end counter L',on(*z4(1000,100),y=1.09)); p('end panel L',on(*z4(1070,120),w=3.6)); p('end panel mid',on(*z4(1225,120),w=3.6)); p('end panel R',on(*z4(1280,130),w=3.6)); p('door?',on(*z2(455,620),u=9.04))
for x in (0,75): p('left pier edge',on(*z1(x*1.5,850),w=3.73))
