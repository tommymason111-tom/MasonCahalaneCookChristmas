from view import shot; import sys
for k in sys.argv[1:]: shot('hung-'+k, 'r_%s_a.jpg'%k, (0, -.35, 1.25), (0, -.50, 0)); shot('hung-'+k, 'r_%s_b.jpg'%k, (.65, -.2, .85), (0, -.45, 0)); shot('hung-'+k, 'r_%s_c.jpg'%k, (-.35, -.2, .62), (0, -.32, 0)); shot('hung-'+k, 'r_%s_d.jpg'%k, (-.45, -.12, .50), (-.12, -.24, 0)); print('drawn')
