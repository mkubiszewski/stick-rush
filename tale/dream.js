'use strict'
// One dream, three times. The same rings, the same lamps, the same man. What changes is what the hands of the player do.
// Chapters borrow the map and the beats: Dream.map, Dream.first(next), Dream.again(next), Dream.last(next).
const Dream=(()=>{
const RINGS=[[400,300],[740,240],[1090,290],[1440,200],[1800,260],[2160,170],[2520,230],[2880,300],[3240,210],[3600,270],[3950,240]]
const LAST=RINGS[RINGS.length-1][0],SHORE=5000,EDGE=5560,MAN=5620,CLOUDS=640
const map={sky:'tail',night:true,name:'Sen',w:6200,solids:[[SHORE,600,EDGE-SHORE,44,0],[EDGE,600,130,44,0]],hooks:RINGS}
const {min,max,round,abs}=Math
const lit=t=>t.g.lit,far=t=>max(0,...lit(t))
const swinging=p=>p.act?.k==='swing'

// ---- Flying. Nothing here can be lost, and nothing here happens by itself.
function takeoff(t,b,x=RINGS[0][0]){
 const g=t.g;t.keys('THROW');Object.assign(g,{puff:[],bare:1,nosafe:1,r:MAN-50})
 b.fly=0;b.x=x-120;b.hang=1;b.fin=0
 t.all.forEach((p,i)=>{p.hold='';p.x=b.x-i*50;p.y=430+i*26})
}
// Before the first ring the whole world waits for one finger.
function hanging(t,b){
 t.all.forEach((p,i)=>{if(p.act)return;p.x=b.x-i*50;p.y=430+i*26;p.vx=.01;p.vy=0;p.ground=-1})
 t.cue('hold')
 if(t.p.act){b.hang=0;for(const p of t.all)p.vx=10}
}
function rings(t){
 for(const p of t.all)if(swinging(p)&&p.act.age===1){
  const a=p.act,x=a.at[0];if(abs(a.spin)*a.len<13)a.spin=13/max(60,a.len)
  if(!lit(t).includes(x)){lit(t).push(x);t.g.flare=[x,t.time];t.emit('lampon',x,a.at[1],{n:lit(t).length})}
 }
}
// A cloud gives a body back in front of the ring that comes next. It never carries anybody past one.
function clouds(t,shore){
 for(const q of t.all){
  if(q.y<CLOUDS||q.vy<=0||q.x>shore-40)continue
  const next=RINGS.find(r=>r[0]>far(t)),to=next?next[0]-120:shore+90
  q.stun=0;t.push(q,t.clamp((to-q.x)/40,-11,11),-17);t.g.puff=[...t.g.puff.slice(-3),[round(q.x),t.time]];t.emit('spring',q.x,CLOUDS)
 }
}
// The last ring throws whoever lets go of it at the right moment across the whole sky.
function finale(t,b){
 const p=t.p
 if(!b.fin&&b.was&&!swinging(p)&&far(t)>=LAST&&p.vx>2){b.fin=b.t;t.g.flare=[0,t.time];t.emit('bellbig',p.x,p.y,{n:1});t.push(p,15,-16);for(const q of t.all)if(q!==p){q.x=p.x-60;q.y=p.y;t.push(q,15,-16)}}
 b.was=swinging(p)
 if(!b.fin)return
 const n=b.t-b.fin
 for(const q of t.all)if(q.ground<0&&n<110){q.vy-=.34;q.vx=max(q.vx,q.x>SHORE+140?5:12.5)}
 if(p.ground<0)t.cam({x:p.x+90,y:p.y-10,z:.8+min(.35,n/300),k:.09})
}
function fly(t,b){
 b.fly++
 if(b.hang)return hanging(t,b),false
 rings(t);clouds(t,SHORE);finale(t,b)
 const a=swinging(t.p)?t.p.act:null;if(b.fin||far(t)>=LAST&&!a)t.cue();else t.cue(a?a.spin>0&&a.ang>.5?'go':a.age>10?null:'hold':'hold')
 if(!(t.p.x>SHORE&&t.p.ground>=0))return false
 t.cue();t.cam();return true
}
// ---- 1. A floor gives way. The scarf reaches what he carries, not him.
const first=next=>({map:'dream',at:[280,430],check:true,
 set(t){t.npc('cien',MAN,undefined,{hold:'lantern',f:1})},
 start(t,b){t.mood(1);t.tune('tail');t.g.lit=[];takeoff(t,b);b.s=0;b.at=0},
 step(t,b){
  const c=t.who('cien'),p=t.p,to=k=>{b.s=k;b.at=b.t},age=b.t-b.at
  if(!b.s){if(fly(t,b)){to(1);t.mood(0);t.hush(1);t.goal(EDGE-20)}return}
  if(b.s===1){t.cam({x:5430,y:500,z:1.5,k:.04});if(p.x>5400||age>400){to(2);t.g.still=1;t.face(c,-1)}return}
  if(b.s===2){
   t.cam({x:5430,y:500,z:1.5,k:.04});if(age===34)t.pose(c,'wave');if(age===70)t.emit('creak',MAN,600)
   if(age===96){t.g.still=0;t.hide(1);t.emit('plank',MAN+5,600,{n:1});t.pose(c,'flail');t.drop1(c,{v:1.1,to:4900});to(3)}
   return
  }
  // One hand too late, and it is the hand of the player.
  if(b.s===3){
   if(age<150)t.cue('tap');t.cam({x:5520,y:600,z:1.7,k:.05})
   const thrown=p.act?.k==='scarf'&&p.act.age>4
   if(thrown||age>170){to(4);t.cue();c.part.st='away';if(thrown){c.hold='';t.f.lamp1=1;const l=t.put('swiatlo',c.x,c.y-34);b.lamp=l.id;t.emit('snag',c.x,c.y-34,{n:1})}}
   return
  }
  const l=t.prop(b.lamp);if(l){const u=min(1,age/22);l.x+=(p.x+16*p.f-l.x)*u*.4;l.y+=(p.y-44-l.y)*u*.4;if(u===1){t.take(l.id);p.hold='lantern'}}
  c.y+=1.6+age*.05;t.cam({x:5580,y:min(760,640+age),z:1.9,k:.05});if(age===24)t.g.still=1;if(age===96)t.cut(next,'#f3e7cf')
 }})
// ---- 2. This time every catch succeeds. He says thank you to none of them.
const again=next=>({map:'dream',at:[5200,600],check:true,
 set(t){t.npc('cien',MAN-60,undefined,{hold:'lantern',luggage:1,shoes:1,f:-1});t.put('sendrabina',MAN,600)},
 start(t,b){t.keys('THROW');t.mood(0);t.tune('tail');t.hush(.6);Object.assign(t.g,{lit:RINGS.map(r=>r[0]),puff:[],bare:1,nosafe:1,l:SHORE+20,r:EDGE+130});t.all.forEach(p=>{p.hold=''});b.n=0;b.s=0;b.at=0},
 step(t,b){
  const c=t.who('cien'),p=t.p,to=k=>{b.s=k;b.at=b.t},age=b.t-b.at;t.cam({x:5500,y:560,z:1.45,k:.05})
  if(b.s===0){if(age===(b.n?26:70))t.walk(c,MAN,1.5+b.n*.5,-1);if(age>(b.n?26:70)&&t.at(c,MAN,6)||age>360){to(1);c.go=null;c.x=MAN;c.part={st:'climb',reach:-1,v:b.n<3?.62:.95,vx:0,to:860,a:0}}return}
  if(b.s===1){
   if(b.n<3)t.cue('tap');else t.cue()
   if(c.part.st==='safe'){to(2);b.n++;t.hab.catches=max(0,(t.hab.catches||1)-1);t.cue();c.part=null;c.ground=0;t.g.lit=t.g.lit.slice(0,max(0,RINGS.length-b.n*3));t.emit('lampoff',c.x,c.y);t.g.dim=t.time;return}
   if(c.part.st==='down'||c.y>800){t.f.sen2=b.n?1:2;to(3)}
   return
  }
  // He dusts his coat, looks at her, and turns round.
  if(b.s===2){if(age===16)t.face(c,p);if(age===60&&b.n>3){t.f.sen2=0;t.cut(next,'#0b0e16');return}if(age===50)to(0);return}
  if(age===20){t.g.below=t.time;t.emit('lampon',MAN,800);t.hush(1)}if(age===130)t.cut(next,'#ffe9bd')
 }})
// ---- 3. The lamps are dark. Every one she reaches belongs to somebody.
const last=next=>({map:'dream',at:[2400,430],check:true,
 set(t){t.solid(5530,800,420,60,0,{look:'none'});t.npc('cien',MAN-70,undefined,{hold:'',luggage:1,shoes:1,f:-1});t.put('sendrabina',MAN,600)},
 start(t,b){t.mood(1);t.tune('lamp');t.g.lit=[];t.g.homes=1;t.g.lit=[RINGS[5][0]];takeoff(t,b,RINGS[6][0]);b.s=0;b.at=0},
 step(t,b){
  const c=t.who('cien'),to=k=>{b.s=k;b.at=b.t},age=b.t-b.at
  if(!b.s){if(fly(t,b)){to(1);t.mood(0);t.hush(.7);t.goal(c.x-70);t.keys('THROW')}return}
  if(b.down&&b.t-b.down>110)t.cam({x:4500,y:430,z:.62,k:.022});else t.cam({x:b.s<3?5470:5620,y:b.s<3?520:650,z:1.5,k:.04})
  if(b.s===1){if(age===30)t.pose(c,'wave');if(age===80)t.pose(c,'');if(t.near(t.p,c,130)){t.cue('hold');if(t.offer(c)>45){to(2);t.cue();t.goal();t.emit('took',c.x,540);t.f.sen3=1}}if(age>1500)to(2);return}
  if(b.s===2){if(age===20)t.walk(c,MAN,1.4,-1);if(age>20&&t.at(c,MAN,6)||age>200){to(3);c.go=null;c.x=MAN;c.part={st:'climb',reach:-1,v:1.5,vx:0,to:800,a:0,own:1};t.keys('HIT')}return}
  if(c.part?.st==='down'&&!b.down){b.down=b.t;c.x=MAN;c.luggage=0}
  if(!b.down)return
  const n=b.t-b.down;if(n===40){t.g.below=t.time;t.emit('lampon',MAN+80,760)}if(n===70)t.pose(c,'wave')
  if(n>90&&n%26===0&&t.g.lit.length<RINGS.length+1){const r=RINGS.find(r=>!t.g.lit.includes(r[0]));if(r)t.g.lit.push(r[0]);t.emit('lampon',r?r[0]:0,300)}
  if(n===390)t.cut(next,'#fff2cf')
 }})
return {map,first,again,last,RINGS,SHORE,MAN}
})()
if(typeof module!=='undefined')module.exports=Dream
