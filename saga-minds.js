// How foes think: they take turns, warn before a blow, and bosses run a list of announced specials. Also hazards with a mark first.
// Pure functions over the shared state; saga.js hands in the tools.
const SagaMinds=tools=>{
 const {brawl,gear,bits,def,alive,heroes,rivals,floorAt,factor,stage,recruit,far,kit,moveOf}=tools
 const {LEFT,RIGHT,UP,JUMP,GUARD}=bits,{abs,sign,min,max,atan2,hypot}=Math
 const clamp=(v,a,b)=>max(a,min(b,v))
 // Difficulty is what they understand, not only how hard they hit.
 // turns: how many may attack at once beyond one · rest: how long they wait between attacks · ward: how often a blow they see coming
 // meets a guard · flank: they take both sides · memory: the same string so many times in a row and they know it.
 const wits=[{turns:0,rest:1,ward:0,flank:0,memory:0,hop:0},{turns:0,rest:.75,ward:.16,flank:1,memory:4,hop:0},{turns:1,rest:.5,ward:.34,flank:1,memory:3,hop:0},{turns:1,rest:.34,ward:.5,flank:1,memory:2,hop:.3}]
 const wit=s=>wits[s.grade==='easy'?0:(stage(s)>1?2:1)+(s.grade==='hard'?1:0)]
 function press(s,p,b){const q=s.pads[p.id];q.tap|=b&~q.b;q.b=b}
 function think(s,p){
  const a=p.ai,d=def(p)
  if(p.broken&&!--p.broken){p.poise=p.poiseMax;p.inv=max(p.inv,24);a.t=10}
  if(p.hide)p.hide--
  if(p.meek&&!p.broken&&!p.stun)return p.go?travel(s,p):press(s,p,0)
  if(s.scene||p.stun||p.down||p.held>=0||p.frozen||p.broken){a.mode='idle';a.t=max(a.t,18);a.seq=a.act=null;p.warn=0;p.hide=0;press(s,p,0);return}
  const foe=target(s,p)
  if(!foe||!s.saga.on&&far(p,foe)>(p.sees||680)){
   const lead=d.ally&&alive(s)[0]
   if(lead&&abs(lead.x-p.x)>130)return walk(s,p,sign(lead.x-p.x))
   return p.go?travel(s,p):press(s,p,0)
  }
  p.go=null
  if(!d.ally&&!d.boss&&ward(s,p,a,d,foe))return
  if(p.stance&&a.act?.k!=='stance')p.stance=0
  if(d.boss)return command(s,p,a,d,foe)
  if(a.seq)return perform(s,p,a,foe)
  if(a.mode==='warn')return threaten(s,p,a,d,foe)
  if(a.mode==='go')return approach(s,p,a,d,foe)
  hover(s,p,a,d,foe)
  if(--a.t<=0&&(d.ally||turns(s)<(s.saga.crew||1)+(alive(s).length>1)+(rivals(s).length>2?wit(s).turns:0)+(s.grade==='hard'))){a.mode='go';a.t=140;a.guard=0}
 }
 // A blow that starts within reach may meet a guard, and after the guard comes an answer. A grab, the scarf or a heavy blow opens it.
 function ward(s,p,a,d,foe){
  const k=foe.act&&gear.moves[foe.act.k]?.[3]&&!foe.act.fake?s.time-foe.act.age:0,w=wit(s)
  if(!k||abs(k-(a.saw||0))<2)return false
  a.saw=k;const dx=foe.x-p.x
  if(abs(dx)>150||p.ground<0||p.act||a.mode==='warn'||d.shot&&abs(dx)>90)return false
  const known=knows(s,w),r=kit().rnd(s)
  if(known&&!(s.saga.told>s.saga.time)){s.saga.told=s.saga.time+900;kit().emit(s,'known',p.x,p.y-p.h-20,{a:p.id})}
  if(r>=(known?.85:w.ward))return false
  p.f=sign(dx)||p.f
  if(!known&&kit().rnd(s)<w.hop){press(s,p,0);p.vx=-p.f*10;p.vy=-4;p.ground=-1;a.mode='idle';a.t=min(a.t,12);return true}
  p.cover=22+kit().rnd(s)*16|0;p.guard=30;a.seq=null;a.mode='idle';press(s,p,GUARD);return true
 }
 // The last strings of the hero, each written down when the next one begins.
 const knows=(s,w)=>{const l=s.saga.wont||[],n=w.memory;return n>0&&l.length>=n&&l.slice(-n).every(k=>k===l.at(-1))}
 function remember(s){
  const g=s.saga
  for(const p of alive(s)){
   const q=(g.now??={})[p.id]||'',n=p.str||(p.act&&gear.moves[p.act.k]?.[3]?p.act.k:'')
   if(n===q)continue
   if(q&&!(p.str&&p.str.startsWith(q)))g.wont=[...(g.wont||[]).slice(-5),q]
   g.now[p.id]=n
  }
 }
 const turns=s=>s.players.filter(p=>p.team===1&&!p.dead&&p.ai&&(p.ai.mode!=='idle'||p.ai.seq)).length
 function target(s,p){
  const list=p.team?s.players.filter(o=>o.team===0&&!o.dead&&!o.npc):rivals(s)
  return list.sort((a,b)=>far(p,a)-far(p,b)+(s.roster[a.id]?0:p.team?260:0)-(s.roster[b.id]?0:p.team?260:0))[0]
 }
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
  if(round(s,p,a,d,foe))return
  const dir=near>gap+50?sign(dx):near<gap-60?-sign(dx):0
  if(d.guard&&near<200&&s.saga.time%160<120){p.f=sign(dx)||1;press(s,p,GUARD);p.guard=max(p.guard,20);p.stam=100;return}
  walk(s,p,dir)
  if(!dir)p.f=sign(dx)||p.f
 }
 // Nobody queues on one side: when all of them stand together, the last one goes over to the other.
 function round(s,p,a,d,foe){
  if(d.shot||d.ally||!s.saga.on)return false
  if(!a.round){
   const all=rivals(s).filter(o=>!o.boss&&!o.npc&&abs(o.x-foe.x)<700),side=sign(p.x-foe.x)
   if(!wit(s).flank||all.length<2||all.some(o=>sign(o.x-foe.x)!==side)||all.some(o=>o!==p&&(o.ai?.round||far(o,foe)>far(p,foe))))return false
   a.round=150;a.to=-side
  }
  const room=a.to>0?s.saga.r-foe.x:foe.x-s.saga.l
  if(--a.round<=0||(p.x-foe.x)*a.to>90||room<130){a.round=0;return false}
  press(s,p,(a.to>0?RIGHT:LEFT)|(p.ground>=0&&abs(p.x-foe.x)<120&&s.saga.time%14<4||p.ground<0&&p.vy<0?JUMP:0));return true
 }
 function approach(s,p,a,d,foe){
  const dx=foe.x-p.x,near=abs(dx),level=abs(foe.y-p.y)<70
  if(--a.t<=0){a.mode='idle';a.t=50;return}
  p.f=sign(dx)||1
  const range=d.shot?520:d.far&&near<240&&kit().rnd(s)<.05?240:d.blink?180:78*max(1,d.size*.85)
  if(level&&near<range||d.shot&&near<560){
   a.mode='warn';p.warn=a.full=d.shot?34:d.poise?30:22
   a.plan=range===240?d.far:d.plans[kit().rnd(s)*d.plans.length|0]
   return press(s,p,0)
  }
  if(!level&&foe.y<p.y-70&&near<150&&p.ground>=0)return press(s,p,(dx>0?RIGHT:LEFT)|(s.saga.time%20<10?JUMP:0))
  walk(s,p,sign(dx))
 }
 // Straight out of a raised guard into the first thing it knows.
 function answer(p){const d=def(p);p.ai.t=0;if(!d.boss&&!d.shot)Object.assign(p.ai,{mode:'warn',full:12,seq:null,plan:[...d.plans[0]]}),p.warn=12}
 function threaten(s,p,a,d,foe){
  press(s,p,0);p.f=sign(foe.x-p.x)||p.f
  if(--p.warn>0){
   if(d.blink&&p.warn===10){smoke(s,p);p.x=clamp(foe.x-foe.f*66,s.saga.l+30,s.saga.r-30);p.y=foe.y;p.vy=0;smoke(s,p)}
   return
  }
  if(d.shot){throwAt(s,p,foe,d.shot);a.mode='idle';a.t=(90+kit().rnd(s)*70)*wit(s).rest|0;return}
  a.seq=[...a.plan];a.next=0;perform(s,p,a,foe)
 }
 function throwAt(s,p,foe,k,bend=0){
  const x=p.x+p.f*24,y=brawl.chest(p),lob=k==='grenade'?.42*min(1,abs(foe.x-p.x)/420):0
  const a=atan2(brawl.chest(foe)-y,foe.x-x)-p.f*lob+bend
  kit().shoot(s,p,k,x,y,a);p.cool=10
  kit().emit(s,'swing',x,y,{a:p.id,k:'throw'})
 }
 // Runs a list of moves; the next one starts as the last one lands.
 function perform(s,p,a,foe){
  press(s,p,0)
  if(p.act&&!(a.seq.length&&p.act.age>gear.moves[p.act.k][1]+3))return
  if(!a.seq.length){a.seq=null;a.mode='idle';a.t=(def(p).ally?14:(46+kit().rnd(s)*60)*wit(s).rest)|0;return}
  if(!p.act||p.act.hit||a.next===0)p.f=sign(foe.x-p.x)||p.f
  a.next++;kit().begin(s,p,a.seq.shift())
 }
 function smoke(s,p){kit().emit(s,'smoke',p.x,p.y-30)}

 // ---- Bosses
 function command(s,p,a,d,foe){
  const step=d.phases.length>1&&p.hp<p.max*(1-(a.phase+1)/d.phases.length)
  if(step&&a.phase<d.phases.length-1&&p.ground>=0){
   a.phase++;a.act=a.seq=null;a.n=0;p.poise=p.poiseMax;p.inv=60;s.saga.haz=[]
   kit().emit(s,'roar',p.x,brawl.chest(p),{a:p.id})
   return
  }
  if(a.act){
   a.act.age++
   if((moveOf(s,a.act.k)||specials[a.act.k])(s,p,a,a.act,foe,d))Object.assign(a,{act:null,seq:null,t:(a.phase?34:56)*(s.grade==='hard'?.7:1)|0,mode:'idle'})
   return
  }
  hover(s,p,a,d,foe)
  if(--a.t>0)return
  const list=d.phases[a.phase]
  a.act={k:list[a.n++%list.length],age:0};a.mode='busy'
 }
 const wounded=(s,p,h)=>kit().hurt(s,h.o,{by:p.id,dmg:h.dmg*p.st.melee,kx:h.kx,ky:h.ky??-7,stun:30,kind:h.k||'fury',x:p.x,big:1,stop:10,kd:1})
 function lead(s,p,foe){press(s,p,0);p.f=sign(foe.x-p.x)||p.f}
 const specials={
  combo(s,p,a,q,foe,d){
   if(!a.seq&&!q.ready){
    if(abs(foe.x-p.x)>92*max(1,d.size*.8)&&q.age<100){walk(s,p,sign(foe.x-p.x));p.f=sign(foe.x-p.x)||1;return}
    q.ready=q.age;a.full=20
   }
   if(!a.seq){lead(s,p,foe);p.warn=20-(q.age-q.ready);if(p.warn>0)return;a.seq=[...d.plans[kit().rnd(s)*d.plans.length|0]];a.next=0}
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
   if(wall){kit().emit(s,'splat',p.x,brawl.chest(p),{a:p.id,n:1,d:q.f});p.poise-=26;if(p.poise<=0)kit().shatter(s,p)}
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
   kit().emit(s,'quake',p.x,p.y,{a:p.id})
   for(const v of a.phase?[-9,9,-5.5,5.5]:[-7.5,7.5])threat(s,p,{k:'wave',x:p.x,w:36,y:p.y-34,h:34,warn:1,live:130,vx:v,dmg:14})
   return true
  },
  fire(s,p,a,q,foe){
   if(q.age===1){lead(s,p,foe);a.full=26}
   if(q.age<26){press(s,p,0);p.warn=26-q.age;return}
   if(q.age===26){
    kit().begin(s,p,'axe');p.act.hits=heroes(s).map(o=>o.id)
    for(let i=0;i<9;i++){const x=p.x+p.f*(90+i*95);threat(s,p,{k:'fire',x,w:62,y:(floorAt(s,x)??600)-190,h:190,warn:22+i*8,live:16,dmg:18})}
   }
   return q.age>74
  },
  rain(s,p,a,q,foe,d){
   const g=s.saga,k=d.falls||'crate'
   if(q.age===1){lead(s,p,foe);p.talk=0;a.full=30}
   if(q.age<30)p.warn=30-q.age
   press(s,p,0)
   if(q.age>=20&&q.age%13===0&&q.age<130){
    const x=q.age%2?foe.x+foe.vx*20:g.l+80+kit().rnd(s)*(g.r-g.l-160)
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
   p.stance=0;p.poise-=p.poiseMax*.45;if(p.poise<=0)kit().shatter(s,p)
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
   if(q.age===43){p.warn=0;p.f=sign(foe.x-p.x)||p.f;kit().begin(s,p,d.arms==='katana'?'katana':'back')}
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
   if(q.age===1){smoke(s,p);p.hide=20;p.inv=24;for(const o of rivals(s))if(d.calls.includes(o.kind))o.dead=true}
   press(s,p,0)
   if(q.age===20){
    const xs=[foe.x-190,foe.x+190,foe.x+330].map(x=>clamp(x,s.saga.l+40,s.saga.r-40)),n=kit().rnd(s)*3|0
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
 function hazards(s){
  const g=s.saga
  for(const h of g.haz){
   h.age++
   if(h.age===h.warn&&h.dmg&&h.k!=='wave'&&h.k!=='mark')kit().emit(s,'strike',h.x,h.y+h.h,{k:h.k})
   if(h.age<h.warn)continue
   h.x+=h.vx
   if(!h.dmg||h.age>=h.warn+h.live)continue
   for(const o of s.players){
    if(o.team&&!strikes(h,o)||o.dead||o.inv||h.seen.includes(o.id)||abs(o.x-h.x)>h.w/2+o.w||o.y<=h.y||o.y-o.h>h.y+h.h)continue
    h.seen.push(o.id)
    kit().hurt(s,o,{by:h.by,dmg:h.dmg*h.power,kx:h.push||(sign(h.vx)||sign(o.x-h.x)||1)*6,ky:h.push?-11:-8,stun:h.k==='snow'?64:26,pierce:!!h.all,kind:['fire','ember','coal','mark'].includes(h.k)?'lava':'boom',x:h.x,big:1,stop:9,kd:1})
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
   if(w.soft){p.vx=w.soft;p.vy=-8;p.ground=-1;p.inv=40;kit().emit(s,'hit',p.x,p.y-30,{a:p.id,n:0,k:'push',big:0,w:1,d:1});continue}
   p.hp-=(w.dmg??26)*factor(s)[1];p.inv=70;p.vx=15;p.vy=-11;p.ground=-1;p.act=null;p.down=0;p.stun=0
   kit().emit(s,'hit',p.x,p.y-30,{a:p.id,n:26,k:'lava',big:1,w:3,d:1})
   if(p.hp<=0)kit().perish(s,p,'lava')
  }
 }

 // Somebody walks where the story sent them, jumps over a gap on the way and turns round on arrival.
 function travel(s,p){
  const q=p.go,d=q.x-p.x
  if(p.stun||p.down||p.held>=0)return press(s,p,0)
  if(abs(d)<14){p.go=null;p.vx*=.4;if(q.f)p.f=q.f;return press(s,p,0)}
  walk(s,p,sign(d))
  p.cap=q.v
  if(q.v&&p.ground>=0&&abs(p.vx)>q.v)p.vx=sign(p.vx)*q.v
 }
 function rest(s,p){p.ai.mode='idle';press(s,p,0)}
 return {remember,think,answer,travel,rest,walk,smoke,hazards,chase,threat,drop,wounded,specials}
}
if(typeof module!=='undefined')module.exports=SagaMinds
