// Fixed 60 Hz. Only the host awards rounds. Input bits are also used by the touch pad.
const Ring = (() => {
 const LEFT=1, RIGHT=2, JUMP=4, JAB=8, BREAK=16, GUARD=32, RUSH=64
 const styles=[
  ['Bokser','Szybkie serie z bliska',6,82,5.1,10],
  ['Żuraw','Długie kopnięcia',10,114,4.7,12],
  ['Cień','Szybki ruch i doskok',8,91,6.2,9]
 ]
 const stages=[
  ['Port','Klasyczne starcie'],
  ['Prasa','Ściany się zsuwają'],
  ['Dachy','Wyższe skoki'],
  ['Kuźnia','Odbicia od ścian ranią']
 ]
 const rules=[
  ['Klasyk','Bez dodatków. Wygrywasz przez KO lub przewagę życia.'],
  ['Bomba','Cios lub parada oddaje bombę rywalowi. Po 6 s wybuch zabiera 32 HP.'],
  ['Pinball','Uderz kulę lub sparuj ją blokiem. Każde odbicie przyspiesza lot.'],
  ['Za burtę','Wypchnij rywala poza żółtą linię. Samemu nie da się wypaść.']
 ]
 function fighter(i,style){
  return {x:i?630:330,y:0,v:0,dx:0,f:i?-1:1,hp:100,bar:100,style,
   jumps:0,jumpBuffer:0,kickoff:0,rushBuffer:0,
   dive:false,launch:0,dash:0,reload:0,dir:0,hits:0,parries:0,passes:0,out:false,stun:0,guard:0,cool:0,move:0,age:0,chain:0,link:0,queue:0,ttl:0,flash:0}
 }
 function create(){
  return {phase:'pick',wins:[0,0],sets:[0,0],ready:[false,false],styles:[0,1],
   counter:null,marks:[],rule:1,bomb:-1,fuse:0,orb:null,outro:0,stage:0,chooser:0,winner:-1,round:1,time:2700,wait:0,freeze:0,
   players:[fighter(0,0),fighter(1,1)],edge:52,serial:0,event:null}
 }
 function pick(s,i,kind,n){
  if(s.phase==='fight'||s.ready[i])return
  if(kind==='style'&&Number.isInteger(n)&&styles[n])s.styles[i]=n
  if(kind==='stage'&&s.chooser===i&&Number.isInteger(n)&&stages[n])s.stage=n
  if(kind==='rule'&&s.chooser===i&&Number.isInteger(n)&&rules[n])s.rule=n
  if(kind!=='ready')return
  s.ready[i]=true
  if(!s.ready.every(Boolean))return
  if(s.phase==='end'){s.wins=[0,0];s.round=1}
  else if(s.phase==='break')s.round++
  Object.assign(s,{phase:'fight',counter:null,marks:[],time:2700,wait:120,edge:52,freeze:0,event:null,outro:0,
   bomb:-1,fuse:0,orb:s.rule===2?orb(75):null,
   players:s.styles.map((style,id)=>fighter(id,style))})
 }
 function attack(p){
  // wind-up, active frames, total duration, reach, damage
  const a=styles[p.style]
  if(p.move===RUSH)return [12,7,43,123,26]
  if(p.move===BREAK&&p.dive)return [12,5,39,112,22]
  if(p.move===BREAK)return [21,5,49,121,20]
  if(p.chain===3)return [10,4,36,105,16]
  return [a[2],4,a[2]+13,a[3],a[5]]
 }
 function jump(s,p){
  if(!p.jumpBuffer||p.jumps>=2)return
  p.jumpBuffer=0
  p.jumps++
  if(p.jumps===1){p.v=14;return}
  // The second push also works on the way down. Limit height on low-gravity roofs.
  const ceiling=s.stage===2?220:190
  const gravity=s.stage===2?.55:.86
  p.v=Math.min(16,Math.sqrt(Math.max(0,2*gravity*(ceiling-p.y))))
  p.kickoff=12;p.takeoffX=p.x;p.takeoffY=p.y
 }
 function action(s,p,bits,tap){
  if(tap&JUMP)p.jumpBuffer=7
  if(tap&RUSH)p.rushBuffer=14
  if(tap&(JAB|BREAK)){
   p.queue=tap&(JAB|BREAK);p.ttl=8
  }
  if(p.ttl--<=0)p.queue=0
  p.running=false
  if(p.stun||p.dash)return
  // Confirmed punches can flow straight into Rush, including during hit stop.
  if(p.rushBuffer&&p.bar>=100&&(!p.move||p.move===JAB&&p.used)){
   p.move=RUSH;p.bar=p.rushBuffer=p.queue=p.guard=p.jumpBuffer=p.age=0
   p.used=false;p.chain=1;p.link=0
   return
  }
  const dir=Number(!!(bits&RIGHT))-Number(!!(bits&LEFT))
  if(p.move===RUSH||p.move===BREAK&&p.dive)return
  if(!p.move||p.y)jump(s,p)
  if(p.move){
   if(p.y)p.x+=dir*3.5
   return
  }
  if(p.v>0)p.guard=0
  if(dir&&(tap&GUARD)&&!p.reload&&!p.y&&!p.v){
   p.dir=dir;p.dash=10;p.reload=69;p.guard=p.queue=0;p.cool=19
   return
  }
  if((bits|tap)&GUARD&&!p.y&&!p.v&&!p.cool){
   if(++p.guard>=60){p.guard=0;p.cool=38}
   return
  }
  if(p.guard>0&&p.guard<7&&!p.queue){p.guard++;return}
  if(p.guard){p.guard=0;p.cool=15}
  p.running=!!dir
  p.x+=dir*styles[p.style][4]*(p.y?1.24:1)
  const q=p.queue
  if(!q)return
  p.queue=0
  if(q&BREAK)p.move=BREAK
  else if(q&JAB)p.move=JAB
  else return
  p.dive=p.move===BREAK&&p.y>=45
  p.chain=p.move===JAB&&p.link?p.chain%3+1:1
  p.age=0;p.running=false;p.used=false
 }
 function move(s,p,b,t,opponentX,opponentY){
  p.bar=Math.min(100,p.bar+1/6)
  if(p.bar>99.999)p.bar=100
  for(const k of ['cool','stun','flash','link','dash','reload','jumpBuffer','kickoff','rushBuffer','launch'])if(p[k])p[k]--
  if(p.move&&++p.age>=attack(p)[2])p.move=0
  if(!p.move)p.f=opponentX>=p.x?1:-1
  action(s,p,b,t)
  if(p.dash)p.x+=p.dir*14
  if(p.move===BREAK&&p.dive&&p.age<12){
   p.x+=p.f*Math.max(0,Math.min(11,(opponentX-p.x)*p.f-60))
   p.v=-p.y/(12-p.age)
  }else if(p.move===RUSH&&p.age<attack(p)[0]){
   // Stop short of the target instead of carrying both fighters across the arena.
   const gap=(opponentX-p.x)*p.f
   p.x+=p.f*Math.max(0,Math.min(25,gap-60))
   if(p.y>opponentY)p.v=-Math.min(21,p.y-opponentY)
  }else if(p.move&&p.age<attack(p)[0])p.x+=p.f*(p.style===2?3:1.4)
  p.x+=p.dx;p.dx*=.82
  p.y=Math.max(0,p.y+p.v);p.v=p.y?p.v-(s.stage===2?.55:.86):0
  if(!p.y)p.jumps=0
  else if(!p.jumps)p.jumps=1
  const thrown=p.x<s.edge&&p.dx< -1||p.x>960-s.edge&&p.dx>1
  if(s.rule===3&&thrown&&p.stun){p.out=true;p.hp=0}
  if(!p.out&&s.stage===3&&(p.x<s.edge||p.x>960-s.edge)&&Math.abs(p.dx)>6){
   const dir=Math.sign(p.dx)
   p.dx*=-.75;p.hp=Math.max(0,p.hp-6);p.flash=10
   mark(s,p,dir,2)
  }
  p.x=Math.max(s.edge,Math.min(960-s.edge,p.x))
 }
 function contact(p,o){
  if(!p.move||p.used||o.dash>2||p.out||o.out)return
  const [wind,duration,,reach,dmg]=attack(p)
  if(p.age<wind||p.age>=wind+duration||Math.abs(p.y-o.y)>84)return
  const gap=(o.x-p.x)*p.f
  if(gap<0||gap>reach)return
  p.used=true
  if(o.guard&&o.guard<=10)return {parry:true,dmg:0}
  const block=o.guard&&p.move!==BREAK
  const kind=p.move===RUSH?'rush':p.move===BREAK?(p.dive?'slam':'lift'):'jab'
  return {kind,dmg:block?2:dmg,block,heavy:p.move!==JAB||p.chain===3,breaks:!!o.guard&&!block}
 }
 // Compact impact history for deterministic particles on both screens and in replays.
 function mark(s,p,direction,power,kind=''){
  s.marks.push([s.time,Math.round(p.x),Math.round(p.y),direction,p.hp?power:3,kind])
  if(s.marks.length>8)s.marks.shift()
 }
 function reaction(s,p,h,dir){
  if(h.block||h.parry)return
  mark(s,p,dir,h.heavy?2:1,h.kind)
  if(h.kind==='lift'&&!p.y){p.v=11;p.launch=24}
  if(h.kind==='slam'){p.v=p.y?-18:0;p.stun=28;p.dx*=.6}
 }
 function hit(s,p,o,h,trade){
  if(!h)return
  const target=h.parry?p:o
  if(h.parry)o.parries++
  else if(!h.block)p.hits++
  if(s.rule===1&&!h.block&&!trade)passBomb(s,target)
  target.hp=Math.max(0,target.hp-h.dmg)
  target.dx=(h.parry?-1:1)*p.f*(h.heavy?17:h.block?5:7)
  if(s.rule===3&&!h.block)target.dx*=1.6+(100-target.hp)/100
  target.flash=h.block?0:8
  if(!h.block){
   target.stun=h.parry?31:h.heavy?22:14
   target.move=target.guard=target.link=target.dash=0
  }
  reaction(s,o,h,p.f)
  if(!h.parry&&!h.block&&!h.heavy)p.link=35
  p.bar=Math.min(100,p.bar+(h.parry?0:h.block?4:14))
  o.bar=Math.min(100,o.bar+(h.parry?33:9))
  s.freeze=h.parry?7:h.heavy?6:3
  const label=h.parry?'PARADA':h.block?'BLOK':h.breaks?'PRZEŁAMANIE':h.kind==='rush'?'RUSH −26':h.kind==='slam'?'MŁOT −22':h.kind==='lift'?'WYBICIE −20':(p.move===JAB&&p.chain>1?p.chain+'×  ':'')+'−'+h.dmg
  impact(s,target,label,h.heavy||h.parry)
  if(h.parry){
   s.counter={owner:s.players.indexOf(o),id:s.serial,left:40,action:0,dir:o.f}
   s.freeze=0
  }
 }
 function impact(s,target,label,big){
  s.event={id:++s.serial,x:target.x,y:target.y,label,life:27,big}
 }
 function passBomb(s,target){
  const next=s.players.indexOf(target)
  if(next===s.bomb)return
  if(s.bomb<0)s.fuse=360
  else s.players[s.bomb].passes++
  s.bomb=next
 }
 function tickBomb(s){
  if(s.bomb<0||--s.fuse>0)return
  const p=s.players[s.bomb]
  p.hp=Math.max(0,p.hp-32);p.v=12;p.flash=14;p.stun=24
  p.move=p.guard=p.dash=0;s.bomb=-1;s.freeze=8
  mark(s,p,0,3,'bomb')
  impact(s,p,'BUM!  −32',true)
 }
 function orb(delay){
  return {x:480,y:69,speed:0,bounces:0,delay,last:-1,idle:120}
 }
 function swat(p,b){
  if(p.dash||Math.abs(p.y+70-b.y)>70)return false
  const gap=(b.x-p.x)*p.f
  if(p.guard&&p.guard<=10&&Math.abs(gap)<56)return true
  const [wind,duration,,reach]=attack(p)
  return p.move&&!p.used&&p.age>=wind&&p.age<wind+duration&&gap>=-15&&gap<reach+10
 }
 function tickOrb(s){
  const b=s.orb
  if(b.delay){b.delay--;return}
  if(!b.speed&&!--b.idle)b.speed=s.round%2?6:-6
  b.x+=b.speed
  if(b.x<s.edge||b.x>960-s.edge){
   b.x=Math.min(960-s.edge,Math.max(s.edge,b.x))
   b.speed*=-1;b.last=-1
  }
  const returns=s.players.map((p,i)=>b.last!==i&&swat(p,b))
  if(returns.every(Boolean)){s.orb=orb(25);return}
  const i=returns.indexOf(true)
  if(i>=0){
   const p=s.players[i]
   if(p.move)p.used=true
   p.passes++;p.bar=Math.min(100,p.bar+18)
   b.last=i;b.speed=p.f*Math.min(17,7+2*++b.bounces)
   s.freeze=3;impact(s,b,'×'+b.bounces,false)
   return
  }
  const victim=s.players.find((p,j)=>j!==b.last&&!p.dash&&Math.abs(p.x-b.x)<32&&p.y<80)
  if(!victim||!b.speed)return
  const damage=victim.guard?5:Math.min(32,12+4*b.bounces)
  victim.hp=Math.max(0,victim.hp-damage);victim.dx=b.speed
  if(!victim.guard)mark(s,victim,Math.sign(b.speed),2,'orb')
  victim.stun=16;victim.guard=victim.move=0;victim.flash=10
  s.freeze=6;impact(s,victim,'−'+damage,true);s.orb=orb(100)

 }
 // One player gets a short response window. Stage hazards and the clock pause together.
 function chooseCounter(s,c,tap){
  if(!(tap&(JAB|BREAK))){
   if(!--c.left){s.counter=null;s.event=null}
   return
  }
  const p=s.players[c.owner],o=s.players[1-c.owner]
  c.action=tap&BREAK?BREAK:JAB
  c.left=c.action===BREAK?24:9
  c.from=o.x;c.height=o.y;c.base=p.x
  const side=c.action===BREAK?-c.dir:c.dir
  // Leave enough room to swap places even when the defender is against a wall.
  c.pivot=Math.max(s.edge+60,Math.min(900-s.edge,p.x))
  c.to=Math.max(s.edge,Math.min(960-s.edge,c.pivot+side*94))
  p.guard=p.queue=p.rushBuffer=p.jumpBuffer=0
  o.dx=o.v=o.flash=o.launch=0
  s.event=null
 }
 function runCounter(s,taps){
  const c=s.counter,p=s.players[c.owner],o=s.players[1-c.owner]
  if(!c.action)return chooseCounter(s,c,taps[c.owner])
  const throwing=c.action===BREAK
  c.left--
  const t=1-c.left/(throwing?24:9)
  if(throwing){
   p.x=c.base+(c.pivot-c.base)*t
   o.x=c.from+(c.to-c.from)*t
   o.y=c.height*(1-t)+Math.sin(Math.PI*t)*142
   if(t>=.5){p.f=-c.dir;o.f=c.dir}
  }else{
   p.x=c.base+c.dir*Math.max(0,Math.abs(c.from-c.base)-52)*t
   o.y=c.height*(1-t)
  }
  if(c.left)return
  const damage=throwing?12:16
  p.hits++;p.cool=16;p.stun=8
  o.hp=Math.max(0,o.hp-damage);o.stun=22;o.flash=8
  o.dx=p.f*(throwing?14:10);o.y=o.jumps=0
  mark(s,o,p.f,2,throwing?'throw':'counter')
  impact(s,o,throwing?'RZUT −12':'KONTRA −16',true)
  s.freeze=6;s.counter=null
  if(!o.hp)s.outro=60
 }
 function finish(s,a,b){
  const w=a.hp===b.hp?-1:a.hp>b.hp?0:1
  s.winner=w;s.chooser=w<0?1-s.chooser:1-w
  s.ready=[false,false];s.phase='break'
  if(w>=0&&++s.wins[w]===3){s.phase='end';s.sets[w]++}
 }
 function step(s,held,taps){
  if(s.phase!=='fight')return
  if(s.outro){
   if(!--s.outro)finish(s,...s.players)
   return
  }
  if(s.wait){s.wait--;return}
  if(s.counter)return runCounter(s,taps)
  if(s.freeze){s.freeze--;return}
  if(s.event&&!--s.event.life)s.event=null
  s.time--
  if(s.stage===1)s.edge=Math.min(342,52+(2700-s.time)*.18)
  const [a,b]=s.players
  const ax=a.x,ay=a.y
  move(s,a,held[0],taps[0],b.x,b.y)
  move(s,b,held[1],taps[1],ax,ay)
  const sign=a.x<=b.x?1:-1
  if(!a.dash&&!b.dash&&Math.abs(a.y-b.y)<95&&Math.abs(a.x-b.x)<48){
   const mid=Math.min(936-s.edge,Math.max(s.edge+24,(a.x+b.x)/2))
   a.x=mid-sign*24;b.x=mid+sign*24
  }
  if(!a.move)a.f=sign
  if(!b.move)b.f=-sign
  // Resolve both contacts from the same frame so trades work in either seat.
  const first=contact(a,b),second=contact(b,a)
  hit(s,a,b,first,second);hit(s,b,a,second,first)
  if(s.rule===1)tickBomb(s)
  if(s.rule===2)tickOrb(s)
  if(s.counter&&(s.serial!==s.counter.id||s.players[s.counter.owner].stun))s.counter=null
  if(!s.time||!a.hp||!b.hp){s.counter=null;s.outro=60}
 }
 return {styles,stages,rules,create,pick,step,attack}
})()
if(typeof module!=='undefined')module.exports=Ring
