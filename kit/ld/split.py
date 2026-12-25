# stage only the hunks of js/xmas/main.js that hold one of these words
import sys,subprocess,re
d=subprocess.run(['git','diff','-U0','js/xmas/main.js'],capture_output=True,text=True).stdout
head,*hs=re.split(r'(?m)^(?=@@ )',d); take=[h for h in hs if any(w in h for w in sys.argv[1:])]
print(len(hs),'hunks, taken',len(take))
subprocess.run(['git','apply','--cached','--unidiff-zero','-'],input=head+''.join(take),text=True,check=True)
