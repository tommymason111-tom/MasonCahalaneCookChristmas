from look import *; import coats, pickle, time, sys; from view import shot; from finish import finish
gs = pickle.load(open('hall.pkl', 'rb')); a = time.time(); coats.made(gs, int(sys.argv[1]) if len(sys.argv) > 1 else 1024); print(time.time() - a)
shot('hung-hall', 'b0.jpg', (0, .62, 1.0), (0, .55, 0)); shot('hung-hall', 'b1.jpg', (.55, .75, .75), (.02, .6, 0)); shot('hung-hall', 'b2.jpg', (.05, .75, .50), (.05, .70, 0))
