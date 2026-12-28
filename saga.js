// Open world on top of the fight: places, people, quests, zones, foes that take turns, telegraphed bosses, hazards.
// Everything lives in the shared state, so a guest online sees the same scene.
const Saga=(()=>{
 const brawl=typeof Brawl!=='undefined'?Brawl:require('./brawl.js')
 const data=typeof SagaData!=='undefined'?SagaData:require('./saga-data.js')
 const story=typeof SagaStory!=='undefined'?SagaStory:require('./saga-story.js')
 const more=typeof SagaMore!=='undefined'?SagaMore:require('./saga-more.js')
 const gear=typeof Gear!=='undefined'?Gear:require('./brawl-gear.js')
 const {LEFT,RIGHT,UP,DOWN,JUMP,HIT,HEAVY,GUARD,THROW}=brawl.bits,{abs,sign,min,max,atan2,hypot,sin,PI}=Math
 const clamp=(v,a,b)=>max(a,min(b,v))
 let kit
 const chapter=s=>data.places[s.world.at]
 const zone=s=>chapter(s).zones[s.saga.zone]
 const power=s=>1+.09*['kat','sokol','masz','kowal','wrona'].filter(k=>s.world.f[k]).length+.3*(s.world.plus||0)
 const heroes=s=>s.players.filter(p=>s.roster[p.id])
 const alive=s=>heroes(s).filter(p=>!p.dead)
 const rivals=s=>s.players.filter(p=>p.team===1&&!p.dead)
 const def=p=>data.foes[p.kind]
 const factor=s=>data.grades[s.grade]||data.grades.normal

 // ---- Places. s.world is what gets saved, s.saga only lives as long as the visit.
 const fresh=()=>({at:'wieczor',x:760,f:{},coins:0,xp:0,lvl:1,hp:0,lit:[],clock:0,trips:0,rank:{},plus:0,relics:[],worn:[],mate:'',job:'',ends:[]})
 // A second journey keeps the hero and wakes the world up stronger.
 const again=w=>({...fresh(),at:'pozar',x:0,coins:w.coins,xp:w.xp,lvl:w.lvl,hp:w.hp,plus:(w.plus||0)+1,relics:w.relics||[],worn:w.worn||[],ends:w.ends||[],f:{charms:w.f.charms||0,bought:w.f.bought||0}})
 // Anything a broken or foreign save could contain is refused here, before it reaches the game.
 const num=v=>Number.isFinite(v)&&v>=0
 const sound=k=>!!(k&&k.world&&data.places[k.world.at]&&k.world.f&&typeof k.world.f==='object'&&['coins','xp','lvl','hp','clock','trips'].every(n=>num(k.world[n]))&&Array.isArray(k.world.lit)&&['relics','worn'].every(n=>(k.world[n]||[]).every?.(r=>more.relics[r]))&&Array.isArray(k.cards)&&k.cards.every(c=>Array.isArray(c)&&c.every(n=>gear.cards[n])))
 const progress=w=>{const all=Object.entries(data.places).flatMap(([k,c])=>[...c.zones.map((_,i)=>k+'.'+i),...(c.things||[]).filter(t=>['shrine','chest'].includes(t.k)).map(t=>t.id)]);return Math.round(100*all.filter(k=>w.f[k]).length/all.length)}
 function begin(s){
  const c=chapter(s),w=s.world
  s.saga={zone:0,wave:-1,on:false,l:0,r:c.w,haz:[],food:[],tip:'',tipAt:0,wall:null,time:0,told:'',entry:s.players[0].x,npc:-1}
  // The last fight waits for whoever comes back after an ending.
  if(w.at==='szczyt'&&w.f.koniec)delete w.f['szczyt.0']
  s.talk=s.menu=null;w.rank??={};w.relics??=[];w.worn??=[];w.ends??=[];w.mate??='';w.job??=''
  for(const kind of c.allies?.(w)||[])recruit(s,kind,s.players[0].x-40-kit.rnd(s)*80,400)
  if(w.at==='wieczor')dusk(s)
  if(w.at==='epilog')curtain(s)
  if(!w.f.prolog)return
  company(s);post(s)
  // Cleared ground does not stay empty: small patrols walk it, more of them at night.
  const night=dark(w),n=c.foes?(c.zones.length?c.zones.filter((_,i)=>w.f[c.id+'.'+i]).length:0)+(night?1:0):0
  for(let i=0;i<n;i++){
   const x=300+kit.rnd(s)*(c.w-600)
   if(abs(x-s.players[0].x)<620||floorAt(s,x)===null||c.zones.some((z,j)=>!w.f[c.id+'.'+j]&&x>z.l-80&&x<z.r+80))continue
   for(let j=0;j<1+(kit.rnd(s)<.5);j++)recruit(s,c.foes[kit.rnd(s)*c.foes.length|0],x+j*50,floorAt(s,x)-4)
  }
  if(c.raid&&!s.saga.hunt&&w.trips-(w.f.raidAt||-3)>3&&kit.rnd(s)<.6){
   w.f.raidAt=w.trips;s.saga.raid=1
   for(let i=0;i<3;i++)recruit(s,i>1?'noz':'zbir',1150+i*90,590)
  }
 }
 // ---- A companion walks along everywhere except the ring, the summit and places where they already fight.
 const lonely=['krag','szczyt','pozar','wieczor','epilog']
 function company(s){
  const w=s.world,k=w.mate
  if(!k||!more.mates[k]?.[1](w)||lonely.includes(w.at)||s.players.some(p=>p.kind===k))return
  const p=recruit(s,k,s.players[0].x-60,400);p.st.melee=p.st.dmg=.42;s.saga.mate=p.id
 }
 function chat(s){
  const g=s.saga,p=g.mate>=0&&s.players.find(o=>o.id===g.mate),list=p&&more.barks[p.kind]
  if(!list||g.time%1500!==260)return
  const lines=list[g.time<300&&list[s.world.at]?s.world.at:'']
  kit.emit(s,'bark',p.x,p.y-p.h-40,{a:p.id,k:p.kind+'|'+(g.time<300&&list[s.world.at]?s.world.at:''),n:kit.rnd(s)*lines.length|0})
 }
 // ---- Jobs from the board: a named foe waits in a place that has been cleared before.
 function post(s){
  const w=s.world,j=more.job(w)
  if(!j||j.at!==w.at||j.night&&!dark(w))return
  s.saga.hunt=j.id
  j.kinds.forEach((k,i)=>{const p=recruit(s,k,j.x+i*90,(floorAt(s,j.x+i*90)??600)-4);p.job=1;if(j.rank)p.hp=p.max=p.max*(1+j.rank*.12)})
 }
 function hunt(s){
  const g=s.saga,j=more.job(s.world),list=s.players.filter(p=>p.job&&!p.dead)
  if(!j||g.on)return false
  if(g.hunt===1){
   if(list.length)return true
   Object.assign(g,{hunt:0,l:0,r:chapter(s).w,haz:[]});collect(s,j);return true
  }
  const p=list[0]
  if(!p||!alive(s).some(o=>far(o,p)<470))return false
  Object.assign(g,{hunt:1,l:max(0,j.x-640),r:min(chapter(s).w,j.x+640)})
  for(const o of rivals(s))if(!o.job)o.dead=true
  if(g.told!==j.id){g.told=j.id;speak(s,'j_'+j.id)}
  return true
 }
 function collect(s,j){
  const w=s.world,p=alive(s)[0]
  w.job='';w.tries=0;w.coins+=j.pay;kit.emit(s,'coin',p.x,p.y-60,{n:j.pay})
  if(j.id==='bez')w.f.bez=(w.f.bez||0)+1;else w.f['job.'+j.id]=1
  if(j.relic)earn(s,j.relic)
  for(const o of alive(s))o.hp=min(o.max,o.hp+o.max*.4)
  w.xp+=50;g0(s);speak(s,'j_'+j.id+'2');save(s)
 }
 const g0=s=>{s.world.x=s.saga.entry=alive(s)[0].x;kit.emit(s,'done',s.world.x,300,{k:'job'})}
 // ---- Relics
 function earn(s,id){
  const w=s.world
  if(w.relics.includes(id))return
  w.relics.push(id);if(w.worn.length<2){w.worn.push(id);refit(s)}
  kit.emit(s,'relic',alive(s)[0]?.x||0,300,{k:id})
 }
 function wear(s,t){for(const id of s.world.worn||[])more.relics[id]?.[3](t);t.hp=max(120,t.hp)}
 function refit(s){
  for(const p of heroes(s)){const k=p.hp/p.max;p.st=kit.statsOf(s,s.roster[p.id]);p.max=p.st.hp;p.hp=p.dead?p.hp:max(1,p.max*k)}
 }
 // ---- The road: sometimes somebody waits on arrival.
 function meet(s){
  const w=s.world,q=more.road.find(([k,when,at])=>!w.f['road.'+k]&&(!at||at.includes(w.at))&&when(w))
  if(!q||lonely.includes(w.at)||w.trips-(w.f.met||0)<3||kit.rnd(s)<.35)return false
  w.f['road.'+q[0]]=1;w.f.met=w.trips;speak(s,q[0]);return true
 }
 // Every defeat in the same fight quietly softens it a little.
 const relief=s=>1-(s.grade==='hard'?.04:.07)*min(6,s.world.tries||0)
 const dark=w=>w.clock%14400>8600
 function travel(s,to,x){
  const w=s.world,old=heroes(s)
  w.at=to;w.trips++
  s.round++;s.map=data.spots[to];s.shots=[];s.items=[];s.scene=null;s.freeze=0;s.time=0;s.phase='fight'
  s.blocks=kit.blocksOf(s)
  s.players=s.roster.map((r,i)=>{
   const q=kit.body(s,r,i),p=old[i]
   if(p)Object.assign(q,{hp:p.dead?q.max*.5:min(q.max,p.hp),rage:p.rage,gun:p.gun})
   return Object.assign(q,{x:clamp(x+i*46,60,data.places[to].w-60),inv:50,f:x<data.places[to].w/2?1:-1})
  })
  s.world.x=x
  for(const q of heroes(s))q.y=(floorAt(s,q.x)??560)-2
  if(to==='pozar')delete w.eve
  begin(s)
  if(to==='epilog')return save(s)
  kit.emit(s,'place',x,300,{k:to})
  const c=chapter(s)
  if(c.say&&!w.f['seen.'+to]){w.f['seen.'+to]=1;speak(s,c.say)}
  else if(s.saga.raid)speak(s,'napad')
  else if(w.f.prolog&&!s.saga.hunt)meet(s)
  save(s)
 }
 function save(s){kit.emit(s,'save',0,0)}
 function open(s){
  const at=s.world.at,first=!s.world.eve&&chapter(s).say
  if(s.world.eve||at==='epilog')return
  if(first&&(at==='wieczor'||!s.world.f['seen.'+at])){s.world.f['seen.'+at]=1;speak(s,first)}
  else if(s.saga.raid)speak(s,'napad')
  else kit.emit(s,'place',s.players[0].x,300,{k:s.world.at})
 }
 // Who or what stands close enough to use. Fights come first.
 const usable=s=>(chapter(s).things||[]).concat(chapter(s).lamp?[{id:'lamp',k:'lamp',x:chapter(s).lamp}]:[],s.saga.last?.ask?[{id:'deed',k:'deed',...s.saga.last.ask}]:[]).filter(q=>(!q.when||q.when(s.world))&&(q.k!=='mask'||s.saga.mask?.k==='wait')&&!((q.k==='shrine'||q.k==='chest'||q.k==='cat'||q.k==='beacon')&&s.world.f[q.id]))
 function atHand(s,p){
  if(s.saga.on||s.saga.hunt===1||p.ground<0||rivals(s).some(o=>far(o,p)<420))return null
  return usable(s).filter(q=>abs(q.x-p.x)<58&&abs((q.y??floorAt(s,q.x)??600)-p.y)<60).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0]||null
 }
 function touch(s){
  for(const p of alive(s)){
   const pad=s.pads[p.id],q=atHand(s,p)
   if(!q||!(pad.tap&HIT))continue
   // With nobody to fight nearby, using things wins over finishing a swing.
   pad.tap&=~HIT;p.act=null;p.want=0
   use(s,p,q);return
  }
 }
 function use(s,p,q){
  const w=s.world
  if(q.k==='door')return travel(s,q.to,q.tx)
  if(q.k==='mask')return lift(s,p)
  if(q.k==='deed'){s.saga.last.did=1;s.saga.last.by=p.id;return}
  if(q.k==='chest'){w.f[q.id]=1;w.coins+=45;kit.emit(s,'coin',q.x,(q.y??600)-30,{n:45});return save(s)}
  if(q.k==='lamp'){
   if(!w.lit.includes(w.at))w.lit.push(w.at)
   rest(s);w.x=q.x;save(s)
   s.menu={k:'lamp',at:0,age:0,items:[['Wracam na szlak','close'],...w.lit.filter(k=>k!==w.at).map(k=>[data.places[k].name,'go:'+k]),['Prześpij się do '+(dark(w)?'rana':'nocy'),'sleep'],...w.relics.length?[['Relikwie ('+w.worn.length+' z 2)','relics']]:[],...company0(w).length?[['Towarzysz: '+(more.mates[w.mate]?.[0]||'nikt'),'mates']]:[]]}
   s.phase='menu';return
  }
  if(q.k==='board'){
   const j=more.job(w)
   s.menu={k:'board',at:0,age:0,note:j?'Teraz: '+j.name+' · '+data.places[j.at].name+(j.night?' · tylko nocą':''):'',items:[...more.board(w).map(j=>[j.name+' · '+j.pay+' monet'+(j.relic?' i relikwia':'')+'. '+j.text,'job:'+j.id]),['Odejdź','close']]}
   s.phase='menu';return
  }
  if(q.k==='bell'){
   const t=(w.f.dzw||'')+q.n
   kit.emit(s,'bell',q.x,q.y-60,{n:q.n});w.f.dzw=t.length>2?'':t
   if(t.length>2){if(t==='312')w.f.dzwonki=1;speak(s,t==='312'?'dzwon1':'dzwon0')}
   return
  }
  if(q.k==='shrine'||q.k==='beacon')w.f[q.id]=1
  s.saga.who=q.id
  speak(s,q.talk(w))
 }
 const company0=w=>Object.entries(more.mates).filter(([,m])=>m[1](w)&&!w.f['twierdza.3'])
 function rest(s){
  for(const p of alive(s)){p.hp=p.max;p.burn=0}
  kit.emit(s,'eat',alive(s)[0].x,alive(s)[0].y-50,{a:alive(s)[0].id})
 }
 // ---- Menus and answers. The pad moves the mark, a click may answer directly.
 function wares(s){
  const w=s.world
  return [['Pełny posiłek','meal',15],['Trening: nowa karta','card',60+20*(w.f.bought||0)],['Talizman: +20 życia','charm',50+25*(w.f.charms||0)],['Broń z zaplecza','gun',25],['Nic, dzięki','close',0]].map(([t,k,c])=>[t+(c?' · '+c+' monet':''),k,c])
 }
 function menu(s){
  const m=s.menu
  if(++m.age<12){for(const id in s.pads)s.pads[id].tap=0;return}
  for(const p of heroes(s)){
   const pad=s.pads[p.id],n=m.items.length
   if(pad.tap&(LEFT|UP))m.at=(m.at+n-1)%n
   if(pad.tap&(RIGHT|DOWN))m.at=(m.at+1)%n
   if(pad.tap&GUARD)return choose(s,-1)
   if(pad.tap&(HIT|JUMP)){pad.tap=0;return choose(s,m.at)}
   pad.tap=0
  }
  if(s.roster.every(r=>r.bot)&&m.age>30)choose(s,m.k==='ask'?min(s.robot||0,m.items.length-1):-1)
 }
 function choose(s,n){
  const m=s.menu
  if(!m||s.phase!=='menu'||m.age<12)return
  if(m.k==='ask'){
   if(n<0)return
   s.menu=null;return speak(s,m.items[n][1])
  }
  const it=m.items[n]||['','close'],w=s.world
  if(it[2]>w.coins){m.poor=1;m.age=0;return}
  if(pack0(s,it[1]))return
  if(it[1].startsWith('go:')){const to=it[1].slice(3);s.menu=null;return travel(s,to,data.places[to].lamp+40)}
  if(it[1]==='sleep'){w.clock=dark(w)?w.clock+14400-w.clock%14400:w.clock-w.clock%14400+8700;s.menu=null;return travel(s,w.at,chapter(s).lamp+40)}
  w.coins-=it[2]||0
  if(it[1]==='meal')rest(s)
  if(it[1]==='charm'){w.f.charms=(w.f.charms||0)+1;tougher(s,20)}
  if(it[1]==='card'){w.f.bought=(w.f.bought||0)+1;w.f.karta=(w.f.karta||0)+1}
  if(it[1]==='gun'){const p=alive(s)[0];p.gun={k:gear.names[kit.rnd(s)*gear.names.length|0],n:12};kit.emit(s,'pick',p.x,p.y-80,{a:p.id,k:p.gun.k})}
  s.menu=null;s.phase='fight';save(s)
 }
 // Lists inside the lamp and the board. True when the menu stays open or has already closed itself.
 function pack0(s,k){
  const w=s.world,[a,id]=k.split(':'),list=(k,items)=>{s.menu={k,at:0,age:0,items:[...items,['Gotowe','close']]};return true}
  const relics=()=>list('relics',w.relics.map(r=>[(w.worn.includes(r)?'✓ ':'')+more.relics[r][2]+' '+more.relics[r][0]+': '+more.relics[r][1],'wear:'+r]))
  if(a==='relics')return relics()
  if(a==='wear'){
   w.worn=w.worn.includes(id)?w.worn.filter(r=>r!==id):[...w.worn,id].slice(-2)
   refit(s);const at=s.menu.at;relics();s.menu.at=at;return true
  }
  if(a==='mates')return list('mates',[['Idę bez nikogo','mate:'],...company0(w).map(([k,m])=>[(w.mate===k?'✓ ':'')+m[0],'mate:'+k])])
  if(a==='mate'){
   for(const p of s.players)if(p.id===s.saga.mate){p.dead=true;kit.emit(s,'smoke',p.x,p.y-30)}
   s.players=s.players.filter(p=>p.id!==s.saga.mate);s.saga.mate=-1;w.mate=id;company(s)
  }
  if(a==='job'){w.job=id;w.tries=0;s.saga.told='';if(!s.saga.hunt)post(s)}
  if(a!=='mate'&&a!=='job')return false
  s.menu=null;s.phase='fight';save(s);return true
 }
 function tougher(s,n){
  s.world.hp+=n
  for(const p of heroes(s)){p.max+=n;p.hp+=n;p.st.hp+=n}
  if(alive(s)[0])kit.emit(s,'grow',alive(s)[0].x,alive(s)[0].y-90,{n})
 }
 // Levels bring a card, but never in the middle of a fight.
 const need=lvl=>70+lvl*45
 function grow(s){
  const w=s.world
  if(s.saga.on||rivals(s).some(o=>far(o,alive(s)[0])<500)||s.saga.time<40)return
  if(w.f.karta)w.f.karta--
  else if(w.xp>=need(w.lvl)){w.xp-=need(w.lvl);w.lvl++}
  else return
  kit.offer(s)
 }
 function resume(s){
  s.phase='fight';s.picks=[]
  for(const p of heroes(s)){const old=p.max;p.st=kit.statsOf(s,s.roster[p.id]);p.max=p.st.hp;p.w=13*p.st.size;p.h=66*p.st.size;p.hp=min(p.max,p.hp+max(0,p.max-old)+20)}
  save(s)
 }
 function reward(s,p){
  const [x,c]=p.job?[0,0]:data.worth[p.kind]||(p.boss?[110,80]:[0,0])
  if(!x||p.paid)return
  p.paid=1;s.world.xp+=x;const n=s.world.worn.includes('sakwa')?Math.round(c*1.5):c;s.world.coins+=n
  kit.emit(s,'coin',p.x,p.y-40,{n})
 }
 function floorAt(s,x,from=0){
  const q=brawl.solids(s).filter(w=>[0,3,4,5].includes(w.t)&&!w.dy&&x>=w.x&&x<=w.x+w.w&&w.y>=from&&w.y>450).sort((a,b)=>a.y-b.y)[0]
  return q?q.y:null
 }
 function recruit(s,kind,x,y){
  const d=data.foes[kind],[,,tough]=factor(s),st=gear.base()
  const crowd=alive(s).length>1?1.35:1
  Object.assign(st,{hp:kind==='cien'?1:d.hp*(d.ally?1:tough*crowd*(d.boss?1+(power(s)-1)*.5:power(s))*relief(s)),size:d.size,speed:d.speed,melee:d.ally?1:d.dmg*factor(s)[1]*(1+relief(s))/2,dmg:d.ally?1:d.dmg*factor(s)[1]*(1+relief(s))/2,kb:d.boss?1.1:.9})
  const p=kit.person(s.next++,d.ally?0:1,x,y,st)
  Object.assign(p,{kind,boss:!!d.boss,inv:26,f:x<alive(s)[0]?.x?1:-1,warn:0,broken:0,hide:0,ai:{mode:'idle',t:40+kit.rnd(s)*50|0,phase:0,n:0}})
  if(d.poise)p.poise=p.poiseMax=d.poise
  if(d.last)p.revive=1
  s.players.push(p);s.pads[p.id]={b:0,tap:0,a:null}
  return p
 }
 const waves=(s,z)=>typeof z.waves==='function'?z.waves(s.world):z.waves
 const peaceful=s=>s.world.at==='przelecz'&&data.clues(s.world)>2&&!data.wrath(s.world)
 function enter(s,z,i){
  const g=s.saga
  Object.assign(g,{on:true,zone:i,l:z.l,r:z.r,wave:-1,pause:0})
  for(const p of rivals(s))p.dead=true
  const law=chapter(s).law;if(law&&!s.world.f['law.'+law]&&!z.boss&&(!z.tip||z.tip==='launch')){s.world.f['law.'+law]=1;hint(s,law)}else if(z.tip)hint(s,z.tip)
  if(z.chase)g.wall={x:z.l-420,v:z.chase*(s.grade==='easy'?.8:s.grade==='hard'?1.12:1)}
  const id=s.world.at+'.'+i,told=g.told===id
  g.told=id;g.hurt=0
  if(z.boss){call(s,z,0);if(!told)speak(s,peaceful(s)?'c4peace':z.boss);else for(const p of rivals(s))p.named=1}
  else if(z.say&&!told)speak(s,z.say)
 }
 function hint(s,key){s.saga.tip=key;s.saga.tipAt=s.saga.time+(learnt[key]?1500:420)}
 // These two tips wait until the player has actually done it.
 const learnt={silk:'snag',whirl:'fling',ring:'letgo'}
 function call(s,z,n){
  const g=s.saga
  g.wave=n
  waves(s,z)[n].forEach((kind,i)=>{
   const side=(i+n)%2?-1:1,x=side>0?z.r-70-(i>>1)*90:z.l+70+(i>>1)*90,boss=data.foes[kind].boss
   const at=boss?z.r-300-i*160:x
   recruit(s,kind,at,(floorAt(s,at)??600)-(boss?0:380))
  })
 }
 // How cleanly a fight was won. A defeat on the way caps it at B.
 const prizes={S:30,A:15,B:5,C:0}
 function grade(s,falls){
  const k=(s.saga.hurt||0)/heroes(s).reduce((a,p)=>a+p.max,0)
  return falls?k<.7?'B':'C':k<=.12?'S':k<=.38?'A':k<=.75?'B':'C'
 }
 function cleared(s,z){
  const g=s.saga
  const falls=s.world.tries||0,id=s.world.at+'.'+g.zone,rank=grade(s,falls)
  s.world.f[id]=1;s.world.tries=0
  if(!s.world.rank[id]||'SABC'.indexOf(rank)<'SABC'.indexOf(s.world.rank[id]))s.world.rank[id]=rank
  s.world.coins+=prizes[rank]
  Object.assign(g,{on:false,wall:null,haz:[],l:0,r:chapter(s).w,told:''})
  for(const p of alive(s)){p.hp=min(p.max,p.hp+p.max*.25);s.world.x=g.entry=p.x}
  if(!z.last)kit.emit(s,'clear',(z.l+z.r)/2,300,{k:rank,n:prizes[rank]})
  const key=z.after||z.prize
  if(key)speak(s,key)
  save(s)
 }
 // Walking off the edge leads next door.
 function leave(s){
  for(const e of chapter(s).exits)if(alive(s).some(p=>e.x?p.x>e.x-44:p.x<44)){
   if(e.need&&!e.need(s.world)){for(const p of alive(s))p.x=clamp(p.x,90,e.x-90);speak(s,e.shut);return true}
   travel(s,e.to,e.tx);return true
  }
  return false
 }
 function flow(s){
  const g=s.saga,z=zone(s)
  g.time++;s.world.clock++
  if(s.echo)return // A guest only guesses movement, the host decides where the story goes.
  voice(s)
  if(g.eve)return evening(s)
  if(g.last)return epilogue(s)
  if(g.mask)return farewell(s)
  g.hush=silent(s)
  if(!g.on){
   const i=chapter(s).zones.findIndex((q,n)=>!s.world.f[s.world.at+'.'+n]&&alive(s).some(p=>p.x>=q.at&&p.x<=q.r-130))
   if(i>=0)return enter(s,chapter(s).zones[i],i)
   if(s.world.at==='szczyt')return speak(s,'c6end')
   if(hunt(s))return
   chat(s)
   if(g.raid&&!rivals(s).length){g.raid=0;return speak(s,'napadok')}
   return leave(s)||grow(s)
  }
  if(z.chase){
   if(alive(s).every(p=>p.x>z.r-190))cleared(s,z)
   return
  }
  if(rivals(s).length)return second(s,z)
  if(g.wave<waves(s,z).length-1){if(!g.pause)g.pause=28;else if(!--g.pause||g.pause===1){g.pause=0;call(s,z,g.wave+1)}return}
  if(!g.pause)g.pause=z.boss?110:50
  else if(--g.pause<=1){g.pause=0;cleared(s,z)}
 }

 // ---- Story: the world waits, any main button moves on, Dodge skips the scene
 function speak(s,key){
  s.talk={key,i:-1,age:0};s.phase='talk';s.menu=null
  for(const id in s.pads)s.pads[id].tap=0
  for(const p of alive(s))Object.assign(p,{vx:0,guard:0,act:null,dash:0,chase:-1,run:0})
  onward(s)
 }
 // Runs commands until the next spoken line. Returns when there is something to read or nothing left.
 function onward(s,skip){
  const t=s.talk,list=story.lines[t.key]
  while(++t.i<list.length){
   const [k,...v]=list[t.i]
   if(!orders[k]){if(skip)continue;t.age=0;return}
   if(orders[k](s,...v))return
   if(s.talk!==t)return
  }
  s.talk=null
  if(s.phase!=='talk')return
  s.phase='fight'
  const boss=rivals(s).find(p=>p.boss&&!p.named)
  if(boss){for(const p of rivals(s))p.named=1;kit.emit(s,'name',boss.x,300,{k:boss.kind})}
 }
 const ends={reka2:s=>data.wrath(s.world)?'rekaM':'rekaD'}
 // Commands inside a scene. A truthy result means the scene has been replaced.
 const orders={
  set(s,f,v){
   s.world.f[f]=f==='karta'?(s.world.f[f]||0)+v:v
   if(f==='pokoj'){for(const p of rivals(s))p.dead=true;s.world.f['przelecz.2']=1;Object.assign(s.saga,{on:false,l:0,r:chapter(s).w,haz:[]})}
   save(s)
  },
  coins(s,n){s.world.coins+=n;kit.emit(s,'coin',alive(s)[0]?.x||0,(alive(s)[0]?.y||0)-60,{n})},
  xp(s,n){s.world.xp+=n},hp(s,n){tougher(s,n)},heal(s){rest(s)},
  pay(s,n,f,v){if(s.world.coins<n){speak(s,'bieda');return true}s.world.coins-=n;s.world.f[f]=v;save(s)},
  ask(s,...items){s.talk=null;s.menu={k:'ask',at:0,age:0,items:items.filter(q=>!q[2]||q[2](s.world)).map(q=>q.slice(0,2))};s.phase='menu';return true},
  relic(s,id){earn(s,id)},take(s,n){s.world.coins=max(0,s.world.coins-n)},stamp(s,f){s.world.f[f]=s.world.trips},
  shop(s){s.talk=null;s.menu={k:'shop',at:0,age:0,items:wares(s)};s.phase='menu';return true},
  do(s,key){speak(s,ends[key]?ends[key](s):key);return true},
  edge(s){return brink(s)},mask(s){s.talk=null;s.phase='fight';Object.assign(s.saga,{mask:{k:'wait',t:0,x:930,y:600},l:0,r:1046,hush:1});return true},
  show(s,k){s.talk=null;s.world.f.epi=k;travel(s,'epilog',1120);return true},
  go(s,key){s.talk=null;s.world.f.prolog=1;s.phase='fight';travel(s,'wzgorze',1750);speak(s,key);return true},
  end(s,k){s.talk=null;s.world.f.koniec=k;delete s.world.f.epi;s.world.ends=[...new Set([...s.world.ends,k])];s.world.at='wzgorze';s.world.x=1300;s.ending=k;save(s);kit.finale(s);return true}
 }
 function next(s,skip){if(s.talk&&s.phase==='talk'&&(skip||s.talk.age>=10))onward(s,skip)}
 function talk(s){
  const t=s.talk,all=heroes(s).map(p=>s.pads[p.id]),robots=s.roster.every(r=>r.bot)
  t.age++
  const go=all.some(p=>p.tap&(HIT|HEAVY|JUMP)),skip=all.some(p=>p.tap&GUARD)
  for(const id in s.pads)s.pads[id].tap=0
  if(go||skip||robots&&t.age>12)next(s,skip)
 }

 // ---- Falling in battle: back to the start of the zone
 function mourn(s){
  if(alive(s).length){
   s.players.forEach((p,i)=>{
    if(!s.roster[p.id]||!p.dead)return
    p.back=(p.back||600)-1
    if(p.back>0)return
    const mate=alive(s)[0],q=kit.body(s,s.roster[p.id],p.id)
    Object.assign(q,{x:mate.x-40,y:mate.y-160,hp:q.max*.5,inv:80});s.players[i]=q
    kit.emit(s,'revive',q.x,q.y-40,{a:q.id})
   })
   return
  }
  s.phase='lost';s.wait=140;s.world.falls=(s.world.falls||0)+1;s.world.tries=(s.world.tries||0)+1
 }
 function lost(s){
  if(--s.wait>0)return
  const g=s.saga,z=zone(s),x=g.on?max(80,z.at-230):clamp(g.entry,80,chapter(s).w-80)
  const friends=s.players.filter(p=>p.team===0&&!s.roster[p.id])
  s.players=s.roster.map((r,i)=>{
   const q=kit.body(s,r,i),at=x+i*70
   return Object.assign(q,{x:at,y:(floorAt(s,at)??560)-10,inv:70,rage:max(50,r.rage),f:1})
  })
  // The one from the board catches a breath as well.
  if(g.hunt)g.hunt=more.job(s.world)?.id||0
  if(g.hunt)post(s)
  for(const p of friends)s.players.push(Object.assign(p,{x:x-40,y:400,vx:0,vy:0,act:null,stun:0}))
  Object.assign(g,{on:false,wave:-1,haz:[],wall:null,pause:0});s.shots=[];s.items=[];s.scene=null
  g.l=0;g.r=chapter(s).w;s.phase='fight';s.freeze=0
  for(const id in s.pads)s.pads[id].tap=0
 }

 // ---- Minds. Only a few foes may attack at once, the rest circle and wait.
 function before(s){
  if(s.phase!=='fight')return
  if(s.saga.eve)reach(s)
  if(s.saga.last||s.saga.mask)hush(s)
  if(!s.echo)touch(s)
  if(s.saga.last||s.saga.mask)for(const p of heroes(s))if(s.pads[p.id]){s.pads[p.id].b&=LEFT|RIGHT;s.pads[p.id].tap&=LEFT|RIGHT}
  if(s.phase!=='fight')return
  for(const p of [...s.players])if(p.kind&&!p.dead)think(s,p)
 }
 function press(s,p,b){const q=s.pads[p.id];q.tap|=b&~q.b;q.b=b}
 function think(s,p){
  const a=p.ai,d=def(p)
  if(d.tutor)return tutor(s,p)
  if(p.leaving)return runOff(s,p)
  if(p.broken&&!--p.broken){p.poise=p.poiseMax;p.inv=max(p.inv,24);a.t=10}
  if(p.hide)p.hide--
  if(s.scene||p.stun||p.down||p.held>=0||p.frozen||p.broken){a.mode='idle';a.t=max(a.t,18);a.seq=a.act=null;p.warn=0;p.hide=0;press(s,p,0);return}
  const foe=target(s,p)
  if(!foe||!s.saga.on&&far(p,foe)>680){
   const lead=d.ally&&alive(s)[0]
   if(lead&&abs(lead.x-p.x)>130)return walk(s,p,sign(lead.x-p.x))
   return press(s,p,0)
  }
  if(p.stance&&a.act?.k!=='stance')p.stance=0
  if(d.boss)return command(s,p,a,d,foe)
  if(a.seq)return perform(s,p,a,foe)
  if(a.mode==='warn')return threaten(s,p,a,d,foe)
  if(a.mode==='go')return approach(s,p,a,d,foe)
  hover(s,p,a,d,foe)
  if(--a.t<=0&&(d.ally||turns(s)<1+(power(s)>1.2)+(alive(s).length>1)+(s.grade==='hard'))){a.mode='go';a.t=140;a.guard=0}
 }
 const turns=s=>s.players.filter(p=>p.team===1&&!p.dead&&p.ai&&(p.ai.mode!=='idle'||p.ai.seq)).length
 function target(s,p){
  const list=p.team?s.players.filter(o=>o.team===0&&!o.dead):rivals(s)
  return list.sort((a,b)=>far(p,a)-far(p,b)+(s.roster[a.id]?0:p.team?260:0)-(s.roster[b.id]?0:p.team?260:0))[0]
 }
 const far=(p,o)=>hypot(o.x-p.x,o.y-p.y)
 function walk(s,p,dir){
  if(!dir)return press(s,p,0)
  let b=dir>0?RIGHT:LEFT
  // Leap over a hole or a crate on the way.
  const ahead=p.x+dir*46,hole=p.ground>=0&&floorAt(s,ahead,p.y-20)===null
  if(hole||p.wall===dir||p.ground<0&&p.vy>2&&floorAt(s,p.x)===null)b|=s.saga.time%12<6?JUMP:0
  press(s,p,b)
 }
 function hover(s,p,a,d,foe){
  const dx=foe.x-p.x,gap=d.gap+(p.id%3)*34,near=abs(dx)
  if(p.x<s.saga.l+40||p.x>s.saga.r-40)a.side=0
  const dir=near>gap+50?sign(dx):near<gap-60?-sign(dx):0
  if(d.guard&&near<200&&s.saga.time%160<120){p.f=sign(dx)||1;press(s,p,GUARD);p.guard=max(p.guard,20);p.stam=100;return}
  walk(s,p,dir)
  if(!dir)p.f=sign(dx)||p.f
 }
 function approach(s,p,a,d,foe){
  const dx=foe.x-p.x,near=abs(dx),level=abs(foe.y-p.y)<70
  if(--a.t<=0){a.mode='idle';a.t=50;return}
  p.f=sign(dx)||1
  const range=d.shot?520:d.far&&near<240&&kit.rnd(s)<.05?240:d.blink?180:78*max(1,d.size*.85)
  if(level&&near<range||d.shot&&near<560){
   a.mode='warn';p.warn=a.full=d.shot?34:d.poise?30:22
   a.plan=range===240?d.far:d.plans[kit.rnd(s)*d.plans.length|0]
   return press(s,p,0)
  }
  if(!level&&foe.y<p.y-70&&near<150&&p.ground>=0)return press(s,p,(dx>0?RIGHT:LEFT)|(s.saga.time%20<10?JUMP:0))
  walk(s,p,sign(dx))
 }
 function threaten(s,p,a,d,foe){
  press(s,p,0);p.f=sign(foe.x-p.x)||p.f
  if(--p.warn>0){
   if(d.blink&&p.warn===10){smoke(s,p);p.x=clamp(foe.x-foe.f*66,s.saga.l+30,s.saga.r-30);p.y=foe.y;p.vy=0;smoke(s,p)}
   return
  }
  if(d.shot){throwAt(s,p,foe,d.shot);a.mode='idle';a.t=90+kit.rnd(s)*70|0;return}
  a.seq=[...a.plan];a.next=0;perform(s,p,a,foe)
 }
 function throwAt(s,p,foe,k,bend=0){
  const x=p.x+p.f*24,y=brawl.chest(p),lob=k==='grenade'?.42*min(1,abs(foe.x-p.x)/420):0
  const a=atan2(brawl.chest(foe)-y,foe.x-x)-p.f*lob+bend
  kit.shoot(s,p,k,x,y,a);p.cool=10
  kit.emit(s,'swing',x,y,{a:p.id,k:'throw'})
 }
 // Runs a list of moves; the next one starts as the last one lands.
 function perform(s,p,a,foe){
  press(s,p,0)
  if(p.act&&!(a.seq.length&&p.act.age>gear.moves[p.act.k][1]+3))return
  if(!a.seq.length){a.seq=null;a.mode='idle';a.t=(def(p).ally?14:46)+kit.rnd(s)*60|0;return}
  if(!p.act||p.act.hit||a.next===0)p.f=sign(foe.x-p.x)||p.f
  a.next++;kit.begin(s,p,a.seq.shift())
 }
 function smoke(s,p){kit.emit(s,'smoke',p.x,p.y-30)}

 // ---- Bosses
 const g1=s=>s.saga.on
 function command(s,p,a,d,foe){
  const step=d.phases.length>1&&p.hp<p.max*(1-(a.phase+1)/d.phases.length)
  if(step&&a.phase<d.phases.length-1&&p.ground>=0){
   a.phase++;a.act=a.seq=null;a.n=0;p.poise=p.poiseMax;p.inv=60;s.saga.haz=[]
   kit.emit(s,'roar',p.x,brawl.chest(p),{a:p.id})
   const z=zone(s),key=g1(s)&&z?.boss&&!z.dread&&(a.phase===1?z.half:z.last)
   if(key===z?.half&&p.kind==='cesarz'){unmask(s,p);smoke(s,p)}
   if(key)speak(s,key)
   return
  }
  // The very first boss shows his first two attacks more slowly.
  if(a.act&&p.warn>0&&a.n<3&&!a.phase&&s.world.at==='pozar'&&!s.world.plus&&s.grade!=='hard'&&s.saga.time%3===0)return press(s,p,0)
  if(a.act){
   a.act.age++
   if(specials[a.act.k](s,p,a,a.act,foe,d))Object.assign(a,{act:null,seq:null,t:(a.phase?34:56)*(s.grade==='hard'?.7:1)|0,mode:'idle'})
   return
  }
  hover(s,p,a,d,foe)
  if(--a.t>0)return
  const list=d.phases[a.phase]
  a.act={k:list[a.n++%list.length],age:0};a.mode='busy'
 }
 const wounded=(s,p,h)=>kit.hurt(s,h.o,{by:p.id,dmg:h.dmg*p.st.melee,kx:h.kx,ky:h.ky??-7,stun:30,kind:h.k||'fury',x:p.x,big:1,stop:10,kd:1})
 function lead(s,p,foe){press(s,p,0);p.f=sign(foe.x-p.x)||p.f}
 const specials={
  combo(s,p,a,q,foe,d){
   if(!a.seq&&!q.ready){
    if(abs(foe.x-p.x)>92*max(1,d.size*.8)&&q.age<100){walk(s,p,sign(foe.x-p.x));p.f=sign(foe.x-p.x)||1;return}
    q.ready=q.age;a.full=20
   }
   if(!a.seq){lead(s,p,foe);p.warn=20-(q.age-q.ready);if(p.warn>0)return;a.seq=[...d.plans[kit.rnd(s)*d.plans.length|0]];a.next=0}
   perform(s,p,a,foe);a.mode='busy'
   return !a.seq
  },
  rush(s,p,a,q,foe){
   const g=s.saga
   if(q.age===1){lead(s,p,foe);q.f=p.f;a.full=38;threat(s,p,{k:'lane',x:p.f>0?(p.x+g.r)/2:(p.x+g.l)/2,w:p.f>0?g.r-p.x:p.x-g.l,y:p.y-60,h:60,warn:38,live:0})}
   if(q.age<38){press(s,p,0);p.warn=38-q.age;return}
   p.warn=0;p.f=q.f;p.vx=q.f*(16+a.phase*2);p.run=q.f
   if(!p.act)p.act={k:'fury',age:12,hits:[],hit:false,ang:0,fake:1}
   p.act.age=min(p.act.age,18)
   for(const o of s.players)if(o.team===0&&!o.dead&&!(q.hit||[]).includes(o.id)&&abs(o.x-p.x)<46&&abs(o.y-p.y)<p.h*.8){(q.hit??=[]).push(o.id);wounded(s,p,{o,dmg:20,kx:q.f*12})}
   const wall=q.f>0?p.x>g.r-p.w-14:p.x<g.l+p.w+14
   if(!wall&&q.age<130)return
   p.act=null;p.vx=0
   if(wall){kit.emit(s,'splat',p.x,brawl.chest(p),{a:p.id,n:1,d:q.f});p.poise-=26;if(p.poise<=0)kit.shatter(s,p)}
   return true
  },
  leap(s,p,a,q,foe){
   const g=s.saga
   if(q.age===1){lead(s,p,foe);a.full=24}
   if(q.age<24){press(s,p,0);p.warn=24-q.age;return}
   if(q.age===24){
    p.warn=0;q.x=clamp(foe.x+foe.vx*14,g.l+60,g.r-60);p.vy=-17;p.ground=-1;p.y-=2;p.vx=clamp((q.x-p.x)/54,-15,15);q.vx=p.vx
    threat(s,p,{k:'mark',x:q.x,w:110,y:(floorAt(s,q.x)??600)-40,h:40,warn:52,live:4,dmg:22});return
   }
   if(p.ground<0&&q.age<120){press(s,p,0);p.vx=q.vx;if(!p.act&&p.vy>2)p.act={k:'slam',age:20,hits:[99],hit:false,ang:0,fake:1};return}
   p.act=null;p.vx=0
   kit.emit(s,'quake',p.x,p.y,{a:p.id})
   for(const v of a.phase?[-9,9,-5.5,5.5]:[-7.5,7.5])threat(s,p,{k:'wave',x:p.x,w:36,y:p.y-34,h:34,warn:1,live:130,vx:v,dmg:14})
   return true
  },
  fire(s,p,a,q,foe){
   if(q.age===1){lead(s,p,foe);a.full=26}
   if(q.age<26){press(s,p,0);p.warn=26-q.age;return}
   if(q.age===26){
    kit.begin(s,p,'axe');p.act.hits=heroes(s).map(o=>o.id)
    for(let i=0;i<9;i++){const x=p.x+p.f*(90+i*95);threat(s,p,{k:'fire',x,w:62,y:(floorAt(s,x)??600)-190,h:190,warn:22+i*8,live:16,dmg:18})}
   }
   return q.age>74
  },
  rain(s,p,a,q,foe){
   const g=s.saga,k={forge:'ember',train:'coal',peak:'bolt',harbor:'crate',grove:'spear'}[chapter(s).sky]||'ember'
   if(q.age===1){lead(s,p,foe);p.talk=0;a.full=30}
   if(q.age<30)p.warn=30-q.age
   press(s,p,0)
   if(q.age>=20&&q.age%13===0&&q.age<130){
    const x=q.age%2?foe.x+foe.vx*20:g.l+80+kit.rnd(s)*(g.r-g.l-160)
    drop(s,k,clamp(x,g.l+30,g.r-30),46,16,p)
   }
   return q.age>140
  },
  // Spikes grow out of the ground in a row that follows the runner.
  roots(s,p,a,q,foe){
   lead(s,p,foe);a.full=26
   if(q.age<26){p.warn=26-q.age;return}
   if(q.age%9===0&&q.age<26+(a.phase?80:55))drop(s,'spear',clamp(foe.x+foe.vx*16,s.saga.l+30,s.saga.r-30),30,16,p)
   return q.age>(a.phase?112:88)
  },
  // An open hand: whoever strikes first is answered from behind. Patience cracks the guard instead.
  stance(s,p,a,q,foe){
   lead(s,p,foe);p.vx=0
   if(q.age===1)q.hp=p.hp
   p.stance=1
   if(p.hp<q.hp-1){p.stance=0;p.poise=max(p.poise,20);a.act={k:'blink',age:0};return}
   if(q.age<78)return
   p.stance=0;p.poise-=p.poiseMax*.45;if(p.poise<=0)kit.shatter(s,p)
   return true
  },
  fan(s,p,a,q,foe){
   lead(s,p,foe);a.full=24
   if(q.age<24){p.warn=24-q.age;return}
   const at=(q.age-24)/16
   if(at%1===0&&at<=a.phase)for(let i=-2;i<3;i++)throwAt(s,p,foe,'knife',i*.17+(at%2?.08:0))
   return q.age>44+a.phase*16
  },
  blink(s,p,a,q,foe,d){
   const g=s.saga
   press(s,p,0)
   if(q.age===1){smoke(s,p);p.hide=26;p.inv=30}
   if(q.age===24){p.x=clamp(foe.x-foe.f*72,g.l+30,g.r-30);p.y=min(foe.y,floorAt(s,p.x)??foe.y);p.vx=p.vy=0;p.f=sign(foe.x-p.x)||1;smoke(s,p);p.warn=a.full=18}
   if(q.age<25)return
   if(q.age<43){p.warn=43-q.age;return}
   if(q.age===43){p.warn=0;p.f=sign(foe.x-p.x)||p.f;kit.begin(s,p,d.arms==='katana'?'katana':'back')}
   if(q.age>43&&!p.act){if(a.phase&&!q.twice){q.twice=1;q.age=0;return}return true}
  },
  beam(s,p,a,q,foe){
   const g=s.saga,y=floorAt(s,p.x)??600
   if(q.age===1){lead(s,p,foe);a.full=48;for(let i=0;i<1+a.phase;i++)threat(s,p,{k:'beam',x:(g.l+g.r)/2,w:g.r-g.l,y:y-40,h:40,warn:48+i*52,live:14,dmg:20})}
   press(s,p,0);p.vx=0
   if(q.age<48)p.warn=48-q.age
   return q.age>70+a.phase*50
  },
  summon(s,p,a,q,foe,d){
   lead(s,p,foe)
   if(q.age===20&&rivals(s).length<3)d.calls.forEach((k,i)=>{const x=i%2?s.saga.l+80:s.saga.r-80;recruit(s,k,x,250)})
   return q.age>50
  },
  clones(s,p,a,q,foe,d){
   if(q.age===1){smoke(s,p);p.hide=20;p.inv=24;for(const o of rivals(s))if(o.kind==='cien')o.dead=true}
   press(s,p,0)
   if(q.age===20){
    const xs=[foe.x-190,foe.x+190,foe.x+330].map(x=>clamp(x,s.saga.l+40,s.saga.r-40)),n=kit.rnd(s)*3|0
    p.x=xs.splice(n,1)[0];smoke(s,p)
    d.calls.forEach((k,i)=>{const c=recruit(s,k,xs[i],p.y);c.inv=0;c.ai.t=12+i*26;smoke(s,c)})
   }
   return q.age>36
  }
 }

 // ---- Hazards. Nothing hurts before its mark has been visible.
 function threat(s,p,h){if(s.saga.haz.length<26)s.saga.haz.push({age:0,by:p?p.id:-1,dmg:0,vx:0,seen:[],power:p?p.st.melee:factor(s)[1],...h})}
 function drop(s,k,x,warn,dmg,p){
  const y=floorAt(s,x)
  if(y===null)return
  threat(s,p,{k,x:Math.round(x),w:k==='bolt'?50:58,y:y-150,h:150,warn,live:9,dmg})
 }
 // Whoever stands firm knows the signals by heart. Thrown, held or stunned he does not.
 const strikes=(h,o)=>o.team===1&&(h.all||h.k==='signal'&&(o.stun>0||o.held>=0||o.flung>0))
 function ambient(s){
  const g=s.saga,z=zone(s),h=g.on&&z?.hz
  if(!h||g.time%h.every||!alive(s).length)return
  const p=alive(s)[kit.rnd(s)*alive(s).length|0]
  if(h.k==='signal'){const y=floorAt(s,p.x)??600;threat(s,null,{k:'signal',x:g.r+20,w:24,y:y-52,h:52,warn:55,live:200,vx:-11,dmg:h.dmg});return}
  drop(s,h.k,clamp(p.x+(kit.rnd(s)-.5)*260,g.l+40,g.r-40),52,h.dmg,null)
 }
 function hazards(s){
  const g=s.saga
  for(const h of g.haz){
   h.age++
   if(h.age===h.warn&&h.dmg&&h.k!=='wave'&&h.k!=='mark')kit.emit(s,'strike',h.x,h.y+h.h,{k:h.k})
   if(h.age<h.warn)continue
   h.x+=h.vx
   if(!h.dmg||h.age>=h.warn+h.live)continue
   for(const o of s.players){
    if(o.team&&!strikes(h,o)||o.dead||o.inv||h.seen.includes(o.id)||abs(o.x-h.x)>h.w/2+o.w||o.y<=h.y||o.y-o.h>h.y+h.h)continue
    h.seen.push(o.id)
    kit.hurt(s,o,{by:h.by,dmg:h.dmg*h.power,kx:h.push||(sign(h.vx)||sign(o.x-h.x)||1)*6,ky:h.push?-11:-8,stun:h.k==='snow'?64:26,pierce:!!h.all,kind:['fire','ember','coal','mark'].includes(h.k)?'lava':'boom',x:h.x,big:1,stop:9,kd:1})
   }
  }
  g.haz=g.haz.filter(h=>h.age<h.warn+h.live&&h.x>g.l-400&&h.x<g.r+400)
 }
 function chase(s){
  const w=s.saga.wall
  if(!w)return
  // It waits a little for someone who fell, but never stops.
  const last=min(...alive(s).map(p=>p.x))
  w.x+=last-w.x>620?w.v*1.7:last-w.x<130?w.v*.62:w.v
  for(const p of alive(s))if(p.x<w.x+16&&!p.inv){
   p.hp-=26*factor(s)[1];p.inv=70;p.vx=15;p.vy=-11;p.ground=-1;p.act=null;p.down=0;p.stun=0
   kit.emit(s,'hit',p.x,p.y-30,{a:p.id,n:26,k:'lava',big:1,w:3,d:1})
   if(p.hp<=0)kit.perish(s,p,'lava')
  }
 }

 // ---- Crates, food and the edges of the locked screen
 function pantry(s){
  const g=s.saga,w=s.world
  // The first ring on the way explains itself.
  if(!w.f.ring&&!g.on&&s.phase==='fight'&&(chapter(s).hooks||[]).some(h=>abs(h[0]-s.players[0].x)<240)){w.f.ring=1;hint(s,'ring')}
  if(learnt[g.tip]&&s.fx.some(e=>e.t===learnt[g.tip]&&e.at===s.tick))g.tipAt=Math.min(g.tipAt,g.time+30)
  for(const e of s.fx)if(e.t==='crack'&&e.at===s.tick)kit.rnd(s)<.62?g.food.push({x:e.x,y:e.y,vy:-6,age:0}):s.items.push({x:e.x,y:e.y,vx:0,vy:-6,k:gear.names[kit.rnd(s)*gear.names.length|0],n:0,age:0,wait:20})
  for(const f of g.food){
   f.age++
   const y=floorAt(s,f.x)??600
   f.vy+=.5;f.y=min(y,f.y+f.vy)
   const p=f.age>16&&alive(s).find(o=>o.hp<o.max&&abs(o.x-f.x)<38&&abs(o.y-f.y)<70)
   if(p){f.age=9999;p.hp=min(p.max,p.hp+p.max*.35);kit.emit(s,'eat',p.x,p.y-40,{a:p.id})}
  }
  g.food=g.food.filter(f=>f.age<3000)
 }
 function fence(s){
  const g=s.saga,lead=alive(s),slow=min(...lead.map(p=>p.x)),fast=max(...lead.map(p=>p.x))
  for(const p of s.players){
   if(p.dead)continue
   const hero=!!s.roster[p.id]
   let l=g.l+p.w,r=g.r-p.w
   if(hero&&lead.length>1){r=min(r,slow+1050);l=max(l,fast-1050)}
   if(p.x>=l&&p.x<=r)continue
   const side=p.x>r?1:-1
   p.x=clamp(p.x,l,r)
   if(p.stun&&!p.splat&&p.vx*side>7&&!p.poise){
    Object.assign(p,{splat:1,stick:12,kd:0,f:-side,vx:0,vy:0,hp:max(1,p.hp-6)});p.stun=max(p.stun,40);s.freeze=max(s.freeze,7)
    kit.emit(s,'splat',p.x+side*p.w,brawl.chest(p),{a:p.id,n:1,d:side})
   }else if(p.vx*side>0)p.vx=0
  }
 }
 function after(s){
  if(s.phase!=='fight'){fence(s);return}
  for(const p of alive(s))if(p.ground>=0&&[0,4].includes(kit.kindAt(p.ground)))p.safe=[Math.round(p.x),Math.round(p.y)]
  gust(s);fence(s);pantry(s);ambient(s);hazards(s);chase(s);laws(s)
  if(s.saga.eve)lesson(s)
  downfall(s);rescue(s)
  // Bodies leave the list once the view has picked them up.
  for(const p of s.players)if(p.dead&&p.team===1&&p.hp<=0)reward(s,p)
  s.players=s.players.filter(p=>!p.kind||!p.dead||(p.gone=(p.gone||0)+1)<20)
  for(const id in s.pads)if(!s.players.some(p=>p.id===+id)&&!s.roster[id])delete s.pads[id]
  if(!alive(s).length)return mourn(s)
  mourn(s)
  const boss=s.players.some(p=>p.dead&&p.boss)&&!rivals(s).some(p=>p.boss)
  if(boss)for(const p of rivals(s))kit.perish(s,p,'other')
  flow(s)
 }

 // ---- Lines said over the play. They never stop it, one bubble at a time.
 function say(s,k,by=-1){s.saga.say={k,i:0,t:0,by}}
 function voice(s){
  const q=s.saga.say,list=q&&story.lines[q.k]
  if(!list||++q.t<=50+list[q.i][1].length*1.8)return
  q.t=0;if(++q.i>=list.length)s.saga.say=null
 }
 const now=(s,t)=>s.fx.find(e=>e.t===t&&e.at===s.tick)
 // Places where even the music holds its breath.
 const silent=s=>+(s.world.at==='przelecz'&&!s.saga.on&&alive(s).every(p=>p.x>3640&&p.x<4840))

 // ---- What people heard about you. After a few spared or broken bosses the last one standing may not want to fight.
 const plain=['zbir','noz','luk','bomba','tarcza']
 function second(s,z){
  const g=s.saga,w=s.world,left=rivals(s),p=left[0],kind=data.mercy(w)>1?'daruj':data.wrath(w)>1?'strach':''
  if(!kind||z.boss||left.length>1||g.spared===w.at+g.zone||!plain.includes(p.kind)||p.hp>p.max*.7||p.stun||p.down||p.held>=0||p.ground<0)return
  g.spared=w.at+g.zone;reward(s,p)
  Object.assign(p,{team:2,leaving:kind==='daruj'?150:95,act:null,warn:0,inv:999,hp:p.max});p.ai.seq=null
  say(s,kind+(s.round+g.zone)%2,p.id)
 }
 function runOff(s,p){
  const foe=alive(s)[0]
  p.warn=0;if(p.leaving>110)return press(s,p,0)
  walk(s,p,sign(p.x-(foe?.x??0))||1)
  if(s.echo||--p.leaving>0)return
  smoke(s,p);s.players=s.players.filter(o=>o!==p)
 }
 // A companion who saw you fall throws the scarf.
 function rescue(s){
  const g=s.saga,m=g.mate>=0&&s.players.find(p=>p.id===g.mate),e=m&&now(s,'back')
  if(!e||s.echo)return
  const p=s.players.find(o=>o.id===e.a),side=floorAt(s,p.x-70)===null?1:-1
  Object.assign(m,{x:p.x+side*70,y:(floorAt(s,p.x+side*70)??p.y)-2,vx:0,vy:0,act:null,f:-side,tie:p.id,tied:34})
  p.hp=min(p.max,p.hp+p.max*.08);say(s,'mam_'+m.kind,m.id)
 }

 // ---- The evening before. A handful of small games with someone who is here only to be caught.
 const yard={under:1400,seat:1470,door:1500,roof:374,left:300,right:2150}
 function dusk(s){
  const m=recruit(s,'mistrz',985,596);m.named=1;s.time=max(s.time,151)
  const kid=(k,x)=>({k,x,y:600,f:-1})
  s.saga.eve={k:'catch',t:0,n:0,foot:0,got:'',goal:null,cup:-1,veil:0,kids:[kid('miko',1130),kid('tosia',1190)]}
  if(s.world.eve)wake(s,s.saga.eve,m)
 }
 // Whoever left in the middle comes back to the same small moment.
 function wake(s,e,m){
  const k=s.world.eve,back={flew:'spin',dim:'dim',sky:'dim',watch:'watch'}[k]||k;if(!steps[back]||back==='stay')return
  e.k=back
  if(['catch','run','spin','roof'].includes(back)){m.x=s.players[0].x+(s.players[0].x<1200?220:-220);return}
  heroes(s).forEach((p,i)=>Object.assign(p,{x:1420-i*40,y:yard.roof-1,vy:0}));Object.assign(m,{x:yard.seat,y:yard.roof-1,team:0});e.kids.forEach((q,i)=>Object.assign(q,{x:1582+i*44,y:yard.roof,to:[1582+i*44,yard.roof]}))
  e.cup=-1;if(!['tea','dim'].includes(back))e.night=-520
  if(back==='mine')e.glow=0
  if(back==='bye')say(s,'evBye')
 }
 const teacher=s=>s.players.find(p=>p.kind==='mistrz')
 function turn(s,k,line){Object.assign(s.saga.eve,{k,t:0,n:0,tug:0});if(s.world.eve!==k){s.world.eve=k;s.world.x=Math.round(alive(s)[0]?.x??760);save(s)}s.saga.cue=null;if(line)say(s,line)}
 const cue=(s,k)=>{s.saga.cue=k||null}
 // He walks where the lesson needs him and looks at whoever is learning.
 function tutor(s,p){
  const e=s.saga.eve,foe=alive(s)[0]
  if(!e||!foe||p.held>=0||p.stun||p.down)return press(s,p,0)
  const d=(e.goal??p.x)-p.x
  if(abs(d)<16){press(s,p,0);p.f=sign(foe.x-p.x)||p.f;return}
  if(e.hop&&p.ground>=0)Object.assign(p,{vy:e.hop,ground:-1,y:p.y-2});e.hop=0
  press(s,p,d>0?RIGHT:LEFT);if(p.ground<0)s.pads[p.id].b|=JUMP
  // Old knees, except when nobody is chasing him.
  if(abs(d)>90&&p.ground>=0&&e.k!=='run')p.vx=sign(d)*6.4
 }
 // Under the eaves a held scarf lifts you. The same gesture comes back once more, much later and the other way round.
 function reach(s){
  const e=s.saga.eve,m=teacher(s);e.hang=0
  for(const p of alive(s)){
   const pad=s.pads[p.id]
   if(p.held>=0&&p.held===m?.id)p.held=-1
   if(['catch','run','spin','flew'].includes(e.k))continue
   if(e.k==='tea'&&pad.tap&THROW){e.tug=1;e.by=p.id}
   pad.tap&=~THROW;if(e.k!=='roof')pad.tap&=~(HIT|HEAVY|GUARD)
   if(e.k!=='roof'||!m||m.y>yard.roof+6||m.ground<0||p.y<yard.roof+2&&p.ground>=0||abs(p.x-m.x)>250)continue
   if(!(pad.b&THROW||e.auto||e.up===p.id&&p.vy<0&&p.y<yard.roof+70)||p.y<yard.roof-4){if(e.up===p.id&&p.y>yard.roof+70&&!(pad.b&THROW)){e.up=-1;e.slip=1}continue}
   e.up=p.id;e.hang=p.id;Object.assign(p,{act:null,dash:0,stun:0,ground:-1,vy:-2.9,vx:(m.x-46-p.x)*.05,tie:m.id,tied:4,f:sign(m.x-p.x)||1})
  }
 }
 // What the scarf did this very moment, and the hits he pretends not to notice.
 function lesson(s){
  const e=s.saga.eve,m=teacher(s);if(!m)return
  m.hp=m.max;m.burn=0
  const mine=q=>q.a===m.id&&q.at===s.tick,fists=s.fx.some(q=>q.t==='hit'&&mine(q)&&!['scarf','whirl','scarfkick','grab'].includes(q.k))
  s.fx=s.fx.filter(q=>!(q.t==='hit'&&mine(q)))
  if(fists&&!m.inv){m.inv=40;m.stun=m.down=m.kd=0;const p=alive(s)[0];if(p&&m.ground>=0)Object.assign(m,{vx:sign(p.x-m.x)*8,vy:-8,ground:-1,y:m.y-2});if(!s.saga.say)say(s,'evFoot'+e.foot++%3)}
  const snag=now(s,'snag')
  if(now(s,'fling'))e.got='fling';else if(now(s,'reel'))e.got='reel';else if(snag?.b===m.id&&!e.got)e.got='snag'
  if(e.hang){const p=s.players.find(o=>o.id===e.hang);if(p)p.held=m.id}
 }
 const steps={
  // Stand still, be caught, and pretend to mind.
  catch(s,e,p,m,got,quiet){
   const d=m.x-p.x;e.goal=abs(d)>290?p.x+(sign(d)||1)*220:abs(d)<120?m.x+(sign(d)||1)*150:m.x
   if(e.goal>yard.right||e.goal<yard.left)e.goal=p.x-sign(d)*220
   if(e.t>70&&m.held<0)cue(s,'tap')
   if(e.t%420===300&&quiet)say(s,'evHelp')
   if(got==='reel'||got==='fling')turn(s,'run','evGot')
   else if(e.t>2100)turn(s,'roof','evTired')
  },
  run(s,e,p,m,got,quiet){
   const d=m.x-p.x,side=sign(d)||1
   if(e.t<110)return
   if(abs(d)<270&&m.ground>=0)e.goal=m.x+side*170
   if(e.goal>yard.right||e.goal<yard.left){e.goal=m.x-side*420;if(abs(d)<130)e.hop=-11}
   if(m.held<0)cue(s,'tap')
   if(got==='reel'||got==='fling')turn(s,'spin','evSpin')
   else if(e.t>900)turn(s,'spin','evSpin')
  },
  spin(s,e,p,m,got,quiet){
   steps.stay(e,p,m);cue(s,m.held>=0?'hold':'spin')
   if(got==='fling')return turn(s,'flew','evFly')
   if(got==='reel'&&quiet)say(s,'evHold')
   if(e.t>960)turn(s,'roof','evTired')
  },
  stay(e,p,m){const d=m.x-p.x;e.goal=abs(d)>300?p.x+(sign(d)||1)*220:m.x},
  flew(s,e,p,m,got,quiet){
   e.goal=null
   if(!e.n&&quiet&&m.ground>=0&&!m.stun&&!m.down){e.n=1;say(s,'evBack')}
   else if(e.n&&quiet||e.t>600)turn(s,'roof','evRoof')
  },
  roof(s,e,p,m,got,quiet){
   const up=m.y<yard.roof+6&&m.ground>=0,under=p.y>yard.roof+20
   m.team=0;for(const [i,q] of e.kids.entries())q.to=[1582+i*44,yard.roof]
   if(!up){if(m.ground>=0)e.goal=yard.under;if(abs(m.x-yard.under)<22&&m.ground>=0){e.goal=yard.seat;e.hop=-18.2}return}
   e.goal=yard.seat
   if(e.slip){e.slip=0;if(quiet)say(s,'evSlip')}
   cue(s,under&&abs(p.x-m.x)<250?'hold':'')
   if(under&&e.t%460===300&&quiet)say(s,'evEaves')
   if(e.t>1300)e.auto=1
   const top=alive(s).some(o=>o.y<yard.roof+6&&o.ground>=0)
   if(top||e.t>2400)turn(s,'tea',e.up===undefined?'evSelf':'evUp')
  },
  tea(s,e,p,m,got,quiet){
   // Two small thefts with the scarf: turn his cup, take his list. Whoever only watches gets help.
   const theft=e.n===1||e.n===4
   e.goal=e.n===6&&abs(p.y-m.y)<40?p.x+(p.x>yard.seat?-30:30):yard.seat
   if(e.n===3&&!quiet&&s.saga.say.k==='evCup2'&&s.saga.say.t===26)e.cup=-1
   if(theft){
    if(!e.tug&&quiet&&++e.idle<420)return cue(s,'tap')
    if(!e.tug&&!quiet)return
    if(e.n===1)e.cup=1;else e.paper=1
    cue(s,'');e.tugged=e.tug?s.saga.time:0;s.saga.say=null;e.rest=34;e.n++;kit.emit(s,'pick',e.n>3?m.x:1535,yard.roof-30,{a:p.id});return
   }
   e.tug=0;e.idle=0
   if(!quiet||e.rest-->0)return
   if(e.n===6)e.paper=0
   if(e.n===7)e.knot=1
   const k={0:'evCup',2:'evCup2',3:'evList',5:'evList2',6:'evKnot',7:'evPhrase'}[e.n++]
   if(!k)return turn(s,'dim')
   say(s,k)
  },
  // Night falls behind a closed curtain.
  dim(s,e,p,m){
   e.veil=e.t<50?e.t/50:max(0,(110-e.t)/50)
   if(e.t===50){e.night=s.saga.time;s.saga.hush=1}
   if(e.t>=110)turn(s,'sky')
  },
  sky(s,e,p,m,got,quiet){
   e.up=0
   if(e.t===230)say(s,'evCount')
   if(e.t===420){e.glow=0;turn(s,'mine','evLamp')}
  },
  mine(s,e,p,m,got,quiet){
   const q=alive(s).find(o=>s.pads[o.id].b&THROW)
   e.by=q?.id??e.by??p.id;cue(s,!q&&!e.glow?'hold':e.glow>=75?'go':'')
   if(q){if(++e.glow===75)say(s,'evNow');if(e.glow===250)say(s,'evLate')}
   if(!q&&!e.glow&&e.t<640||q&&e.glow<420)return
   turn(s,'watch',!e.glow?'evAlone':e.glow<75?'evEarly':'')
   const o=s.players.find(o=>o.id===e.by)||p;e.from=[Math.round(o.x+o.f*18),Math.round(o.y-70)];e.flown=s.saga.time
  },
  watch(s,e,p,m,got,quiet){if(e.t>300&&quiet)turn(s,'bye','evBye')},
  bye(s,e,p,m,got,quiet){
   for(const [i,q] of e.kids.entries())q.to=[p.x+(p.x>yard.door?-1:1)*(56+i*42),0]
   if(m&&!quiet)return
   if(m){
    e.goal=yard.door
    if(abs(m.x-yard.door)<20&&m.y<yard.roof+6)s.pads[m.id].tap|=DOWN,s.pads[m.id].b|=DOWN
    if(m.y>590&&abs(m.x-yard.door)<26||e.t>900){s.players=s.players.filter(o=>o!==m);e.shut=1;e.t=0;say(s,'evLatch')}
    return
   }
   const i=s.saga.say?.k==='evLatch'?s.saga.say:null
   if(i?.i<2&&i.t===2)kit.emit(s,'latch',yard.door,540)
   if(!quiet)return
   e.go=1
   if(p.x<960||e.t>1500){e.veil=min(1,(e.veil||0)+.022);if(e.veil>=1)travel(s,'pozar',150)}
  }
 }
 function evening(s){
  const e=s.saga.eve,p=alive(s)[0],m=teacher(s),got=e.got;e.got='';e.t++
  // Whoever has been here before may simply walk away down the hill.
  if(p.x<48){if(++e.away===12&&!s.saga.say)say(s,'evHome');if(e.away>70)return travel(s,'pozar',150)}else e.away=0
  if(!m&&e.k!=='bye')return turn(s,'bye')
  steps[e.k](s,e,p,m,got,!s.saga.say)
  if(s.saga.eve!==e)return
  e.kids.forEach((q,i)=>play(s,q,i,p,m,e))
 }
 // Children keep close to the fun and never stand quite still.
 function play(s,q,i,p,m,e){
  const [x,y]=q.to||[clamp((m||p).x+(i?150:104),200,2200),600],d=x-q.x,far=abs(d)>12,want=y&&abs(d)<70?y:y&&q.y>590?600:(q.y<590&&abs(q.x-yard.door)<220&&p.y<yard.roof+6?yard.roof:600)
  q.x+=far?sign(d)*min(abs(d)*.09+.6,5.2):0;q.y+=clamp(want-q.y,-7,9);q.run=far?1:0
  q.f=far?sign(d):sign((m||p).x-q.x)||1
 }

 // ---- The summit. No menu: the ground goes, he hangs on your scarf, and there is one button.
 const cliff={hold:1016,rim:1060,hang:1090,need:400,lost:72}
 // A new face needs a new number, because the picture of a fighter is made once.
 function unmask(s,p,kind='cesarz2'){
  const id=s.next++;s.pads[id]=s.pads[p.id];delete s.pads[p.id];p.id=id;p.kind=kind
  for(const o of heroes(s))Object.assign(o,{chase:-1,tie:-1,tied:0,act:null})
 }
 // The last blow does not kill him.
 function downfall(s){
  const g=s.saga,p=s.players.find(o=>data.foes[o.kind]?.last&&!o.dead),e=p&&now(s,'revive')
  if(e&&e.a===p.id&&!s.echo){
   s.fx=s.fx.filter(q=>q!==e)
   if(p.ai.phase<1){p.revive=1;return}
   reward(s,p);unmask(s,p,'mistrz');Object.assign(p,{boss:false,team:2,poise:0,broken:0,warn:0,hide:0,stance:0,act:null,hp:p.max});p.ai.act=p.ai.seq=null
   g.haz=[];g.fallen=p.id;g.hush=1;s.shots=[]
  }
  const m=g.fallen&&s.players.find(o=>o.id===g.fallen)
  if(m){m.down=999;m.inv=9;m.x+=(1130-m.x)*.05}
 }
 function brink(s){
  const g=s.saga,p=alive(s).sort((a,b)=>b.x-a.x)[0],m=teacher(s)||recruit(s,'mistrz',1130,600)
  Object.assign(m,{team:2,boss:false,vx:0,vy:0,down:999,inv:999,held:-1})
  g.edge={k:'crack',t:0,by:p.id,m:m.id,h:0,slip:0,slack:0,held:0,from:[m.x,m.y,...heroes(s).map(o=>o.x)]}
  for(const o of heroes(s))o.chain={n:0,fam:[],ttl:0,to:-1}
  g.hush=1;g.say=null;g.fallen=0;s.talk=null;s.time=max(s.time,151);m.hp=m.max
  return true
 }
 const ease=(a,b,k)=>a+(b-a)*(1-(1-k)**3)
 // Real hands decide; machines only when nobody else is there.
 function grips(s){
  const people=s.roster.filter(r=>!r.bot)
  return people.length?people.filter(r=>s.pads[r.id].b&THROW).length:s.robot===1?0:1
 }
 const falls={
  crack(s,e,p,m){
   if(e.t===1)kit.emit(s,'quake',cliff.rim+90,600)
   if(e.t===44){s.blocks[1]=s.blocks[3]=0;m.down=0;kit.emit(s,'quake',cliff.rim+60,600)}
   heroes(s).forEach((o,i)=>{if(!o.dead&&(o===p||o.x>930)){const to=o===p?cliff.hold:900-i*50;o.x=ease(e.from[2+i],to,clamp((e.t-30)/36,0,1));o.y=600;o.f=1;o.vx=0}})
   const k=clamp((e.t-44)/32,0,1);m.x=ease(e.from[0],cliff.hang,k);m.y=e.from[1]+(694-e.from[1])*k*k
   if(e.t===58){kit.emit(s,'lash',p.x,p.y-50,{a:p.id});p.tie=m.id;p.tied=9999}
   if(e.t<76)return
   kit.emit(s,'grip',m.x,m.y-50,{a:p.id});m.held=p.id;p.act={k:'leash',age:0,hits:[],hit:false,ang:0,to:m.id};Object.assign(e,{k:'hang',t:0})
  },
  hang(s,e,p,m){
   const n=grips(s),g=s.saga
   if(n){e.h+=n>1?1.6:1;e.held=1;e.slack=0;e.slip=max(0,e.slip-.5)}
   // Silence is an answer too, but it is given a lot of time.
   else if(++e.slack>(e.held?45:540))e.slip+=e.held?1.25:.55
   if(e.jerk===undefined&&e.h>140||e.jerk===1&&e.h>285){e.jerk=(e.jerk||0)+1;e.slip+=24;kit.emit(s,'grip',p.x,560,{a:p.id})}
   if(e.h>=26&&!e.told){e.told=1;say(s,'edPull')}
   if(e.h>=235&&e.told===1){e.told=2;say(s,'edNow')}
   if(!e.held&&e.slack===210)say(s,'edWait')
   const d=94-48*e.h/cliff.need+e.slip
   m.x=cliff.hang+sin(e.t/34)*5;m.y=600+d;m.f=-1;p.x=cliff.hold+e.slip*.24-e.h*.05+(n?sin(e.t/2)*.7:0);p.tie=m.id;p.tied=9999
   e.pull=n;cue(s,n||e.held?'':'hold')
   if(e.h>=cliff.need)Object.assign(e,{k:'up',t:0,from:[m.x,m.y,p.x]})
   else if(e.slip>cliff.lost)Object.assign(e,{k:'gone',t:0,from:[m.x,m.y,p.x]})
  },
  up(s,e,p,m){
   const k=clamp(e.t/34,0,1);cue(s,'')
   m.x=ease(e.from[0],1000,k);m.y=e.from[1]+(600-e.from[1])*min(1,k*1.5)-sin(k*PI)*26;p.x=ease(e.from[2],940,k)
   if(e.t===34){kit.emit(s,'thud',m.x,600);m.held=-1;m.down=999;Object.assign(p,{tie:-1,tied:0,act:null,down:12})}
   if(e.t>190)settle(s,1)
  },
  gone(s,e,p,m){
   cue(s,'')
   if(e.t===1)Object.assign(p,{tie:-1,tied:0,act:null})
   m.x=e.from[0];m.y=e.from[1]+e.t*e.t*.2
   if(e.t===60){m.hide=99999;p.down=12}
   if(e.t>230)settle(s,0)
  }
 }
 function hang(s){
  const e=s.saga.edge,p=s.players.find(o=>o.id===e.by),m=s.players.find(o=>o.id===e.m)
  e.t++;voice(s)
  for(const id in s.pads)s.pads[id].tap=0
  falls[e.k](s,e,p,m)
 }
 // What the hands did becomes what is told.
 function settle(s,up){
  const g=s.saga,f=s.world.f;g.edge=g.say=g.cue=null
  for(const p of alive(s))p.down=0
  if(!up)s.players=s.players.filter(p=>p.kind!=='mistrz')
  s.world.f.maskG=data.wrath(s.world)>1?1:0
  speak(s,!up?'maska':f.prawda&&f.medal===3?'lancuch':'reka')
 }
 // ---- After the fall only his mask is left. It is yours to throw, or to wear.
 function hush(s){
  const e=s.saga.last;if(!e)return
  e.grip=alive(s).filter(p=>s.pads[p.id].b&THROW).map(p=>p.id)
 }
 const idle=s=>s.roster.every(r=>r.bot)?60:900
 function lift(s,p){Object.assign(s.saga.mask,{k:s.world.f.maskG?'wear':'throw',t:0,by:p.id});p.f=1;kit.emit(s,'pick',p.x,p.y-60,{a:p.id});say(s,'maskaC')}
 function farewell(s){
  const m=s.saga.mask,p=s.players.find(o=>o.id===m.by)||alive(s)[0];m.t++
  if(m.k==='wait'){if(m.t>idle(s))lift(s,p);return}
  p.vx=0;if(m.k==='wear'&&m.t===110){p.mask=1;kit.emit(s,'latch',p.x,p.y-60)}
  if(m.k==='throw'&&m.t===110){m.from=[Math.round(p.x+20),Math.round(p.y-70)];kit.emit(s,'swing',p.x,p.y-60,{a:p.id,k:'throw'})}
  if(m.t>300)orders.show(s,s.world.f.maskG?'cesarz':'przepasc')
 }
 // ---- The last picture. Short acts behind a curtain, almost no words, one gesture for the player.
 // k ending, n act, t its age, cast the people in it, ask the thing to do, cut the curtain.
 const who=(k,x,more={})=>({k,x,y:600,f:-1,...more})
 const shown=(w,k)=>w.f[k]==='dar'
 const acts={
  dom:[(s,e)=>{Object.assign(e,{sky:'hill',house:1});e.cast=[who('mistrz',1210,{do:'broom',f:1}),who('kat',1395,{do:'hammer',f:1}),who('kowal',1800,{do:'gong',f:1}),who('miko',1290,{to:1700}),who('tosia',1090,{f:1})]},
   (s,e)=>{Object.assign(e,{sky:'dusk',house:3,cup:-1});e.cast=[who('mistrz',1330,{do:'sit',f:1}),who('tosia',1385),who('miko',1640),who('kat',1730),who('sokol',1800)]},
   (s,e)=>{Object.assign(e,{sky:'dusk',night:1,house:3,shut:1,home:1,cast:[]})}],
  stol:[(s,e)=>{Object.assign(e,{sky:'dusk',house:3,table:1,cups:0});e.cast=[who('mistrz',1080,{f:1}),who('tosia',1175,{f:1,seat:1}),...seats.filter(([k])=>shown(s.world,k)).map(([k,x])=>who(k,x,{seat:1}))]},
   (s,e)=>{Object.assign(e,{sky:'hill',night:1,house:3,table:1,cups:9,lit:1});sit(s)}],
  przepasc:[(s,e)=>{Object.assign(e,{sky:'dusk',night:1,house:3,roof:1,rise:-520,cup:shown(s.world,'sokol')?0:-1});s.blocks[2]=1;heroes(s).forEach((p,i)=>Object.assign(p,{x:1420-i*44,y:373,vy:0,f:1}));e.cast=[who('miko',1582,{y:374}),who('tosia',1626,{y:374})]}],
  cesarz:[(s,e)=>{Object.assign(e,{sky:'grove',house:3});e.cast=[who('dzieci',1330),who('nowa',1420)]},
   (s,e)=>{Object.assign(e,{sky:'grove',night:1,house:3});e.cast=[who('dzieci',1250,{to:900}),who('nowa',1300,{to:860})]}],
  lancuch:[(s,e)=>{Object.assign(e,{sky:'grove',scarves:13});e.cast=[who('jodla',1000,{f:1}),who('mistrz',1610),who('miko',1690),who('tosia',1740)]},
   (s,e)=>{Object.assign(e,{sky:'dusk',house:3,wide:1,scarves:0});heroes(s).forEach((p,i)=>Object.assign(p,{x:1230-i*50,f:1}));e.cast=[who('mistrz',1330,{f:1}),who('miko',1395),who('tosia',1700),...['kat','sokol'].filter(k=>shown(s.world,k)).map((k,i)=>who(k,1770+i*70))]}]
 }
 const seats=[['kat',1290],['sokol',1375],['masz',1460],['kowal',1555]]
 const sit=s=>heroes(s).forEach((p,i)=>Object.assign(p,{x:1650+i*60,f:-1,vx:0}))
 function curtain(s){
  const k=s.world.f.epi in acts?s.world.f.epi:'dom'
  s.time=max(s.time,151);s.saga.last={k,n:0,t:0,cast:[],veil:1,cut:41,sky:'dusk',night:0,cup:-1};s.saga.hush=k==='dom'||k==='lancuch'?0:1
  s.blocks[2]=0;for(const p of heroes(s)){p.mask=k==='cesarz'?1:0;p.gun=null}
  acts[k][0](s,s.saga.last)
 }
 // A deed waits for a hand. It returns true once, in the moment it is done.
 function deed(s,e,x,label){
  if(e.done)return false
  if(!e.did&&e.ripe<idle(s)){e.ripe++;e.ask={x,label};return false}
  e.done=e.t;e.ask=null;return true
 }
 const inside=(s,e)=>{e.shut=1;for(const p of heroes(s))p.hide=99999;kit.emit(s,'latch',1500,540)}
 const plays={
  dom(s,e){
   if(!e.n){if(e.t===80)say(s,'epDom1');if(e.t===130||e.t===250)kit.emit(s,'bell',1850,520,{n:2});return e.t>400}
   if(e.n===1&&e.t===90)e.cup=1;if(e.n===1&&e.t===170){e.cup=-1;say(s,'epDom2')}
   if(e.t>300)for(const q of e.cast)q.to=q.k==='mistrz'&&e.t<430?q.x:1500
   if(e.n===1&&e.t===400)say(s,'epDom3')
   if(e.n===1&&e.t<520)return
   if(e.n>1)return e.t>330
   if(deed(s,e,1500,'Zamknij')){inside(s,e);say(s,'epKlik')}
   return e.done&&e.t>e.done+110
  },
  stol(s,e){
   const m=e.cast[0]
   if(e.n)return e.t>230
   if(e.t>40&&!e.back){m.to=1660;e.cups=seats.filter(([,x])=>m.x>x-30).length;if(m.x>1640)e.back=e.t}
   if(!e.back)return
   m.to=1100;if(e.t===e.back+30)say(s,'epStol1')
   if(e.t<e.back+80)return
   if(deed(s,e,1650,'Usiądź')){sit(s);say(s,'epStol2')}
   if(e.done)sit(s)
   return e.done&&e.t>e.done+330
  },
  przepasc(s,e){
   if(e.t===60)say(s,'evCount')
   if(e.t<230)return
   if(!e.from){
    const q=e.grip?.[0];if(q!==undefined){e.by=q;e.glow=(e.glow||0)+1}else if(e.glow>20||++e.ripe>idle(s)){const p=s.players.find(o=>o.id===e.by)||alive(s)[0];e.from=[Math.round(p.x+18),Math.round(p.y-70)];e.flown=s.saga.time;e.done=e.t;e.glow=1}else e.glow=0
    e.by??=0;return cue(s,e.from||q!==undefined?'':'hold')
   }
   const d=e.t-e.done
   if(d===110)e.extra=s.saga.time
   if(shown(s.world,'sokol')){if(d===200)e.cast.push(who('sokol',1330,{y:374,to:1490,f:1}));if(d===330){e.cup=-1;say(s,'epPrz2')}}
   else if(d===260)say(s,'epPrz1')
   return d>580
  },
  cesarz(s,e){
   const p=alive(s)[0]
   if(!e.n){if(e.t===70)say(s,'epCes1');if(e.t>190){e.cast[0].to=e.t%180<90?p.x+60:p.x+330;e.cast[1].to=e.t%200<100?p.x+400:p.x+130}return e.t>430}
   if(e.t<140)return
   if(deed(s,e,1500,'Zamknij'))inside(s,e)
   if(!e.done)return
   const d=e.t-e.done;if(d===6)say(s,'epKlik2');if(d===80)kit.emit(s,'latch',1500,540)
   if(d===200)e.fire=s.saga.time
   return d>440
  },
  lancuch(s,e){
   if(!e.n){if(e.t>60&&deed(s,e,1360,'Zawiąż')){e.scarves=14;e.tied=s.saga.time;kit.emit(s,'grip',1360,440)}if(e.done&&e.t===e.done+90)say(s,'epLan1');return e.done&&e.t>e.done+330}
   if(e.t===80)say(s,'epLan2');return e.t>400
  }
 }
 function epilogue(s){
  const e=s.saga.last;e.ripe??=0
  for(const q of e.cast){const d=(q.to??q.x)-q.x;q.run=abs(d)>4?1:0;if(q.run){q.f=sign(d);q.x+=sign(d)*min(abs(d),['miko','tosia','dzieci','nowa'].includes(q.k)?3.2:1.9)}}
  if(e.shut||e.k==='dom'&&e.n)e.cast=e.cast.filter(q=>q.to!==1500||abs(q.x-1500)>8)
  if(e.cut){
   e.cut++;e.veil=e.cut<41?e.cut/40:max(0,1-(e.cut-41)/50)
   if(e.cut===41){
    if(!acts[e.k][e.n+1])return orders.end(s,e.k)
    e.n++;Object.assign(e,{t:0,did:0,done:0,ripe:0,ask:null});acts[e.k][e.n](s,e)
   }
   if(e.cut>90)e.cut=0
   if(e.cut&&e.cut<41)return
  }
  e.t++;if(plays[e.k](s,e)&&!e.cut){e.cut=1;e.ask=null}
 }

 // ---- One rule for every region. It is announced, it spares nobody, and thrown bodies set it off.
 // Wind over the roofs: calm, then streaks for a second, then a push for whoever is in the air.
 const wind=s=>{
  if(chapter(s).law!=='wind'||s.saga.hush)return null
  const t=s.saga.time%420,d=(s.saga.time/420|0)%2?-1:1
  return t<210?null:{d,warn:t<270,t:t-270}
 }
 function gust(s){
  const w=wind(s);if(!w||w.warn)return
  for(const p of s.players){
   if(p.dead||p.ground>=0||p.held>=0||p.act?.k==='swing'||p.chase>=0)continue
   const far=p.stun||p.flung;if(p.vx*w.d<(far?21:9))p.vx+=w.d*(far?.75:.2)
   if(far&&p.vy>-3)p.vy-=.2
  }
 }
 const rest0=460
 function laws(s){
  const g=s.saga,c=chapter(s);if(!c.rigs||s.echo)return
  g.law??=c.rigs.map(()=>0)
  c.rigs.forEach((q,i)=>{
   if(g.law[i])return g.law[i]--
   if(!g.on&&g.hunt!==1)return
   if(q.x<g.l||q.x>g.r)return
   const inBox=(x,y)=>abs(x-q.x)<30&&y>q.y-165&&y<q.y+6
   const body=s.players.find(o=>o.team===1&&!o.dead&&o.stun&&o.held<0&&hypot(o.vx,o.vy)>5&&(o.flung||o.byAt>s.time-60)&&inBox(o.x,o.y-o.h/2))
   const silk=!body&&alive(s).find(o=>o.act?.k==='scarf'&&o.act.tip&&!o.act.back&&inBox(...o.act.tip))
   if(!body&&!silk)return
   g.law[i]=rest0;if(silk)silk.act.back=1
   const by=silk?silk.id:s.roster[body.by]?body.by:alive(s)[0]?.id??-1
   kit.emit(s,'rig',q.x,q.y-90,{k:q.k,a:by,d:body?sign(body.vx)||1:sign(silk.f)||1})
   const d=body?sign(body.vx)||1:-silk.f
   sets[q.k](s,q,by,d)
   // The post stops whoever hits it, right under what comes next.
   if(body)Object.assign(body,{x:q.x+d*8,vx:d*1.2,vy:-3,flung:0,stun:max(body.stun,58)})
  })
 }
 const blast=(s,by,h)=>{threat(s,null,{power:1,all:1,...h});s.saga.haz.at(-1).by=by}
 const sets={
  cargo(s,q,by,d){blast(s,by,{k:'crate',x:q.x+d*36,w:170,y:q.y-150,h:150,warn:42,live:8,dmg:30})},
  ladle(s,q,by,d){blast(s,by,{k:'fire',x:q.x+d*40,w:210,y:q.y-190,h:190,warn:46,live:26,dmg:32})},
  tree(s,q,by){blast(s,by,{k:'snow',x:q.x,w:300,y:q.y-170,h:170,warn:38,live:10,dmg:15})},
  bamboo(s,q,by,d){blast(s,by,{k:'whip',x:q.x+d*70,w:230,y:q.y-120,h:120,warn:26,live:8,dmg:14,push:d*15})},
  // The drum hurts nobody. It only makes the guards forget what they were about to do.
  drum(s,q,by){
   kit.emit(s,'quake',q.x,q.y)
   for(const o of rivals(s))if(abs(o.x-q.x)<460&&o.held<0){o.act=null;o.warn=0;o.guard=0;if(o.ai)Object.assign(o.ai,{mode:'idle',t:80,seq:null,act:o.boss?o.ai.act:null});if(o.boss)o.poise=max(1,o.poise-26);else o.stun=max(o.stun,62)}
  }
 }
 function wound(s,o,dmg){if(s.roster[o.id]&&s.saga)s.saga.hurt=(s.saga.hurt||0)+dmg}
 function phase(s){if(s.phase==='talk')s.saga.edge?hang(s):talk(s);else if(s.phase==='menu')menu(s);else if(s.phase==='lost')lost(s)}
 brawl.plug(k=>{kit=k;return {wear,begin,open,before,after,phase,resume,wound,fresh,map:s=>data.spots[s.world.at],bad:['Klątwa mydła','Głębokie kieszenie','Zbrojownia','Szybki palec','Rykoszet','Dwa w cenie jednego','Gruby kaliber','Wybuchowy charakter','Samonaprowadzanie','Kurnik','Pożegnalny prezent']}})
 return {more,again,sound,progress,chapter,zone,def,floorAt,data,story,fresh,atHand,usable,choose,next,dark,need,travel,wind}
})()
if(typeof module!=='undefined')module.exports=Saga
