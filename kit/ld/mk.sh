mk () 
{ 
    D=$S/ld/$1;
    rm -rf $D;
    mkdir -p $D;
    git archive $2 js index.html sw.js version.json | tar -x -C $D;
    for f in assets docs tools CLAUDE.md README.md quest;
    do
        ln -s $S/t/light/$f $D/$f;
    done
}
