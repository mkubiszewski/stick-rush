// Things to do alone: a tournament against eight rivals and a school that checks every move.
// The app starts matches and draws screens; this file knows the rivals, the lessons and the progress.
const Solo=(()=>{
 const arena=name=>Arenas.maps.findIndex(m=>m.arena&&m.name===name)
 // name, fighter, bot level, wins needed, arena, what they say
 const rivals=[
  ['Zdzisiek',0,0,2,'Dojo','Tylko nie po twarzy.'],
  ['Kaptur',2,0,2,'Leśna świątynia','Mrugniesz i po walce.'],
  ['Tyczka',3,1,2,'Nabrzeże','Nie dojdziesz do mnie.'],
  ['Szafa',1,1,2,'Stara fabryka','Lubię rzucać. Ludźmi.'],
  ['Zapałka',4,2,2,'Neonowy dach','Poczekaj, aż się rozgrzeję.'],
  ['Brama',5,2,2,'Klub walki','Uderz. No, uderz.'],
  ['Lustro',0,4,2,'Dojo','Znam każdy twój ruch.'],
  ['Mistrzyni',2,4,3,'Klub walki','Długo na kogoś czekałam.']
 ].map(([name,fighter,level,goal,place,say])=>({name,fighter,level,goal,arena:arena(place),place,say}))
 const dev=r=>'bot'+r.level
 // One star for the win, one for not losing a round, one for a parry.
 function stars(s){
  const [me,foe]=s.roster
  return me.wins<=foe.wins?0:1+(foe.wins===0)+(me.tally.parry>0)
 }

 // ---- School. Teaches with the hands: one button lights up, the move lands, the next thing appears.
 // t: what to do · keys: the buttons in order · tip: shown only to someone who is stuck
 const mine=(e,...k)=>e.t==='hit'&&e.b===0&&k.includes(e.k)
 const lessons=[
  {t:'Zarzuć szarfę',keys:['THROW'],gap:230,tip:'Stuknij i puść. Rywal przyleci pod twoje pięści.',ok:e=>e.t==='reel'&&e.a===0},
  {t:'Przyciągnij i uderz',keys:['THROW','HIT'],gap:230,tip:'Najpierw szarfa. Uderz, gdy wyląduje przed tobą.',after:'reel',ok:e=>mine(e,'jab1','body','hook','air')&&e.at-pulled<110},
  {t:'Zakręć nim i puść',keys:['THROW'],hold:true,gap:190,tip:'Trzymaj szarfę. Puść, gdy leci tam, gdzie ma wylądować.',ok:e=>e.t==='fling'&&e.a===0},
  {t:'Złap obręcz i puść',keys:['THROW'],hold:true,up:true,gap:380,tip:'Trzymaj kierunek w górę i szarfę. Złapie obręcz nad tobą.',ok:e=>e.t==='letgo'&&e.a===0},
  {t:'Trzy ciosy w rytmie',keys:['HIT','HIT','HIT'],tip:'Naciskaj w rytmie ciosów, nie jak najszybciej.',ok:e=>mine(e,'hook','finish')},
  {t:'Mocny na koniec serii',keys:['HIT','HIT','HEAVY'],tip:'Obrotówka wyrzuca rywala w górę.',ok:e=>mine(e,'spin','finish')},
  {t:'Wybij, dogoń, dobij',keys:['HEAVY','GUARD','HIT'],tip:'Po wybiciu Unik sam niesie cię za rywalem.',ok:e=>mine(e,'air','air2')},
  {t:'Spadnij z góry',keys:['JUMP','HEAVY'],gap:40,tip:'W powietrzu Mocny wbija w ziemię.',ok:e=>mine(e,'slam')},
  {t:'Chwyć z bliska',keys:['THROW'],gap:50,tip:'Chwyt łapie nawet kogoś, kto się zasłania.',ok:e=>e.t==='grip'&&e.a===0},
  {t:'Odbij jego cios',keys:['GUARD'],gap:60,tip:'Gdy zobaczysz !, puść kierunek i naciśnij Unik.',ok:e=>e.t==='parry'&&e.a===0,hits:true},
  {t:'Odpowiedz kontrą',keys:['GUARD','HIT'],gap:60,tip:'Po paradzie albo idealnym uniku rywal się chwieje. Uderz od razu.',ok:e=>e.t==='counter'&&e.a===0,hits:true},
  {t:'Wyląduj na nogach',keys:['JUMP'],gap:60,tip:'Gdy lecisz po ciosie, naciśnij Skok. Odzyskasz równowagę w powietrzu.',ok:e=>e.t==='tech'&&e.a===0,hits:true},
  {t:'Odpal Furię',keys:['FURY'],gap:80,tip:'Pasek jest pełny. Podejdź blisko.',ok:e=>e.t==='scene'&&e.a===0,rage:true},
  {t:'Wyrwij się Furią',keys:['FURY'],gap:60,tip:'Pełny pasek ratuje też w środku bicia. Naciśnij Furię, gdy obrywasz.',ok:e=>e.t==='burst'&&e.a===0,rage:true,hits:true}
 ]
 // Only the buttons met so far are on the screen.
 const met=()=>new Set(['HIT',...lessons.slice(0,at+1).flatMap(q=>q.keys)])
 // Which button comes next, judged by what the body is doing.
 function next(s){
  const q=lessons[at],p=s.players[0],o=s.players[1];if(!q||done||!p||!o)return ''
  const k=p.act?.k
  if(q.keys[0]==='THROW'&&q.keys[1])return o.stun>6&&Math.abs(o.x-p.x)<110?'HIT':'THROW'
  if(q.keys[0]==='JUMP'&&q.keys[1])return p.ground<0?'HEAVY':'JUMP'
  if(q.keys[0]==='HEAVY')return p.chase>=0||p.ground<0&&o.stun?'HIT':o.ground<0&&o.stun?'GUARD':'HEAVY'
  if(q.hits&&q.keys[1])return o.warn>0?'GUARD':p.ripe>0?'HIT':''
  if(q.keys[1]==='HIT')return k==='jab2'?q.keys[2]:'HIT'
  if(q.keys[0]==='JUMP'||q.keys[0]==='FURY'&&q.hits)return {[Brawl.bits.JUMP]:'JUMP',[Brawl.bits.FURY]:'FURY'}[Brawl.escape(p)]===q.keys[0]?q.keys[0]:''
  if(q.hits)return o.warn>0?'GUARD':''
  return q.keys[0]
 }
 let at=-1,done=0,stuck=0,pulled=-1e9
 const start=()=>{at=0;done=0;stuck=0}
 const stop=()=>{at=-1}
 const lesson=()=>lessons[at]
 function saw(e){
  // A lesson about two things is not passed with the second one alone: whoever only hits is reminded of the scarf.
  if(e.t==='reel'&&e.a===0)pulled=e.at;else if(lessons[at]?.after&&!done&&e.t==='hit'&&e.a===0&&!lessons[at].ok(e))stuck=Math.max(stuck,421)
  if(at>=0&&at<lessons.length&&!done&&lessons[at].ok(e))done=1
 }
 // Called once per tick. Returns true at the moment the whole school is finished.
 function tick(s){
  const q=lessons[at]
  if(!q)return false
  stuck++
  if(q.rage&&!s.scene&&!s.players[0].act)s.players[0].rage=100
  if(!done||s.scene||++done<70)return false
  done=0;stuck=0;at++
  return at===lessons.length
 }
 // It also walks to where the lesson works, so nobody has to measure steps.
 function keep(p,d,gap){
  const {LEFT,RIGHT}=Brawl.bits,far=Math.abs(d)
  if(far>gap+50)return d>0?RIGHT:LEFT
  if(gap>100&&far<gap-50&&p.x>190&&p.x<1090)return d>0?LEFT:RIGHT
  return 0
 }
 // The dummy only fights back while the parry is being taught.
 function dummy(s,id){
  const {LEFT,RIGHT,HEAVY}=Brawl.bits,p=Brawl.get(s,id),o=s.players[0]
  const q=lessons[at],d=o&&p?o.x-p.x:0
  if(!q?.hits||done||!p||!o||p.stun||p.down){if(p)p.warn=0;return p&&o&&q&&!done&&!p.stun&&!p.down&&p.held<0&&!o.act?keep(p,d,q.gap||70):0}
  if(Math.abs(d)>66)return d>0?RIGHT:LEFT
  // The mark appears about a quarter of a second before the press has to come.
  // Whoever answers the mark, early or late, has parried: the exact moment is learnt later.
  if(q.keys[0]==='GUARD')o.st.parry=26;const beat=s.time%130;p.warn=beat>=116?130-beat:0;p.f=d>0?1:-1
  return beat<2?HEAVY:0
 }
 return {roof:18,yard:Arenas.maps.findIndex(m=>m.yard),met,next,stuck:()=>stuck>420,rivals,dev,stars,lessons,start,stop,lesson,saw,tick,dummy,at:()=>at,passed:()=>done>0,on:()=>at>=0&&at<lessons.length}
})()
