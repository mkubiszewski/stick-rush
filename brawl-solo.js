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

 // ---- School. Each lesson names the buttons and waits until the move really lands.
 const mine=(e,...k)=>e.t==='hit'&&e.b===0&&k.includes(e.k)
 const lessons=[
  {t:'Podejdź i uderz',how:'ATAK',tip:'Każdy cios ładuje żółty pasek Furii.',ok:e=>mine(e,'jab1')},
  {t:'Sierpowy',how:'ATAK → ATAK → ATAK',tip:'Naciskaj w rytmie ciosów, nie jak najszybciej.',ok:e=>mine(e,'hook','finish')},
  {t:'Obrotówka',how:'ATAK → ATAK → MOCNY',tip:'Mocny na końcu serii wyrzuca rywala w górę.',ok:e=>mine(e,'spin','finish')},
  {t:'Wybicie',how:'MOCNY',tip:'Lecący rywal nie może się bronić.',ok:e=>mine(e,'launch')},
  {t:'Pościg',how:'MOCNY → UNIK → ATAK',tip:'Po wybiciu Unik sam niesie cię za rywalem.',ok:e=>mine(e,'air','air2')},
  {t:'Meteor',how:'SKOK → MOCNY',tip:'W powietrzu Mocny wbija rywala w ziemię.',ok:e=>mine(e,'slam')},
  {t:'Szarfa',how:'SZARFA z daleka',tip:'Odejdź o kilka kroków i stuknij. Rywal przyleci pod twoje pięści.',ok:e=>e.t==='reel'&&e.a===0},
  {t:'Karuzela',how:'przytrzymaj SZARFA i puść',tip:'Puść, gdy rywal leci w stronę, w którą chcesz go rzucić.',ok:e=>e.t==='fling'&&e.a===0},
  {t:'Rzut',how:'SZARFA z bliska',tip:'Chwyt łapie nawet kogoś, kto się zasłania.',ok:e=>e.t==='grip'&&e.a===0},
  {t:'Parada',how:'UNIK, gdy zobaczysz !',tip:'Manekin teraz bije. Puść kierunek i naciśnij Unik w chwili ciosu.',ok:e=>e.t==='parry'&&e.a===0,hits:true},
  {t:'Furia',how:'FURIA',tip:'Pasek jest pełny. Odpal ją blisko rywala.',ok:e=>e.t==='scene'&&e.a===0,rage:true}
 ]
 let at=-1,done=0
 const start=()=>{at=0;done=0}
 const stop=()=>{at=-1}
 const lesson=()=>lessons[at]
 function saw(e){if(at>=0&&at<lessons.length&&!done&&lessons[at].ok(e))done=1}
 // Called once per tick. Returns true at the moment the whole school is finished.
 function tick(s){
  const q=lessons[at]
  if(!q)return false
  if(q.rage&&!s.scene&&!s.players[0].act)s.players[0].rage=100
  if(!done||s.scene||++done<70)return false
  done=0;at++
  return at===lessons.length
 }
 // The dummy only fights back while the parry is being taught.
 function dummy(s,id){
  const {LEFT,RIGHT,HEAVY}=Brawl.bits,p=Brawl.get(s,id),o=s.players[0]
  if(!lessons[at]?.hits||done||!p||!o||p.stun||p.down){if(p)p.warn=0;return 0}
  const d=o.x-p.x
  if(Math.abs(d)>66)return d>0?RIGHT:LEFT
  // The mark appears about a quarter of a second before the press has to come.
  const beat=s.time%130;p.warn=beat>=116?130-beat:0;p.f=d>0?1:-1
  return beat<2?HEAVY:0
 }
 return {rivals,dev,stars,lessons,start,stop,lesson,saw,tick,dummy,at:()=>at,passed:()=>done>0,on:()=>at>=0&&at<lessons.length}
})()
