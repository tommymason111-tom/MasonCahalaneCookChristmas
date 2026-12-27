import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr')
from sheet import sheet
r=['room0','room1','room2','room3','garden','joan','michael','charli']; u=['mighty','tinsel','snow','sunny']
sheet([f'cstw_new_first_{x}.jpg' for x in r]+[f'cstw_new_visit2_{x}.jpg' for x in r],'cs_s1.jpg')
sheet([f'cstw_new_first_suit_{x}_1.jpg' for x in u]+[f'cstw_new_first_suit_{x}_3.jpg' for x in u]+[f'cstw_new_visit1_suit_{x}_1.jpg' for x in u]+[f'cstw_new_visit2_suit_{x}_1.jpg' for x in u],'cs_s2.jpg')
sheet([f'cstw_new_visit1_{x}.jpg' for x in r]+[f'cstw_new_{x}.jpg' for x in ('tiny','big','night','day','telly','trunk')],'cs_s3.jpg')
sheet([f'cslk_sandybay_{s}_{x}.jpg' for x in ['room0','room1','room2','room3','garden0','garden1'] for s in ('old','new')]+[f'cslk_sandybay_{s}_who_{x}.jpg' for x in ('joan','karen') for s in ('old','new')],'cs_s4.jpg')
sheet([f'cslk_sandybay_{s}_who_{x}.jpg' for x in ('paul','michael','charli') for s in ('old','new')]+[f'cslk_sandybay_{s}_suit_{x}.jpg' for x in u for s in ('old','new')],'cs_s5.jpg')
