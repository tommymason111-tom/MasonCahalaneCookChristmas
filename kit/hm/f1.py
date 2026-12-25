import sys; sys.path.insert(0, sys.argv[1]); from fir import *
clear(); rng = np.random.default_rng(4)
for i in range(3): o = spray(f's{i}', 0.32, np.random.default_rng(i + 3), bushy=0.0 if i < 2 else 0.8, side=11 + i); o.location = (-0.3 + i * 0.3, 0, 0); print(len(o.data.polygons))
area((-0.6, -0.4, 0.9), (30, -30, 0), 0.4, 0.4, 14, (1, 0.8, 0.6)); area((0.8, 0.6, 0.6), (-30, 45, 0), 0.6, 0.6, 7, (0.7, 0.85, 1)); s = setup(1300, 620, 48); w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.5, 0.52, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
c = camera((0, 0.16, 1.0), 0, -90, 25); shoot(sys.argv[2])
