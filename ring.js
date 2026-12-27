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
 function fighter(i,style){
  return {x:i?630:330,y:0,v:0,dx:0,f:i?-1:1,hp:100,bar:0,style,
   stun:0,guard:0,cool:0,move:0,age:0,chain:0,link:0,queue:0,ttl:0,flash:0}
 }
 function create(){
  return {phase:'pick',wins:[0,0],sets:[0,0],ready:[false,false],styles:[0,1],
   stage:0,chooser:0,winner:-1,round:1,time:2700,wait:0,freeze:0,
   players:[fighter(0,0),fighter(1,1)],edge:52,serial:0,event:null}
 }
 function pick(s,i,kind,n){
  if(s.phase==='fight'||s.ready[i])return
  if(kind==='style'&&Number.isInteger(n)&&styles[n])s.styles[i]=n
  if(kind==='stage'&&s.chooser===i&&Number.isInteger(n)&&stages[n])s.stage=n
  if(kind!=='ready')return
  s.ready[i]=true
  if(!s.ready.every(Boolean))return
  if(s.phase==='end'){s.wins=[0,0];s.round=1}
  else if(s.phase==='break')s.round++
  Object.assign(s,{phase:'fight',time:2700,wait:150,edge:52,freeze:0,event:null,
   players:s.styles.map((style,id)=>fighter(id,style))})
 }
 function attack(p){
  // wind-up, active frames, total duration, reach, damage
  const a=styles[p.style]
  if(p.move===RUSH)return [12,7,43,123,26]
  if(p.move===BREAK)return [21,5,49,121,20]
  if(p.chain===3)return [10,4,36,105,16]
  return [a[2],4,a[2]+13,a[3],a[5]]
 }
 function action(p,bits,tap){
  if(tap&(JAB|BREAK|RUSH|JUMP)){
   p.queue=tap&(JAB|BREAK|RUSH|JUMP);p.ttl=8
  }
  if(p.ttl--<=0)p.queue=0
  p.running=false
  if(p.stun||p.move)return
  const dir=Number(!!(bits&RIGHT))-Number(!!(bits&LEFT))
  if((bits|tap)&GUARD&&!p.y&&!p.cool){
   if(++p.guard>=60){p.guard=0;p.cool=38}
   return
  }
  if(p.guard>0&&p.guard<7&&!p.queue){p.guard++;return}
  if(p.guard){p.guard=0;p.cool=15}
  p.running=!!dir
  p.x+=dir*styles[p.style][4]
  const q=p.queue
  if(!q)return
  p.queue=0
  if(q&JUMP){if(!p.y)p.v=14;return}
  if(q&RUSH&&p.bar>=100){p.move=RUSH;p.bar=0}
  else if(q&BREAK)p.move=BREAK
  else if(q&JAB)p.move=JAB
  else return
  p.chain=p.move===JAB&&p.link?p.chain%3+1:1
  p.age=0;p.running=false;p.used=false
 }
 function move(s,p,b,t){
  for(const k of ['cool','stun','flash','link'])if(p[k])p[k]--
  if(p.move&&++p.age>=attack(p)[2])p.move=0
  action(p,b,t)
  if(p.move&&p.age<attack(p)[0])p.x+=p.f*(p.move===RUSH?17:p.style===2?3:1.4)
  p.x+=p.dx;p.dx*=.82
  p.y=Math.max(0,p.y+p.v);p.v=p.y?p.v-(s.stage===2?.55:.86):0
  if(s.stage===3&&(p.x<s.edge||p.x>960-s.edge)&&Math.abs(p.dx)>6){
   p.dx*=-.75;p.hp=Math.max(0,p.hp-6);p.flash=10
  }
  p.x=Math.max(s.edge,Math.min(960-s.edge,p.x))
 }
 function contact(p,o){
  if(!p.move||p.used)return
  const [wind,duration,,reach,dmg]=attack(p)
  if(p.age<wind||p.age>=wind+duration||Math.abs(p.y-o.y)>84)return
  const gap=(o.x-p.x)*p.f
  if(gap<0||gap>reach)return
  p.used=true
  if(o.guard&&o.guard<=10)return {parry:true,dmg:0}
  const block=o.guard&&p.move!==BREAK
  return {dmg:block?2:dmg,block,heavy:p.move!==JAB||p.chain===3,breaks:!!o.guard&&!block}
 }
 function hit(s,p,o,h){
  if(!h)return
  const target=h.parry?p:o
  target.hp=Math.max(0,target.hp-h.dmg)
  target.dx=(h.parry?-1:1)*p.f*(h.heavy?17:h.block?5:7)
  target.flash=h.block?0:8
  if(!h.block){
   target.stun=h.parry?31:h.heavy?22:14
   target.move=target.guard=target.link=0
  }
  if(!h.parry&&!h.block&&!h.heavy)p.link=35
  p.bar=Math.min(100,p.bar+(h.parry?0:h.block?4:14))
  o.bar=Math.min(100,o.bar+(h.parry?33:9))
  s.freeze=h.parry?7:h.heavy?6:3
  const label=h.parry?'PARADA':h.block?'BLOK':h.breaks?'PRZEŁAMANIE':'−'+h.dmg
  s.event={id:++s.serial,x:target.x,y:target.y,label,life:27}
 }
 function finish(s,a,b){
  const w=a.hp===b.hp?-1:a.hp>b.hp?0:1
  s.winner=w;s.chooser=w<0?1-s.chooser:1-w
  s.ready=[false,false];s.phase='break'
  if(w>=0&&++s.wins[w]===3){s.phase='end';s.sets[w]++}
 }
 function step(s,held,taps){
  if(s.phase!=='fight')return
  if(s.wait){s.wait--;return}
  if(s.freeze){s.freeze--;return}
  if(s.event&&!--s.event.life)s.event=null
  s.time--
  if(s.stage===1)s.edge=Math.min(342,52+(2700-s.time)*.18)
  const [a,b]=s.players
  s.players.forEach((p,i)=>move(s,p,held[i],taps[i]))
  const sign=a.x<=b.x?1:-1
  if(Math.abs(a.y-b.y)<95&&Math.abs(a.x-b.x)<48){
   const mid=Math.min(936-s.edge,Math.max(s.edge+24,(a.x+b.x)/2))
   a.x=mid-sign*24;b.x=mid+sign*24
  }
  if(!a.move)a.f=sign
  if(!b.move)b.f=-sign
  // Resolve both contacts from the same frame so trades work in either seat.
  const first=contact(a,b),second=contact(b,a)
  hit(s,a,b,first);hit(s,b,a,second)
  if(!s.time||!a.hp||!b.hp)finish(s,a,b)
 }
 return {styles,stages,create,pick,step,attack}
})()
if(typeof module!=='undefined')module.exports=Ring
