# cast.py: who they are. All made up: nobody here is, or is meant to look like, anyone real
R = lambda c, a, e: dict(caucasian=c, african=a, asian=e)
CAST = {
 # Sergeant Potts: fifty-odd, stocky, a grey moustache and a flat cap; white shirt and black tie, black stab vest
 'potts': dict(name='Sergeant Potts', h=1.76, body=dict(gender=1, age=.74, muscle=.55, weight=.66, height=.5, race=R(1, 0, 0), detail={'head/head-fat-incr': .35, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-flaring-incr': .3}),
   skin=dict(mix=[('middleage_lightskinned_male_diffuse2', .6), ('old_lightskinned_male_diffuse', .4)], tone=(.50, .285, .205), red=.22, lines=.55, beard=.35, spots=.2), hair=dict(col=(.20, .185, .17), grey=.6, line=[(0, .80), (25, .95), (42, .80), (55, .30), (66, -.25), (78, -.30), (84, .14), (100, .12), (112, -.45), (135, -.95), (180, -1.02)]),
   brow='eyebrow004', browcol=(.12, .105, .09), eye=dict(iris=(.10, .16, .20)), tie=1, top=(.74, .76, .80), vest='stab', hat='cap'),
}
