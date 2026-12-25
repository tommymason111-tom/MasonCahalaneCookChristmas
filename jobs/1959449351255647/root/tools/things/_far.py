import os, sys, shutil, runpy, glob
OUT, f, *ids = sys.argv[1:]; H = os.path.dirname(os.path.abspath(__file__)); W = '/tmp/thwork_' + str(os.getpid()); os.makedirs(W + '/out'); os.makedirs(W + '/view'); shutil.copytree(H + '/_lab', W + '/lab')
os.environ.update(THINGS_WORK=W, THREADS=str(os.cpu_count()), THINGS_REF=W); sys.argv = [H + '/' + f] + ids; sys.path.insert(0, H)
try: runpy.run_path(H + '/' + f, run_name='__main__')
finally:
    for g in glob.glob(W + '/out/*') + glob.glob(W + '/view/*'): shutil.copy(g, OUT + '/' + ('v_' if '/view/' in g else '') + os.path.basename(g))
