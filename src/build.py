s=open('src/shell.html').read()
s=s.replace('/*CORE*/',open('src/core.js').read()).replace('/*GAME*/',open('src/game.js').read())
open('index.html','w').write(s)
print(len(s))
