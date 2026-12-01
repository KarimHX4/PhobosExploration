import datetime
stamp=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=1))).strftime('%d/%m/%Y %H:%M')
s=open('src/shell.html').read().replace('{{BUILD}}',stamp)
s=s.replace('/*CORE*/',open('src/core.js').read()).replace('/*GAME*/',open('src/game.js').read())
open('index.html','w').write(s)
print(len(s))
