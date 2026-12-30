// What stays after a match: levels, tasks, looks and the long record between two names.
// Pure functions over plain JSON. Nothing here changes a fight, nothing expires and nothing is lost by staying away.
const Road=(()=>{
 const need=lvl=>80+lvl*25
 const fresh=()=>({xp:0,lvl:1,wear:[0,0,0,0],tasks:[0,1,2],got:[0,0,0],next:3,done:0,wins:[0,0,0,0,0,0],matches:0,extra:[]})
 // Looks. The number is the level that opens them, a word means a deed. The first of each kind is always there.
 const kinds=['Smuga ciosu','Efekt nokautu','Tytuł','Strój']
 const looks=[
  [['Zwykła',1],['Ogień',2],['Lód',5],['Płatki',8],['Błyskawica',11],['Złoto',15],['Tęcza',20],['Cień','turniej']],
  [['Zwykły',1],['Monety',3],['Konfetti',6],['Pióra',9],['Gwiazdy',13],['Duch',17],['Fajerwerki','zadania']],
  [['Bez tytułu',1],['Świeżak',1],['Zadymiarz',4],['Łamacz szczęk',7],['Czarny pas',10],['Postrach kanapy',12],['Nie do zdarcia',14],['Legenda bloku',16],['Mistrz pilota',18],['Sensei',22],['Żywa legenda',28],
   ['Równy gość','w0'],['Byk z urodzenia','w1'],['Lisi spryt','w2'],['Długi cień','w3'],['Krótki lont','w4'],['Ściana płaczu','w5'],['Król drabinki','turniej'],['Uczeń mistrza','kampania'],['Złota rączka','zadania']],
  [['Własny',1],['Kurtka lotnika',2],['Granatowe fale',4],['Kratka piekarza',7],['Czarny płomień',10],['Nocne niebo',14],['Biały futrzak',19],['Złota łuska',25],['Mistrz ringu','turniej'],['Płaszcz Straży','kampania']]
 ]
 const deeds={turniej:'wygraj cały turniej',kampania:'skończ kampanię',zadania:'wykonaj 20 zadań'}
 const how=n=>typeof n==='number'?'poziom '+n:n[0]==='w'?'10 wygranych nim':deeds[n]
 function open(p,kind,i){
  const n=looks[kind]?.[i]?.[1]
  return n!==undefined&&(typeof n==='number'?p.lvl>=n:n==='zadania'?p.done>=20:n[0]==='w'?p.wins[+n[1]]>=10:p.extra.includes(n))
 }
 const clean=w=>kinds.map((_,k)=>looks[k][w?.[k]]?w[k]:0)
 const total=()=>looks.flat().length
 const owned=p=>looks.reduce((a,l,k)=>a+l.filter((_,i)=>open(p,k,i)).length,0)
 // text, how many, what is counted
 const tasks=[
  ['Wygraj 3 mecze',3,'win'],['Zrób 5 parad',5,'parry'],['Rzuć rywalem 8 razy',8,'throws'],['Zrób finiszer',1,'finish'],['Zagraj 2 mecze Bykiem',2,'f1'],['Odpal 3 Furie',3,'fury'],
  ['Wygraj rundę bez zadrapania',1,'clean'],['Seria 6 ciosów',1,'six'],['Wbij rywala w ścianę 4 razy',4,'splat'],['Zagraj 2 mecze Lisem',2,'f2'],['Zadaj 3000 obrażeń',3000,'dmg'],['Wygraj starcie na Furie',1,'tug'],
  ['Wbij rywala w ziemię 3 razy',3,'bound'],['Zagraj 2 mecze Żurawiem',2,'f3'],['Wygraj 10 rund',10,'rounds'],['Wygraj rundę o włos',1,'close'],['Zagraj 2 mecze Iskrą',2,'f4'],['Zrób 12 parad',12,'parry'],
  ['Zagraj 2 mecze Murem',2,'f5'],['Zrób 3 finiszery',3,'finish'],['Zagraj 5 meczów',5,'match'],['Trafcie się nawzajem 3 razy',3,'clash'],['Wygraj 2 mecze z rzędu',2,'row'],['Rzuć rywalem 15 razy',15,'throws'],['Zrób 3 idealne uniki',3,'slip'],['Traf 5 kontr',5,'counter']
 ]
 // Counts what one player did in a match. feats come from confirmed events, the rest from the tally.
 function report(r,feats,won,fighter){
  const t=r.tally
  return {win:+won,match:1,rounds:r.wins,dmg:Math.round(t.dmg),parry:t.parry,throws:t.throws,six:+(t.combo>=6),['f'+fighter]:1,...feats}
 }
 function bring(p,k){
  const used=p.tasks
  while(used.includes(p.next%tasks.length))p.next++
  p.tasks[k]=p.next++%tasks.length;p.got[k]=0
 }
 // Adds a match. Returns what to show: points, new levels, finished tasks and new looks.
 function add(p,rep,fighter=0){
  const had=looks.map((l,k)=>l.map((_,i)=>open(p,k,i))),done=[],from=[p.lvl,p.xp]
  let xp=20+rep.win*25+Math.min(40,rep.rounds*8)+Math.min(30,rep.dmg/60|0)
  p.matches++;if(rep.win)p.wins[fighter]++
  p.tasks.forEach((n,k)=>{
   const [text,goal,key]=tasks[n]
   if(key==='row')p.got[k]=rep.win?p.got[k]+1:0
   else p.got[k]=Math.min(goal,p.got[k]+(rep[key]||0))
   if(p.got[k]>=goal){done.push(text);xp+=50;p.done++;bring(p,k)}
  })
  gain(p,xp)
  return {xp,done,from,ups:p.lvl-from[0],news:fresher(p,had)}
 }
 function gain(p,xp){p.xp+=xp;while(p.xp>=need(p.lvl)){p.xp-=need(p.lvl);p.lvl++}}
 const fresher=(p,had)=>looks.flatMap((l,k)=>l.map((q,i)=>!had[k][i]&&open(p,k,i)?kinds[k]+': '+q[0]:'')).filter(Boolean)
 function deed(p,name){
  if(p.extra.includes(name))return []
  const had=looks.map((l,k)=>l.map((_,i)=>open(p,k,i)));p.extra.push(name);return fresher(p,had)
 }
 // The next thing worth playing for.
 function ahead(p){
  const q=looks.flatMap((l,k)=>l.filter(q=>typeof q[1]==='number'&&q[1]>p.lvl).map(q=>[q[1],kinds[k]+' „'+q[0]+'”'])).sort((a,b)=>a[0]-b[0])[0]
  return q?{lvl:q[0],text:q[1]}:null
 }
 // The next outfit is worth a picture: which one, how far away, how much of the way is done.
 function dream(p){
  const q=looks[3].map((l,i)=>[i,l]).filter(([,l])=>typeof l[1]==='number'&&l[1]>p.lvl).sort((a,b)=>a[1][1]-b[1][1])[0];if(!q)return null
  const from=max0(looks[3].filter(l=>typeof l[1]==='number'&&l[1]<=p.lvl).map(l=>l[1])),at=p.lvl-from+p.xp/need(p.lvl)
  return {i:q[0],name:q[1][0],lvl:q[1][1],k:Math.min(1,at/(q[1][1]-from))}
 }
 const max0=a=>Math.max(1,...a)
 const num=v=>Number.isFinite(v)&&v>=0
 // A damaged or foreign profile is repaired field by field.
 function sound(q){
  const p=fresh()
  if(!q||typeof q!=='object')return p
  for(const k of ['xp','lvl','next','done','matches'])if(num(q[k]))p[k]=q[k]|0
  p.lvl=Math.max(1,p.lvl);p.wear=clean(q.wear)
  if(Array.isArray(q.tasks)&&q.tasks.length===3&&new Set(q.tasks).size===3&&q.tasks.every(n=>tasks[n])){p.tasks=[...q.tasks];if(Array.isArray(q.got)&&q.got.length===3&&q.got.every(num))p.got=[...q.got]}
  if(Array.isArray(q.wins)&&q.wins.length===6&&q.wins.every(num))p.wins=[...q.wins]
  if(Array.isArray(q.extra))p.extra=q.extra.filter(k=>deeds[k])
  p.wear=p.wear.map((n,k)=>open(p,k,n)?n:0)
  return p
 }

 // ---- Two names, one long story.
 const pair=(a,b)=>[a,b].map(n=>n.toLocaleLowerCase('pl')).sort().join('\n')
 function duel(book,a,b){
  const q=book?.[pair(a,b)],k=n=>n.toLocaleLowerCase('pl')
  return {a:q?.won?.[k(a)]||0,b:q?.won?.[k(b)]||0,row:q?.row?.[1]||0,who:q?.row?.[0]===k(a)?a:q?.row?.[0]===k(b)?b:'',best:q?.best||0,last:q?.last||[],log:Array.isArray(q?.log)?q.log:[]}
 }
 // Points between friends, counted on this device only. A win against a stronger person is worth more; everybody starts at 1000.
 const START=1000,low=n=>n.toLocaleLowerCase('pl')
 const stake=(a,b)=>Math.max(1,Math.round(32/(1+10**((a-b)/400))))
 const place=(ranks,n)=>{const q=ranks?.[low(n)];return q&&num(q.r)?q:{name:n,r:START,w:0,l:0}}
 function rate(ranks,winner,loser){
  const a=place(ranks,winner),b=place(ranks,loser),by=stake(a.r,b.r)
  ranks[low(winner)]={name:winner,r:a.r+by,w:(a.w|0)+1,l:a.l|0};ranks[low(loser)]={name:loser,r:Math.max(100,b.r-by),w:b.w|0,l:(b.l|0)+1}
  return {by,back:stake(ranks[low(loser)].r,ranks[low(winner)].r)}
 }
 const table=ranks=>Object.values(ranks||{}).filter(q=>q?.name&&num(q.r)).sort((a,b)=>b.r-a.r)
 // What hurt the most, and the answer to it. Families of blows, not single moves: that is what a hand can remember.
 const lessons={jab:['Szybkie ciosy','Parada: Unik tuż przed trafieniem.'],heavy:['Mocne kopnięcia','Zamach widać. Unik w bok, potem kontra.'],low:['Podcięcia','Skacz, gdy rywal schodzi nisko.'],air:['Ataki z powietrza','Podbródkowy trafia lecącego: Atak, Mocny, Atak.'],scarf:['Szarfa','Unik urywa szarfę, zanim cię pociągnie.'],arm:['Broń','Szarfa z daleka wyrywa broń z ręki.'],fury:['Furia','Biała poświata to znak: odskocz.']}
 const families={jab:'jab1 jab2 hook body knee',heavy:'spin axe launch flash back upper',low:'sweep',air:'drop air air2 slam vault',scarf:'scarf scarfkick whirl fling swing bowl grab',arm:'katana hammer bullet uzi pellet',fury:'fury'}
 const familyOf=k=>Object.keys(families).find(f=>families[f].split(' ').includes(k))||''
 function lesson(hits){
  const sum=Object.values(hits||{}).reduce((a,n)=>a+n,0),top=Object.entries(hits||{}).filter(q=>lessons[q[0]]).sort((a,b)=>b[1]-a[1])[0]
  return top&&sum>0?{what:lessons[top[0]][0],share:Math.round(100*top[1]/sum),how:lessons[top[0]][1]}:null
 }
 function note(book,winner,loser,score){
  const id=pair(winner,loser),w=winner.toLocaleLowerCase('pl'),q=book[id]??={won:{},row:['',0],best:0,last:[]},broke=q.row[0]!==w&&q.row[1]>2?q.row[1]:0
  q.won[w]=(q.won[w]||0)+1;q.row=q.row[0]===w?[w,q.row[1]+1]:[w,1];q.best=Math.max(q.best,q.row[1]);q.last=[...q.last,w].slice(-10)
  if(score)q.log=[...(Array.isArray(q.log)?q.log:[]),[w,score[0]|0,score[1]|0,score[2]||0]].slice(-20)
  return {...duel(book,winner,loser),broke}
 }
 const line=(d,a,b)=>d.a+d.b?`${a} ${d.a} : ${d.b} ${b}`+(d.row>1?` · seria ${d.row}: ${d.who}`:''):''
 return {need,fresh,kinds,looks,how,open,clean,total,owned,tasks,report,bring,add,gain,deed,ahead,dream,sound,duel,note,line,rate,table,stake,place,lesson,familyOf}
})()
if(typeof module!=='undefined')module.exports=Road
