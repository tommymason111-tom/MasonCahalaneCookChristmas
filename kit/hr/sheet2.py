import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr')
from sheet import sheet
P='cstw_iphone_new_'; r=['room0','room1','room2','room3','garden','joan','michael','charli']; u=['mighty','tinsel','snow','sunny']
sheet([P+f'first_{x}.jpg' for x in r]+[P+f'back_{x}.jpg' for x in r],'cs_p1.jpg',8,230)
sheet([P+f'first_suit_{x}_{k}.jpg' for k in (1,3) for x in u],'cs_p2.jpg',8,230)
