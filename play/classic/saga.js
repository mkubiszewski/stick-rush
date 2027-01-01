// Runs the campaign: chapters made of beats, people who fall, climb, walk and talk, moving floors, checkpoints and the save.
// Everything lives in the shared state, so a guest online sees the same scene. How to write a chapter: docs/CHAPTERS.md
const Saga=(()=>{
 const node=typeof module!=='undefined'
 const brawl=typeof Brawl!=='undefined'?Brawl:require('./brawl.js')
 const arenas=typeof Arenas!=='undefined'?Arenas:require('./brawl-maps.js')
 const gear=typeof Gear!=='undefined'?Gear:require('./brawl-gear.js')
 const cast=typeof SagaCast!=='undefined'?SagaCast:require('./saga-cast.js')
 const minds=typeof SagaMinds!=='undefined'?SagaMinds:require('./saga-minds.js')
 const {LEFT,RIGHT,UP,DOWN,JUMP,HIT,HEAVY,GUARD,THROW}=brawl.bits,{abs,sign,min,max,atan2,hypot,cos,sin,floor,ceil,round,PI}=Math
 const clamp=(v,a,b)=>max(a,min(b,v)),MAIN=600
 let kit
 const tales={},spots={}
 function add(c){
  c.foes??={};c.people??={};c.lines??={};c.tips??={}
  for(const [k,m] of Object.entries(c.maps)){
   const id=c.id+'.'+k
   arenas.maps.push({name:m.name||c.name,theme:0,sky:m.sky,night:m.night,w:m.w,level:9,spawn:[[150,590],[210,590]],solids:m.solids,saws:m.saws,hooks:m.hooks||[],id})
   spots[id]=arenas.maps.length-1
  }
  tales[c.id]=c
 }
 const heroes=s=>s.players.filter(p=>s.roster[p.id])
 const alive=s=>heroes(s).filter(p=>!p.dead)
 const rivals=s=>s.players.filter(p=>p.team===1&&!p.dead)
 const tale=s=>tales[s.world.at]
 const defOf=(s,k)=>tale(s)?.foes[k]||cast.foes[k]
 let now=null // The state being stepped; definitions depend on the chapter.
 const def=p=>defOf(now,p.kind)||{size:1,plans:[['jab1']],gap:170}
 const folk=(s,k)=>tale(s)?.people[k]||cast.people[k]
 // How somebody looks: colour, hat, name and arms. People first, then foes.
 function look(s,k){const q=folk(s,k);if(q)return {name:q[0],col:q[1],hat:q[2]};const d=defOf(s,k)||{};return {name:d.title||'',col:d.col||'#9aa58f',hat:d.hat||'',arms:d.arms}}
 // The hard way starts like the usual one, with a little more weight. From chapter 3 on it asks for what has been learned.
 const factor=s=>s.grade==='hard'&&stage(s)>1?cast.late:cast.grades[s.grade]||cast.grades.normal
 const far=(p,o)=>hypot(o.x-p.x,o.y-p.y)
 // Every defeat in the same place quietly softens it a little.
 const relief=s=>1-(s.grade==='hard'?.04:.07)*min(6,s.world.tries||0)
 function floorAt(s,x,from){
  let y=null
  for(const w of brawl.solids(s))if([0,1,3,4,5].includes(w.t)&&x>=w.x&&x<=w.x+w.w&&(from===undefined?w.y>450&&w.t!==1:w.y>=from)&&(y===null||w.y<y))y=w.y
  return y
 }
 // Where a fallen hero comes back: the last firm place, or the nearest one that is still there.
 // Somebody of the story who tumbles off is put back: scenes count on them. Walkers leaving on purpose and extras may go.
 const EXTRAS=['tlum','ekipa','gonia','miasto']
 function stray(s,p){
  const w=arenas.maps[s.map].w,me=heroes(s).find(q=>!q.dead);p.strays=(p.strays||0)+1
  if(!me||p.go&&(p.x<0||p.x>w)||EXTRAS.includes(p.tag)&&p.strays>2)return false
  const own=p.safe&&floorAt(s,p.safe[0]),[x,y]=own!==null&&own!==undefined?[p.safe[0],own]:me.safe||[me.x,MAIN]
  Object.assign(p,{x,y:y-1,vx:0,vy:0,stun:0,kd:0,down:0,act:null,burn:0,inv:60,ground:-1});return true
 }
 function perch(s,p){
  const [x,y]=p.safe||[p.x,MAIN],ok=X=>X>s.saga.l+20&&X<s.saga.r-20&&!(s.saga.wall&&X<s.saga.wall.x+140)
  for(let d=0;d<2600;d+=40)for(const X of d?[x+d,x-d]:[x]){const Y=ok(X)?floorAt(s,X,y-160)??floorAt(s,X):null;if(Y!==null&&Y<860)return [X,Y]}
  return null
 }
 const mind=minds({brawl,gear,bits:brawl.bits,def,alive,heroes,rivals,floorAt,factor,far,stage:s=>stage(s),recruit:(s,k,x,y)=>recruit(s,k,x,y),kit:()=>kit,
  // A chapter may bring moves of its own: moves:{name(t,p,q,foe,phase)} with q.age counting, true when finished.
  moveOf:(s,k)=>{const f=tale(s)?.moves?.[k];return f&&((s,p,a,q,foe)=>{p.f=q.lock?p.f:sign(foe.x-p.x)||p.f;return f(use(s),p,q,foe,a.phase)})}})

 const toys=(typeof SagaToys!=='undefined'?SagaToys:require('./saga-toys.js'))({alive,rivals,floorAt,gear,chest:p=>brawl.chest(p),get kit(){return kit}})

 // ---- The save. s.world is what gets written down, s.saga only lives as long as the visit.
 const fresh=()=>({v:3,at:'ch1',beat:'',f:{},hab:{},done:[],ends:[],hp:0,falls:0,tries:0,clock:0,back:null})
 const good=v=>v!==null&&typeof v==='object'
 // Anything a broken or foreign save could contain is refused here, before it reaches the game.
 function sound(k){
  const w=k?.world
  if(!good(w)||w.v!==3||!tales[w.at]||!good(w.f)||!good(w.hab)||!Array.isArray(w.done)||!Array.isArray(w.ends)||!Array.isArray(k.cards))return false
  if(w.beat&&!tales[w.at].beats[w.beat]?.map)return false
  if(w.back&&(!tales[w.back.at]||!good(w.back.f)))return false
  return ['hp','falls','tries','clock'].every(n=>Number.isFinite(w[n])&&w[n]>=0)&&k.cards.every(c=>Array.isArray(c)&&c.every(n=>gear.cards[n]))
 }
 // A save of the earlier campaign: worth keeping, impossible to continue.
 const older=k=>good(k?.world)&&(k.v||0)<3&&typeof k.world.at==='string'
 const progress=w=>round(100*w.done.filter(k=>cast.order.includes(k)).length/cast.order.length)
 const main=()=>cast.order.filter(k=>tales[k])
 const following=k=>{const l=main();return l[l.indexOf(k)+1]}
 // Which chapters may be opened from the map: done ones, the one in progress and side stories already heard of.
 function doors(w){
  const list=main().map(k=>({k,name:tales[k].name,done:w.done.includes(k),here:w.at===k,open:w.done.includes(k)||w.at===k||w.back?.at===k}))
  for(const k of cast.sides)if(tales[k])list.push({k,side:1,near:tales[k].near,name:tales[k].name,done:w.done.includes(k),here:w.at===k,open:!tales[k].open||!!tales[k].open(w)})
  return list
 }
 // A chapter opened from the map is a visit: afterwards the story goes on from the place it was left.
 function visit(s,k){
  const w=s.world
  if(!tales[k]||s.echo||!doors(w).some(d=>d.k===k&&d.open))return false
  if(w.back&&w.back.at===k)return home(s)
  if(k===w.at){w.beat='';begin(s);return true}
  w.back??={at:w.at,beat:w.beat,f:{...w.f},side:0}
  w.back.side=tales[k].side?1:0
  Object.assign(w,{at:k,beat:'',tries:0});begin(s);return true
 }
 // Side stories leave their mark, a remembered chapter leaves only what was found in it.
 function home(s){
  const w=s.world,b=w.back;if(!b)return false
  if(!b.side)w.f={...b.f,...Object.fromEntries(Object.entries(w.f).filter(([k])=>k.startsWith('find.')))}
  Object.assign(w,{at:b.at,beat:b.beat,back:null,tries:0});begin(s);return true
 }
 // After an ending the road may be walked again from any place, this time for real.
 function rewind(s,k){
  const w=s.world,l=main(),i=l.indexOf(k)
  if(!w.ends.length||i<0)return false
  Object.assign(w,{at:k,beat:'',back:null,tries:0,done:w.done.filter(q=>!l.includes(q)||l.indexOf(q)<i)});begin(s);return true
 }

 // ---- Entering a beat
 function begin(s){
  const w=s.world,c=tale(s)
  s.saga={b:null,on:false,l:0,r:0,haz:[],food:[],props:[],solids:[],ties:[],cones:[],uses:[],marks:[],time:0,n:0,say:null,cue:null,tip:'',tipAt:0,wall:null,wind:0,cam:null,veil:null,card:null,hush:0,tune:c.tune||c.id,mood:0,bpm:0,crew:1,fails:0}
  s.talk=s.menu=null;s.ending=''
  cold(s,c.beats[w.beat]?.map?w.beat:c.first,true)
 }
 function heal(s){
  s.players=s.roster.map((r,i)=>Object.assign(kit.body(s,r,i),{rage:s.saga.rage?.[i]??max(r.rage||0,0)}))
 }
 // Builds the whole scene from nothing. A defeat, a loaded game and a cut all come through here.
 function cold(s,k,first){
  const c=tale(s),b=c.beats[k],g=s.saga,at=b.at??150
  now=s
  g.rage=heroes(s).map(p=>p.rage)
  s.map=spots[c.id+'.'+b.map];s.blocks=kit.blocksOf(s);s.shots=[];s.items=[];s.scene=null;s.freeze=0;s.time=0
  Object.assign(g,{on:false,l:0,r:arenas.maps[s.map].w,haz:[],food:[],props:[],solids:[],ties:[],cones:[],uses:[],say:null,cue:null,tip:'',wall:null,wind:0,cam:null,hush:0,mood:0,bpm:0,crew:1,waiting:[],goal:null,keys:null,near:-1,palm:null,used:null,uses0:[],still:0,nosafe:0,why:''})
  const [x,y]=Array.isArray(at)?at:[at]
  heal(s);for(const id in s.pads)if(!s.roster[id])delete s.pads[id];else s.pads[id].tap=0
  b.set?.(use(s))
  s.players.forEach((p,i)=>{if(!s.roster[p.id])return;const X=clamp(x-i*46,30,g.r-30),Y=y??(floorAt(s,X)??MAIN);Object.assign(p,{x:X,y:Y-1,f:b.f||1,inv:max(p.inv,30),safe:[X,round(Y)]})})
  g.snap=(g.snap||0)+1
  enter(s,k)
 }
 function enter(s,k){
  const b=tale(s).beats[k],g=s.saga,w=s.world
  if(!b)throw Error('beat '+w.at+'.'+k)
  g.b={k,t:0};if(b.check||!w.beat&&b.map){w.beat=k;if(g.kept!==k){if(g.kept)w.tries=0;g.kept=k}save(s)}
  b.start?.(use(s),g.b)
 }
 function save(s){if(!s.echo)kit.emit(s,'save',0,0)}

 // ---- What a chapter works with. One object, pointed at the state of this tick.
 const t={}
 let use=s=>{t.s=s;t.g=s.saga;t.f=s.world.f;t.hab=s.world.hab;t.w=s.world;return t}
 Object.defineProperties(t,{
  p:{get:()=>alive(t.s)[0]||heroes(t.s)[0]},all:{get:()=>alive(t.s)},time:{get:()=>t.g.time},foes:{get:()=>rivals(t.s)},quiet:{get:()=>!t.g.say}
 })
 Object.assign(t,{
  rnd:()=>kit.rnd(t.s),clamp,
  // -- where the story goes
  go(k){const b=tale(t.s).beats[k];t.g.moved=1;if(b?.map&&spots[tale(t.s).id+'.'+b.map]!==t.s.map)return cold(t.s,k);enter(t.s,k)},
  cut(k,col){if(!t.g.veil)t.g.veil={to:k,t:0,col};t.g.moved=1},
  fail(line){if(t.g.veil)return;t.g.fails++;t.s.world.tries++;t.g.moved=1;t.g.veil={to:t.s.world.beat||tale(t.s).first,t:0,again:1,line}},
  end(k){if(t.g.veil)return;t.g.moved=1;t.g.veil={end:1,k:k||'',t:0}},
  save(){save(t.s)},flag(k,v=1){t.f[k]=v;save(t.s)},
  // -- words
  say(k,who,now){utter(t.s,k,who===undefined?-1:typeof who==='object'?who?.id??-1:t.who(who)?.id??-1,now)},
  mute(){t.g.say=null;t.g.waiting=[]},
  talk(k){speak(t.s,k)},
  ask(k,items){t.s.menu={k:'ask',title:k,at:0,age:0,items};t.s.phase='menu';t.g.answer=null;t.hold()},
  answer(){const a=t.g.answer;t.g.answer=null;return a},
  tip(k,ms=420){t.g.tip=k;t.g.tipAt=t.g.time+ms},
  card(a,b=''){t.g.card={a,b,at:t.g.time}},
  cue(k){t.g.cue=k||null},goal(x){t.g.goal=x??null},keys(...k){t.g.keys=k.length?k:null},
  // -- people
  foe(k,x,y,o={}){return recruit(t.s,k,x,y??(floorAt(t.s,x)??MAIN)-2,o)},
  wave(list,o={}){const g=t.g,[l,r]=g.on?[g.l,g.r]:[max(0,t.p.x-520),min(g.r,t.p.x+520)];return list.map((k,i)=>{const d=o.side||(i%2?-1:1),x=d>0?r-60-(i>>1)*80:l+60+(i>>1)*80;return recruit(t.s,k,x,o.drop?(floorAt(t.s,x)??MAIN)-420:(floorAt(t.s,x)??MAIN)-2,o)})},
  npc(k,x,y,o={}){return person(t.s,k,x,y??floorAt(t.s,x)??MAIN,o)},
  who(k){return t.s.players.find(p=>typeof k==='number'?p.id===k:(p.tag===k||p.kind===k)&&!p.dead)},
  walk(p,x,v,f){if(p)p.go={x,v:v||0,f:f||0}},at:(p,x,r=16)=>!!p&&abs(p.x-x)<r,face(p,d){if(p)p.f=typeof d==='object'?(sign(d.x-p.x)||p.f):d},
  pose(p,k){if(p)p.pose=k||''},
  gone(p){if(!p)return;t.s.players=t.s.players.filter(o=>o!==p);delete t.s.pads[p.id]},
  fall(k,x,y,o={}){return person(t.s,k,x,y,{...o,part:{st:'fall',reach:o.reach??1,v:o.v??2.7,vx:o.vx||0,to:o.to??960,a:0}})},
  ladder(k,x,y,o={}){return person(t.s,k,x,y,{...o,part:{st:'climb',reach:o.reach??-1,v:o.v??.55,vx:0,to:o.to??y+260,a:0}})},
  drop1(p,o={}){if(p)p.part={st:'fall',reach:1,v:2.7,vx:0,to:960,a:0,...o}},
  // -- things
  put(k,x,y,o={}){const q={id:++t.g.n,k,x,y:y??floorAt(t.s,x)??MAIN,...o};t.g.props.push(q);return q},
  prop:id=>t.g.props.find(q=>q.id===id),props:k=>t.g.props.filter(q=>q.k===k),
  take(id){t.g.props=t.g.props.filter(q=>q.id!==(typeof id==='object'?id?.id:id))},
  got:id=>t.g.props.some(q=>q.id===(typeof id==='object'?id?.id:id)&&q.got===t.s.tick),
  use(x,label,y,r=60){t.g.uses.push({x,label,y:y??floorAt(t.s,x)??MAIN,r});const u=t.g.used;return !!u&&u.x===x&&u.label===label&&(t.g.by=u.by,true)},
  // -- floors
  solid(x,y,w,h=16,k=1,o={}){const q={id:++t.g.n,x,y,w,h,t:k,dx:0,dy:0,...o};t.g.solids.push(q);return q},
  floor:id=>t.g.solids.find(q=>q.id===id),
  move(q,x,y){if(!q)return;q.dx=(q.dx||0)+x-q.x;q.dy=(q.dy||0)+y-q.y;q.x=x;q.y=y},
  lift(id){t.g.solids=t.g.solids.filter(q=>q.id!==(typeof id==='object'?id?.id:id))},
  hide(i){t.s.blocks[i]=0},show(i){t.s.blocks[i]=kit.blocksOf(t.s)[i]},shown:i=>t.s.blocks[i]>0,
  y:(x,from)=>floorAt(t.s,x,from),
  // -- the ring of a fight, the camera, the air
  lock(l,r){Object.assign(t.g,{on:true,l,r})},free(){Object.assign(t.g,{on:false,l:0,r:arenas.maps[t.s.map].w})},
  cam(q){t.g.cam=q||null},hush(v=1){t.g.hush=v},tune(k){t.g.tune=k},mood(v){t.g.mood=v},wind(v=0){t.g.wind=v},crew(n){t.g.crew=n},
  shake(n=6){kit.emit(t.s,'shake',t.p.x,t.p.y,{n})},
  // -- the scarf between two people
  tie(a,b,len=230){t.untie();t.g.ties.push({a:a.id,b:b.id,len})},untie(){t.g.ties=[]},
  offer(p){if(!p||p.dead)return 0;p.open=t.g.time;return t.g.palm?.to===p.id?t.g.palm.n:0},
  give(p,on=1){if(p)p.give=on?1:0},took(p){return !!p&&p.took===t.s.tick},
  // -- being seen
  cone(id,x,y,a,len=360,half=.32){const q=t.g.cones.find(q=>q.id===id);if(q)Object.assign(q,{x,y,a,len,half});else t.g.cones.push({id,x,y,a,len,half,n:0})},
  seen:id=>t.g.cones.find(q=>q.id===id)?.n||0,uncone(id){t.g.cones=id===undefined?[]:t.g.cones.filter(q=>q.id!==id)},
  // -- rhythm, dangers, events
  pulse(bpm){t.g.bpm=bpm;const v=t.g.time*bpm/3600,n=floor(v),k=v-n;return {n,k,on:k<.24||k>.82}},
  wall(o){t.g.wall=o||null;return t.g.wall},threat(h){mind.threat(t.s,null,{y:MAIN-60,h:60,w:80,warn:45,live:10,dmg:12,k:'mark',x:0,...h})},drop(k,x,warn=48,dmg=14){mind.drop(t.s,k,x,warn,dmg,null)},
  push(p,vx,vy=0){if(!p)return;p.vx=vx;if(vy){p.vy=vy;p.ground=-1;p.y-=2}},
  hold(){for(const p of alive(t.s))Object.assign(p,{vx:0,run:0,guard:0,act:null,dash:0,chase:-1})},
  now:(k,f)=>t.s.fx.find(e=>e.t===k&&e.at===t.s.tick&&(!f||f(e))),
  near:(p,x,r=80)=>!!p&&abs((typeof x==='object'?x?.x??1e9:x)-p.x)<r&&(typeof x!=='object'||abs(x.y-p.y)<120),
  emit(k,x,y,o){kit.emit(t.s,k,x,y,o||{})},
  heal(k=1){for(const p of alive(t.s))p.hp=min(p.max,p.hp+p.max*k)},
  beat(p,by){kit.perish(t.s,p,by||'other')},hurt:(o,h)=>kit.hurt(t.s,o,{by:-1,dmg:10,kx:0,ky:-6,stun:24,kind:'boom',x:o.x,pierce:true,...h})
 })

 // ---- Bodies
 function recruit(s,kind,x,y,o={}){
  const d=defOf(s,kind),[,hard,tough]=[0,factor(s)[1],factor(s)[2]],st=gear.base(),crowd=alive(s).length>1?1.35:1
  const hp=(o.hp||d.hp)*(d.ally?1:tough*crowd*relief(s)),dmg=d.ally?1:d.dmg*hard*(1+relief(s))/2*[1,1,1,1.25,1.25,1.4,1.4,1.4,1.4][max(0,stage(s))]
  Object.assign(st,{hp,size:d.size,speed:d.speed,melee:dmg,dmg,kb:d.boss?1.1:.9})
  const p=kit.person(s.next++,o.team??(d.ally?0:1),x,y,st)
  Object.assign(p,{kind,boss:!!d.boss,named:d.boss?1:0,inv:o.inv??26,f:o.f||(x<(alive(s)[0]?.x??0)?1:-1),warn:0,broken:0,hide:0,go:null,ai:{mode:'idle',t:(o.wait??40)+kit.rnd(s)*40|0,phase:0,n:0}})
  if(d.poise)p.poise=p.poiseMax=o.poise??d.poise
  for(const k of ['meek','sees','tag','npc','pose'])if(o[k]!==undefined)p[k]=o[k]
  s.players.push(p);s.pads[p.id]={b:0,tap:0,a:null}
  if(d.boss&&!o.quiet)kit.emit(s,'name',x,y,{k:kind})
  return p
 }
 function person(s,kind,x,y,o={}){
  const q=folk(s,kind)||defOf(s,kind)||[],st=gear.base()
  st.size=o.size||(Array.isArray(q)?q[3]:q.size)||1;st.speed=o.speed||.8
  const p=kit.person(s.next++,0,x,y,st)
  Object.assign(p,{kind,npc:1,warn:0,f:o.f||1,go:null,pose:o.pose||'',ai:{mode:'idle',t:0,phase:0,n:0}})
  if(q[4])p.look=q[4]
  for(const k of ['part','tag','hold','luggage','shoes','hide','flat'])if(o[k]!==undefined)p[k]=o[k]
  s.players.push(p);s.pads[p.id]={b:0,tap:0,a:null}
  return p
 }
 // Somebody in the air or on a ladder. Slow enough to be caught, quick enough to matter.
 const loose=q=>q.part&&(q.part.st==='fall'||q.part.st==='climb')
 function part(s,p){
  const q=p.part;q.a++
  if(q.st==='safe'||q.st==='down')return false
  p.ground=-1;p.vx=p.vy=0
  if(q.st==='fall'){p.x+=q.vx;p.y+=min(q.v,.8+q.a*.12);if(p.y>q.to){q.st='lost';p.hide=1;kit.emit(s,'splash',p.x,min(p.y,720),{a:p.id})}}
  if(q.st==='climb'){if(!q.stop)p.y+=q.v;if(p.y>=q.to){q.st='down';p.y=q.to;p.ground=0}}
  if(q.st==='down'||q.st==='lost')return true
  if(q.st==='reel')haul(s,p,q)
  return true
 }
 function haul(s,p,q){
  const o=s.players.find(h=>h.id===q.by);q.r=(q.r||0)+1
  if(!o)return void(q.st='fall')
  const k=min(1,q.r/18),e=k*k*(3-2*k),side=q.x>=o.x?-1:1,X=o.x+side*62,Y=floorAt(s,X,o.y-90)??o.y
  p.x=q.x+(X-q.x)*e;p.y=q.y+(Y-q.y)*e-sin(k*PI)*70;p.f=-side
  o.tie=p.id;o.tied=3;if(o.ground>=0)o.vx*=.6
  if(k<1)return
  q.st='safe';p.y=Y;p.vy=0;o.tie=-1;kit.emit(s,'catch',p.x,p.y-30,{a:o.id,b:p.id,n:q.late||0});kit.emit(s,'land',p.x,p.y,{a:p.id})
 }

 // ---- The scarf asks the story first: people in the air, then things that can be pulled.
 const reach=p=>345*p.st.reach
 function aim(s,p){
  if(s.pads[p.id].a!==null)return null
  const y=brawl.chest(p)
  const q=s.players.filter(o=>loose(o)&&!o.hide&&hypot(o.x-p.x,o.y-p.y)<reach(p)+130&&((o.x-p.x)*p.f>-150)).sort((a,b)=>far(p,a)-far(p,b))[0]
  if(q){const d=hypot(q.x-p.x,q.y-y)/34+7;return atan2(q.y-q.h*.5+(q.part.st==='fall'?q.part.v:q.part.v*.6)*d-y,q.x+(q.part.vx||0)*d-p.x)}
  if(rivals(s).some(o=>far(p,o)<260&&(o.x-p.x)*p.f>0&&!o.meek))return null
  const o=s.saga.props.filter((o,_,all)=>o.silk&&!o.got&&!(o.toy&&all.some(q=>q.silk&&!q.toy&&!q.got&&hypot(q.x-p.x,q.y-p.y)<reach(p)))&&hypot(o.x-p.x,o.y-p.y)<reach(p)&&(o.x-p.x)*p.f>-40).sort((a,b)=>far(p,a)-far(p,b))[0]
  return o?atan2(o.y-(o.high??18)-y,o.x-p.x):null
 }
 function grasp(s,p,a){
  if(s.echo)return false
  const [x,y]=a.tip
  const o=s.players.find(o=>loose(o)&&!o.hide&&abs(o.x-x)<o.w+34&&y>o.y-o.h-34&&y<o.y+34)
  if(o){
   const w=s.world,first=o.part.st==='climb'
   Object.assign(o.part,{was:o.part.st,st:'reel',by:p.id,x:o.x,y:o.y,r:0,late:o.part.a})
   w.hab.catches=(w.hab.catches||0)+1;p.act=null;p.link=0
   kit.emit(s,'snag',o.x,o.y-30,{a:p.id,b:o.id,n:first?1:0});s.freeze=max(s.freeze,4);return true
  }
  const q=s.saga.props.find(o=>o.silk&&!o.got&&abs(o.x-x)<(o.w||30)+18&&abs(o.y-(o.high??18)-y)<(o.h||30)+22)
  if(!q)return false
  if(!q.keep)q.got=s.tick+1;else q.got=0;q.tug=s.tick;a.back=1;kit.emit(s,'grip',q.x,q.y-18,{a:p.id,k:q.k});return false
 }

 // ---- Before the bodies move: uses, the open palm, a held out end, then everybody's mind.
 function before(s){
  now=s
  const g=s.saga
  if(g.veil||g.still)for(const p of heroes(s)){const q=s.pads[p.id];if(q){q.b=q.tap=0}}
  if(!s.echo){habits(s);touch(s);palms(s)}
  if(rivals(s).length)mind.remember(s)
  for(const p of [...s.players])if(p.kind&&!p.dead)drive(s,p)
 }
 function drive(s,p){
  if(p.part&&p.part.st!=='safe'&&p.part.st!=='down')return
  if(covered(p))return
  if(!p.npc)return mind.think(s,p)
  if(p.go)mind.travel(s,p);else mind.rest(s,p)
 }
 const useful=(s,p)=>{
  const g=s.saga
  if(p.dead||p.ground<0||g.veil||g.still||rivals(s).some(o=>!o.meek&&!o.npc&&far(o,p)<(g.on?1e4:260)))return null
  return (g.uses0||[]).filter(q=>abs(q.x-p.x)<q.r&&abs(q.y-p.y)<70).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0]||null
 }
 function touch(s){
  const g=s.saga;g.used=null
  for(const p of alive(s)){
   const pad=s.pads[p.id],q=pad.tap&HIT&&useful(s,p);if(!q)continue
   pad.tap&=~HIT;p.act=null;p.want=0;g.used={x:q.x,label:q.label,by:p.id};kit.emit(s,'use',q.x,q.y-40,{a:p.id});return
  }
 }
 // Standing still beside a friend, a held scarf is an open hand and not a throw.
 function palms(s){
  const g=s.saga;let any=null;g.near=-1
  for(const p of alive(s)){
   const pad=s.pads[p.id],gift=pad.tap&THROW&&s.players.find(o=>o.give&&!o.dead&&abs(o.x-p.x)<130&&abs(o.y-p.y)<150)
   if(gift){pad.tap&=~THROW;gift.took=s.tick;gift.give=0;kit.emit(s,'took',gift.x,gift.y-40,{a:p.id,b:gift.id});continue}
   if(p.ground<0||p.act||p.stun)continue
   const o=s.players.find(o=>o.npc&&!o.dead&&o.open>=g.time-1&&abs(o.x-p.x)<(o.wide||105)&&abs(o.y-p.y)<(o.wide||105))
   if(!o)continue
   // Whoever reaches out while still walking stops first; an open hand is never a throw by accident.
   if(!(pad.b&THROW)){if(abs(p.vx)<=1.2)g.near=o.id;continue}
   g.near=o.id;p.vx=0
   pad.tap&=~THROW;p.f=sign(o.x-p.x)||p.f;p.palm=2
   any={to:o.id,n:g.palm?.to===o.id?g.palm.n+1:1,by:p.id};if(any.n===1)kit.emit(s,'offer',p.x,p.y-40,{a:p.id,b:o.id})
  }
  g.palm=any
 }
 // Later opponents learn: three quick jabs in a row and the arms go up. A kick or the scarf opens them again.
 const LIGHT=/^(jab|hook$|knee$)/,stage=s=>cast.order.indexOf(tale(s).near||s.world.at)
 function wise(s,o,h,by){
  if(!by||!s.roster[by.id]||o.team!==1||o.npc||o.meek||o.broken||s.grade==='easy'||stage(s)<3)return false
  const light=h.melee&&LIGHT.test(h.kind||'')
  // On the hard way a raised hand finishes what it began: a light blow hurts but no longer stops it.
  if(s.grade==='hard'&&light&&o.ai?.mode==='warn'&&o.warn<=14){Object.assign(h,{stun:0,kx:0,ky:0,kd:0});return false}
  if(o.cover>0){if(light){Object.assign(by,{act:null,stun:max(by.stun,24),vx:-by.f*5});o.cover=min(o.cover,5);s.saga.why='cover';kit.emit(s,'block',o.x,brawl.chest(o),{a:o.id});return true}o.cover=o.guard=o.jabs=0;o.stun=max(o.stun,14);kit.emit(s,'crush',o.x,brawl.chest(o));return false}
  o.jabs=light?(s.time-(o.jabAt??-99)<80?(o.jabs||0)+1:1):0;o.jabAt=s.time
  if(o.jabs<3)return false
  o.jabs=0;o.cover=56;o.stun=0;o.act=null;o.guard=30;kit.emit(s,'block',o.x,brawl.chest(o),{a:o.id});return true
 }
 const covered=(p,q=p.cover)=>{if(!q)return false;p.cover--;p.guard=p.cover?30:0;p.act=null;p.vx*=.6;if(!p.cover&&p.ai)mind.answer(p);return true}
 // Small habits of whoever plays. Nobody is ever told; somebody may notice later.
 function habits(s){
  const h=s.world.hab
  for(const e of s.fx)if(e.at===s.tick-1){
   if(e.t==='fling'&&s.roster[e.a]){h.spins=(h.spins||0)+1}
   if(e.t==='whirl'&&s.roster[e.a]&&e.n)h.turns=(h.turns||0)+1
   if(e.t==='swing'&&s.roster[e.a]&&e.k&&e.k!=='throw'){h.moves??={};h.moves[e.k]=(h.moves[e.k]||0)+1}
   if(e.t==='ko'&&s.roster[e.b])h.kos=(h.kos||0)+1
  }
 }

 // ---- After the bodies moved
 function after(s){
  now=s
  const g=s.saga
  if(s.phase!=='fight'){fence(s);return}
  for(const p of s.players)if(p.npc&&p.ground>=0&&p.ground<500&&!p.part)p.safe=[round(p.x),round(p.y)]
  for(const p of alive(s))if(p.ground>=0&&p.ground<500&&[0,4].includes(kit.kindAt(p.ground))&&!g.nosafe)p.safe=[round(p.x),round(p.y)]
  if(g.wind)for(const p of alive(s))if(!p.guard&&p.act?.k!=='swing')p.vx+=g.wind*(p.ground<0?1.5:1)
  bonds(s);fence(s);pantry(s);mind.hazards(s);mind.chase(s);watch(s)
  for(const p of s.players)if(p.palm)p.palm--
  // Bodies leave the list once the view has picked them up.
  s.players=s.players.filter(p=>!p.kind||!p.dead||(p.gone=(p.gone||0)+1)<20)
  for(const id in s.pads)if(!s.players.some(p=>p.id===+id)&&!s.roster[id])delete s.pads[id]
  if(s.echo){g.time++;return} // A guest only guesses movement, the host decides where the story goes.
  if(!mourn(s))return
  toys.step(s);flow(s)
 }
 function flow(s){
  const g=s.saga,b=g.b
  g.time++;s.world.clock++
  voice(s)
  for(const q of g.solids)q.dx=q.dy=0
  g.uses=[]
  if(g.veil)return curtain(s)
  const f=tale(s).beats[b.k];b.t++;g.moved=0
  f.step?.(use(s),b)
  g.used=null
  g.uses0=g.uses
 }
 // Everything goes dark for a moment and comes back as another scene.
 function curtain(s){
  const g=s.saga,v=g.veil;g.uses0=[]
  // The last words of a scene are read in the light.
  const cap=(s.world.hab.skips||0)>=3?150:260
  if(!v.t&&!v.again&&unheard(s)&&(v.hold=(v.hold||0)+1)<cap)return
  v.t++
  if(v.t<(v.again?40:30))return
  if(v.end)return close(s,v.k)
  if(v.t>(v.again?40:30)){if(v.t>=(v.again?64:58))g.veil=null;return}
  const keep=v;cold(s,v.to);g.veil=keep
 }
 function close(s,k){
  const w=s.world,at=w.at,c=tales[at]
  s.saga.veil=null
  if(!w.done.includes(at))w.done.push(at)
  if(w.back)return home(s)
  if(k){if(!w.ends.includes(k))w.ends.push(k);w.last=k;s.ending=k;w.beat='';save(s);return kit.finale(s)}
  const to=following(at);if(!to){w.beat='';save(s);return begin(s)}
  Object.assign(w,{at:to,beat:'',tries:0});save(s)
  if(c.knot===false)return begin(s)
  s.saga.veil={t:30,to:'',shut:1};kit.offer(s)
 }
 function resume(s){s.phase='fight';s.picks=[];begin(s);s.saga.veil={t:41,again:0}}

 // ---- Two bodies on one scarf. Whoever stands firm is the anchor.
 function bonds(s){
  for(const q of s.saga.ties){
   const a=s.players.find(p=>p.id===q.a),b=s.players.find(p=>p.id===q.b);if(!a||!b||a.dead||b.dead)continue
   a.tie=b.id;a.tied=3
   const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1,over=d-q.len;if(over<=0)continue
   const firm=p=>p.anchor?6:p.guard?5:p.ground>=0?1.4:.35,wa=firm(a),wb=firm(b),ka=wb/(wa+wb),ux=dx/d,uy=dy/d
   for(const [p,k,m] of [[a,ka,1],[b,1-ka,-1]]){
    p.x+=ux*over*k*m;if(p.ground<0||uy*m<0&&k>.55){p.y+=uy*over*k*m;if(p.ground>=0&&k>.55&&abs(uy)>.5)p.ground=-1}
    const v=(p.vx*ux+p.vy*uy)*m;if(v<0){p.vx-=ux*v*m*k;p.vy-=uy*v*m*k}
   }
  }
 }
 // Lamplight that looks for somebody. A wall in between hides.
 function watch(s){
  for(const c of s.saga.cones){
   const hit=alive(s).some(p=>{
    const dx=p.x-c.x,dy=p.y-p.h*.5-c.y,d=hypot(dx,dy)
    if(d>c.len||abs(atan2(sin(atan2(dy,dx)-c.a),cos(atan2(dy,dx)-c.a)))>c.half||p.shade)return false
    const list=brawl.solids(s).filter(q=>q.t===0||q.t===2);for(let i=1;i<12;i++){const x=c.x+dx*i/12,y=c.y+dy*i/12;if(list.some(q=>x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h))return false}
    return true
   })
   c.n=hit?min(200,c.n+1):max(0,c.n-2)
  }
 }

 // ---- Crates, food and the edges of the locked screen
 function pantry(s){
  const g=s.saga
  for(const e of s.fx)if(e.t==='crack'&&e.at===s.tick&&!g.bare&&kit.rnd(s)<.6)g.food.push({x:e.x,y:e.y,vy:-6,age:0})
  for(const f of g.food){
   f.age++
   const y=floorAt(s,f.x,f.y-20)??900
   f.vy+=.5;f.y=min(y,f.y+f.vy)
   const p=f.age>16&&alive(s).find(o=>o.hp<o.max&&abs(o.x-f.x)<38&&abs(o.y-f.y)<70)
   if(p){f.age=9999;p.hp=min(p.max,p.hp+p.max*.35);kit.emit(s,'eat',p.x,p.y-40,{a:p.id})}
  }
  g.food=g.food.filter(f=>f.age<3000&&f.y<880)
 }
 // A partner who stands still or lags far behind is brought along, so nobody stalls the road.
 function fetch(s,p,side){
  if(!s.pads[p.id]?.b)return
  const g=s.saga,q=alive(s).find(o=>o!==p&&(p.x-o.x)*side>1000)
  if(!q||q.part||p.part||!(p.ground>=0||p.safe))return
  const pulls=s.pads[q.id]?.b?75:14
  if(s.pads[q.id]?.b){
   const goal=g.goal
   const lead=goal!==null&&goal!==undefined?abs(p.x-goal)<=abs(q.x-goal):p.id===0
   if(!lead)return
  }
  g.pull=(g.pull||0)+1
  if(g.pull<pulls)return
  // Over a hole the partner lands where the leader last stood.
  const [x,y]=p.ground>=0?[p.x-side*50,p.y]:p.safe
  g.pull=0;Object.assign(q,{x,y:y-8,vx:0,vy:0,ground:-1,f:side,act:null});kit.emit(s,'snag',q.x,q.y-40,{a:p.id,b:q.id,n:1})
 }
 function fence(s){
  const g=s.saga,lead=alive(s);if(!lead.length)return
  const slow=min(...lead.map(p=>p.x)),fast=max(...lead.map(p=>p.x))
  if(fast-slow<=1000)g.pull=0
  for(const p of s.players){
   if(p.dead||p.npc||p.meek||p.car)continue
   const hero=!!s.roster[p.id]
   let l=g.l+p.w,r=g.r-p.w
   // Somebody who has put the controls down holds nobody back: they are fetched as soon as the other one stands.
   const idle=hero&&lead.some(o=>o!==p&&!s.pads[o.id]?.b&&abs(o.x-p.x)>1000)
   if(idle&&p.ground>=0)fetch(s,p,sign(p.x-lead.find(o=>o!==p).x))
   if(hero&&lead.length>1&&!idle){r=min(r,slow+1050);l=max(l,fast-1050)}
   if(p.x>=l&&p.x<=r)continue
   const side=p.x>r?1:-1
   p.x=clamp(p.x,l,r)
   if(hero)fetch(s,p,side)
   if(g.on&&p.stun&&!p.splat&&p.vx*side>7&&!p.poise){
    Object.assign(p,{splat:1,stick:12,kd:0,f:-side,vx:0,vy:0,hp:max(1,p.hp-6)});p.stun=max(p.stun,40);s.freeze=max(s.freeze,7)
    kit.emit(s,'splat',p.x+side*p.w,brawl.chest(p),{a:p.id,n:1,d:side})
   }else if(p.vx*side>0)p.vx=0
  }
 }

 // ---- Lines said over the play. They never stop it, one bubble at a time.
 const lines=(s,k)=>tale(s)?.lines[k]
 function voice(s){
  const g=s.saga,q=g.say,list=q&&lines(s,q.k)
  if(q&&!list)g.say=null
  const queue=g.waiting||(g.waiting=[]),first=queue[0];for(const l of queue)l.w++
  if(first&&(!g.say||told(s)&&(q.i===list.length-1||first.w>300))){g.say=queue.shift();return}
  if(!g.say||++q.t<=(cut(list[q.i][1])?12:44)+list[q.i][1].length*2.7)return
  q.t=0;if(++q.i>=list.length)g.say=null
 }
 // Nobody can follow a line that is gone before it has been read: this long it stays whatever happens next.
 const left=s=>{const q=s.saga.say,x=q&&lines(s,q.k)?.[q.i]?.[1];return x?max(0,ceil((cut(x)?8:20)+x.length*2.2-q.t)):0},told=s=>!left(s)
 const unheard=s=>{const g=s.saga,l=g.say&&lines(s,g.say.k);return !!(g.waiting?.length||l&&(g.say.i<l.length-1||!told(s)))}
 // Nobody finishes a line that breaks off: whoever speaks next comes in at once. A line that is only dots is a look, not words.
 const cut=x=>x.endsWith(' —'),hushed=x=>x==='…'
 // Whatever is said next waits until the last words have been read. Two may wait, a third one pushes out the older.
 function utter(s,k,by,now){
  const g=s.saga,q=g.say,list=q&&lines(s,q.k),line={k,i:0,t:0,by},queue=g.waiting||[]
  if(!now&&list&&q.k!==k&&(list.length>1||!told(s))){if(!queue.some(l=>l.k===k))g.waiting=[...queue,{...line,w:0}].slice(-2);return}
  // Asking again about the same thing moves the answer on instead of starting it over.
  if(!now&&list&&list.length>1&&q.k===k){if(q.t>10&&(q.t=0,++q.i>=list.length))g.say=null;return}
  if(!now&&q?.k===k&&!told(s))return
  g.waiting=[];g.say=line
 }
 // ---- Conversations stop the world: any main button moves on, Dodge skips.
 function speak(s,key){
  if(!lines(s,key))return
  const late=!told(s)&&left(s);s.talk={key,i:0,age:0,...late&&{wait:late}};s.phase='talk';s.menu=null;s.saga.waiting=[];if(!late)s.saga.say=null
  for(const id in s.pads)s.pads[id].tap=0
  for(const p of alive(s))Object.assign(p,{vx:0,guard:0,act:null,dash:0,chase:-1,run:0})
 }
 function next(s,skip){
  const q=s.talk
  if(!q||s.phase!=='talk'||!skip&&q.age<10)return
  if(skip)s.world.hab.skips=(s.world.hab.skips||0)+1
  if(!skip&&++q.i<lines(s,q.key).length){q.age=0;return}
  s.talk=null;s.phase='fight'
 }
 // Idle listeners nearby turn to face whoever speaks, keeping eye contact deterministic.
 function faceSpeaker(s,who){
  if(!who||who==='opis')return
  const sp=who==='ja'?alive(s)[0]:who==='ty'?alive(s)[1]||alive(s)[0]:s.players.find(p=>!p.dead&&!p.hide&&(p.kind===who||p.tag===who))
  if(!sp)return
  for(const p of s.players){
   if(p===sp||p.dead||p.hide||p.go||p.part||p.flat||p.pose==='sleep'||p.pose==='doze')continue
   if(abs(p.x-sp.x)<520&&abs(p.y-sp.y)<180&&abs(p.x-sp.x)>18)p.f=sign(sp.x-p.x)||p.f
  }
 }
 function talk(s){
  const q=s.talk,all=heroes(s).map(p=>s.pads[p.id]),robots=s.roster.every(r=>r.bot)
  q.age++
  const go=all.some(p=>p.tap&(HIT|HEAVY|JUMP)),skip=all.some(p=>p.tap&GUARD)
  // The remark that was in the air when the conversation began is read first. A button moves on.
  if(q.wait){q.age=0;if(s.saga.say)s.saga.say.t++;if(go||skip||robots)q.wait=1;if(!--q.wait)s.saga.say=null;if(!skip){for(const id in s.pads)s.pads[id].tap=0;return}}
  for(const id in s.pads)s.pads[id].tap=0
  const row=lines(s,q.key)[q.i],x=row[1]
  if(q.age===1)faceSpeaker(s,row[0])
  if(go||skip||robots&&q.age>12||hushed(x)&&q.age>84||cut(x)&&q.age>10+x.length*1.5)next(s,skip)
 }
 function menu(s){
  const m=s.menu
  if(++m.age<12){for(const id in s.pads)s.pads[id].tap=0;return}
  for(const p of heroes(s)){
   const pad=s.pads[p.id],n=m.items.length
   if(pad.tap&(LEFT|UP))m.at=(m.at+n-1)%n
   if(pad.tap&(RIGHT|DOWN))m.at=(m.at+1)%n
   if(pad.tap&(HIT|JUMP)){pad.tap=0;return choose(s,m.at)}
   pad.tap=0
  }
  if(s.roster.every(r=>r.bot)&&m.age>30)choose(s,min(s.robot||0,m.items.length-1))
 }
 function choose(s,n){
  const m=s.menu
  if(!m||s.phase!=='menu'||m.age<12||!m.items[n])return
  s.saga.answer=m.items[n][1];s.menu=null;s.phase='fight'
 }
 function wearied(s){if(--s.wait>0)return;const g=s.saga;s.phase='fight';g.veil=null;cold(s,s.world.beat||tale(s).first);g.veil={t:41}}
 // One of two may fall and come back. When nobody stands, the last checkpoint is built again.
 function mourn(s){
  if(alive(s).length){
   s.players.forEach((p,i)=>{
    if(!s.roster[p.id]||!p.dead)return
    p.back=(p.back||420)-1
    if(p.back>0)return
    const mate=alive(s)[0],q=kit.body(s,s.roster[p.id],p.id)
    Object.assign(q,{x:mate.x-40,y:mate.y-160,hp:q.max*.5,inv:80});s.players[i]=q
    kit.emit(s,'revive',q.x,q.y-40,{a:q.id})
   })
   return true
  }
  if(s.phase==='lost')return false
  const fell=heroes(s).some(p=>p.y>740)||s.fx.some(e=>e.t==='ko'&&s.roster[e.a]&&e.k==='void')
  if(!s.saga.why)s.saga.why=fell?'fall':rivals(s).some(p=>p.boss)?'boss':s.saga.haz.length?'haz':rivals(s).length>=3?'crowd':'guard'
  s.phase='lost';s.wait=110;s.world.falls++;s.world.tries++;s.saga.haz=[]
  return false
 }
 function open(s){kit.emit(s,'place',s.players[0].x,300,{k:s.world.at})}

 // ---- Attached to the simulation. The guest calls the same rules without the story.
 brawl.plug(k=>{kit=k;return {
  wear(){},begin,open,before,after,resume,fresh,perch,stray,wise,part,aim,grasp,wait:s=>s.world.beat||s.world.done.length?80:44,
  phase:s=>{now=s;s.phase==='talk'?talk(s):s.phase==='menu'?menu(s):wearied(s)},
  wound(s,o,d){if(s.roster[o.id])s.saga.hurt=(s.saga.hurt||0)+d},
  solids:s=>s.saga?.solids,
  map:s=>{const c=tales[s.world.at]||tales[main()[0]];if(!tales[s.world.at])Object.assign(s.world,{at:c.id,beat:''});return spots[c.id+'.'+(c.beats[s.world.beat]?.map||c.beats[c.first].map)]},
  // These cards make no sense when the road is long.
  bad:['Pożegnalny prezent','Zbrojownia','Kurnik','Klątwa mydła','Rykoszet','Dwa w cenie jednego','Gruby kaliber','Głębokie kieszenie','Szybki palec','Wybuchowy charakter','Samonaprowadzanie']
 }})
 const api={add,tales,spots,cast,look,lines,fresh,sound,older,progress,doors,visit,home,rewind,next,choose,floorAt,useful,t:s=>{now=s;return use(s)},heroes,alive,rivals,def:(s,p)=>defOf(s,p.kind)}
 if(node){
  module.exports=api
  const fs=require('node:fs'),dir=require('node:path').join(__dirname,'tale')
  if(fs.existsSync(dir))for(const f of fs.readdirSync(dir).sort())if(/^[a-z]+\d+\.js$/.test(f)&&(!process.env.TALE||process.env.TALE.split(',').includes(f.slice(0,-3))))require('./tale/'+f)
 }
 return api
})()
