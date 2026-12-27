import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr')
from sheet import sheet
P='cstw_quest_new_'; r=['room0','room1','room2','room3','garden','joan','michael','charli']; u=['mighty','tinsel','snow','sunny']
sheet([P+f'{s}_{x}.jpg' for s in ('first','visit2','back') for x in r],'cs_q1.jpg',8,250)
sheet([P+f'visit1_{x}.jpg' for x in r]+[P+f'visit1_suit_{x}_1.jpg' for x in u]+[P+'telly.jpg',P+'trunk.jpg'],'cs_q2.jpg',7,280)
sheet([P+f'{s}_suit_{x}_{k}.jpg' for s,k in (('first',1),('first',3),('visit2',1),('back',1)) for x in u],'cs_q3.jpg',8,250)
