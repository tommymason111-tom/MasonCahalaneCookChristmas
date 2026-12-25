import sys, pickle, numpy as np
sys.path.insert(0, '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/cards/tools/parkmap'); import shade; from scipy.ndimage import map_coordinates
K = pickle.load(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/map/casters.pkl','rb')); g = K['ground']; print('ground', np.percentile(g['h'], [0,1,5,25,50,75,95,99,100]).round(2)); print({k: len(v) for k,v in K.items() if k!='ground'}); print(K['homes'][:3]); print([h for h in K['homes'] if abs(h[1])<30 and abs(h[2])<14])
K['ground'] = lambda X, Z: map_coordinates(g['h'], [(Z - g['z']) / g['c'], (X - g['x']) / g['c']], order=1, mode='nearest')
s, n, a = shade.write('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/map/shade.bin', K); print(s, n)
