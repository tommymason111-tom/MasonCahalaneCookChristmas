import cProfile, pstats, sys, runpy
sys.argv = ['a4.py', '1024']; p = cProfile.Profile(); p.enable()
try: runpy.run_path('a4.py', run_name='__main__')
finally: p.disable(); pstats.Stats(p).sort_stats('tottime').print_stats(12)
