'use strict'
// Chapter 8. How chapters are written: docs/CHAPTERS.md. The place itself is drawn by Pier in ch8-view.js.
;(()=>{
const dream=typeof Dream!=='undefined'?Dream:require('./dream.js')
const {abs,min,max,sign,PI,floor,atan2}=Math
const DECK=800,LAMP=2726,WELL=1900,EDGE=930,STONE=1100
const SHEETS=[[2042,2224],[2248,2428]],BEDS=[0,1,2,3,4,5].map(i=>2483.5+i*27)
const base={speed:.72,size:1,dmg:.4,plans:[['jab1']],gap:200,hp:100}
const chest=p=>p.y-p.h*.62

// ---- The night shift. Every one of them means well: they walk, aim, throw a scarf and carry you home.
// p.job={m:mode,t:ticks left}. Modes: hunt, aim, throw, haul, carry, spot, fetch, rest.
const shift=[['florek',1],['zenka',1.04],['bolek',1.3]]
function guard(t,k,x,o={}){const p=t.foe(k,x,undefined,{meek:1,tag:'straz',inv:0,f:o.f||1});p.job={m:'hunt',t:o.wait||0};return p}
const guards=t=>t.s.players.filter(p=>p.tag==='straz'&&!p.dead)
const awake=t=>guards(t).filter(p=>p.job.m!=='rest')
const hidden=(t,h)=>h.ground>=600&&abs(h.vx)<.6&&!h.act&&SHEETS.some(([a,b])=>h.x>a&&h.x<b)
const carried=(t,h)=>t.s.players.some(p=>p.job&&['haul','carry'].includes(p.job.m)&&p.job.h===h.id)
const free=h=>h.held<0&&!h.part&&!h.rides&&!h.hide
function applause(t,n){t.g.clap=max(t.g.clap||0,n);t.emit('clap',t.p.x,500);for(const p of guards(t))if(['hunt','aim','spot'].includes(p.job.m)){p.job={m:'hunt',t:0};p.go=null;p.warn=0}}
function tire(t,p,n){p.hp=max(1,p.hp-n)}
function rest(t,p){
 for(const h of t.all)if(p.job.h===h.id)drop(t,p,h)
 Object.assign(p,{team:0,npc:1,meek:0,go:null,warn:0,act:null,pose:'sit',hold:'tea',inv:0});p.job={m:'rest',t:0};p.x=t.clamp(p.x,STONE+40,2840);if(p.y>610)p.y=599
 t.say('dosc_'+p.kind,p);t.g.off=(t.g.off||0)+1
}
function drop(t,p,h){h.stun=0;h.pose='';h.part=null;h.inv=max(h.inv,50);p.job={m:'hunt',t:40}}
function caught(t,p,h){
 h.held=-1;h.act=null;h.down=0;h.pose='';h.part={st:'reel',reach:1,by:p.id,x:h.x,y:h.y,r:0,late:0,v:0,vx:0,a:0}
 p.act=null;p.warn=0;p.job={m:'haul',t:90,h:h.id};t.g.hauls=(t.g.hauls||0)+1;if(!t.g.said1){t.g.said1=1;t.cue()}
}
function throwScarf(p,x,y){p.f=sign(x-p.x)||p.f;p.act={k:'scarf',age:0,hits:[],hit:false,ang:atan2(y-chest(p),x-p.x)}}
// One tick of the whole shift. o.deck: where rescued people are put down.
function patrol(t,o={}){
 const g=t.g,to=o.deck||DECK
 g.clap=max(0,(g.clap||0)-1);g.next=max(0,(g.next||0)-1)
 for(const h of t.all)if(hidden(t,h))g.hid=t.time
 for(const p of guards(t))if(p.job.m!=='rest')mind(t,p,to)
 // Whoever went into the water comes back with an opinion.
 for(const [i,k] of (g.roll||[]).entries())if(k&&!t.s.players.some(p=>p.id===k[1]&&!p.dead)){g.roll[i]=null;const p=t.npc(k[0],1400+i*130,undefined,{tag:'straz',pose:'sit',hold:'tea'});p.wet=1;p.job={m:'rest',t:0};g.off=(g.off||0)+1;t.say('mokro',p)}
}
const enlist=(t,list)=>{t.g.off=0;t.g.roll=list.map(p=>[p.kind,p.id])}
function mind(t,p,to){
 const g=t.g,w=p.job,h=t.all.filter(h=>free(h)&&h.x>EDGE+30&&h.x<2935&&!carried(t,h)).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x))[0],seen=h&&!(hidden(t,h)&&abs(h.x-p.x)>36)
 if(p.hp<50&&!['fetch'].includes(w.m)&&p.ground>=0&&p.held<0)return rest(t,p)
 if(p.stun||p.down||p.held>=0){if(w.h!==undefined){const c=t.s.players.find(q=>q.id===w.h);if(c&&w.m==='carry')drop(t,p,c)}if(w.m!=='fetch')p.job={m:'hunt',t:30};p.warn=0;p.go=null;return}
 if(w.m==='haul'){
  const c=t.s.players.find(q=>q.id===w.h);p.f=c&&c.x<p.x?-1:1;if(!c||c.dead||--w.t<0){if(c)drop(t,p,c);p.job={m:'hunt',t:60};return}
  if(c.part?.st==='safe'){c.part=null;g.held=(g.held||0)+1;p.job={m:'carry',h:c.id,grip:g.held<2?4:5,b:t.s.pads[c.id]?.b||0,t:0};if(!t.g.say)t.say('mam'+(1+g.held%4),p)}
  return
 }
 if(w.m==='carry'){
  const c=t.s.players.find(q=>q.id===w.h);if(!c||c.dead){p.job={m:'hunt',t:60};return}
  const b=t.s.pads[c.id]?.b||0,fresh=b&~w.b;w.b=b;w.t++;if(fresh){w.grip--;p.vx*=.2;t.emit('creak',p.x,p.y);w.shake=t.time}else if(b)w.grip-=.016
  p.go={x:to-20,v:2.7,f:-1};p.pose='carry';Object.assign(c,{x:p.x-p.f*2,y:p.y-p.h-6-(p.kind==='bolek'?0:2),vx:0,vy:0,ground:-1,stun:3,act:null,f:-p.f,chase:-1,dash:0,inv:4,pose:t.time-(w.shake??-99)<16?'flail':'sleep'})
  t.cue('WYRWIJ SIĘ')
  if(w.grip<=0){t.cue();drop(t,p,c);t.push(c,sign(STONE+900-c.x)*4.5,-10);c.f=1;t.push(p,-4,-5);p.stun=40;tire(t,p,26);g.next=80;t.emit('parry',c.x,c.y-20,{a:c.id});if(!g.say)t.say('wyrwal'+(1+(g.slip=(g.slip||0)+1)%3),p);return}
  if(p.x<=to+8||w.t>1100){
   t.cue();drop(t,p,c);p.pose='';Object.assign(c,{x:p.x+46,y:599,ground:600,f:1,hold:'koc'});g.wrap=t.time;tire(t,p,22)
   g.saved=(g.saved||0)+1;applause(t,230);t.emit('crowd',to,500);t.say('oklaski'+min(5,g.saved),g.saved>1?'kluska':p);g.next=60
  }
  return
 }
 if(p.act){w.m='throw';if(p.act.k==='leash'){const c=t.s.players.find(q=>q.id===p.act.to);if(c)caught(t,p,c)}return}
 if(w.m==='throw'){p.job={m:'hunt',t:70};return}
 if(w.m==='fetch')return fetch(t,p,to)
 if(g.clap){p.go=null;p.pose='cheer';if(h)p.f=sign(h.x-p.x)||1;return}
 p.pose=''
 if(w.m==='aim'){
  p.go=null;if(!seen){p.job={m:'hunt',t:40};p.warn=0;return}
  p.warn=w.t;if(w.t>8){w.x=h.x+t.clamp(h.vx,-6,6)*5;w.y=chest(h);p.f=sign(h.x-p.x)||p.f}
  if(--w.t<=0){p.warn=0;throwScarf(p,w.x,w.y);p.job={m:'throw',t:0};g.next=54}
  return
 }
 if(w.t>0){w.t--;p.go=null;return}
 // Somebody rang: that always comes first.
 if(g.rang&&t.time-g.rang<260&&p.x<2000){p.go=abs(p.x-1190)>60?{x:1190+(p.id%3-1)*40,v:3.4,f:1}:null;if(!p.go)p.pose='wave';return}
 // Two walk ahead of the one who carries, and clear the way.
 if(!h&&awake(t).some(q=>q.job.m==='carry')&&p.x<2500){const X=to-70-p.id%4*46;p.go=abs(p.x-X)>30?{x:X,v:3.9,f:-1}:null;if(!p.go)p.f=1;return}
 if(!h){p.go=abs(p.x-(EDGE+70+p.id%3*60))>40&&!t.all.some(q=>q.x>2900)?{x:EDGE+70+p.id%3*60,v:2.4,f:-1}:t.all.some(q=>q.x>2900)&&abs(p.x-2790-p.id%3*24)>20?{x:2790+p.id%3*24,v:2.6,f:1}:null;return}
 if(!seen){
  // Laundry is not on the list of things that fall.
  w.look=(w.look||0)+1;const X=h.x+(floor((t.time+p.id*60)/130)%2?150:-150);p.go=abs(p.x-X)>20?{x:X,v:1.5}:null
  if(w.look===70&&!g.say)t.say('pranie'+(1+p.id%2),p)
  if(w.look>260&&abs(p.x-h.x)>60){w.look=0;const q=t.props('glowa').find(q=>!q.got&&!q.st);if(q)spot(t,p,q)}
  return
 }
 w.look=0
 const d=h.x-p.x,far=abs(d)
 if(far<300&&far>60&&abs(h.y-p.y)<230&&!g.next&&!h.inv&&p.ground>=0&&!awake(t).some(q=>q.job.m==='aim')){p.job={m:'aim',t:40};return}
 const X=t.clamp(h.x-sign(d)*(150+p.id%3*50),EDGE-40,2850);p.go=abs(X-p.x)>24?{x:X,v:p.kind==='bolek'?2.6:3.3,f:sign(d)}:null;if(!p.go)p.f=sign(d)||1
}
// Anything that leaves the ground is somebody. Usually it is a cabbage.
function spot(t,p,q){p.job={m:'fetch',t:0,q:q.id};p.go=null;p.warn=0;q.silk=0}
function fetch(t,p){
 const w=p.job,q=t.prop(w.q);w.t++
 if(!w.have){if(!q){p.job={m:'hunt',t:20};return}
  p.f=sign(q.x-p.x)||1;if(abs(q.x-p.x)>280){p.go={x:q.x-p.f*220,v:3.6};if(w.t>320)p.job={m:'hunt',t:0};return}
  p.go=null;if(!w.at){w.at=w.t;if(!t.g.say)t.say(q.st?'strach':'kapusta'+(1+(t.g.cab||0)%3),p)}const n=w.t-w.at
  if(n===22)throwScarf(p,q.x,q.y-20)
  if(n===34)t.emit('snag',q.x,q.y-20,{a:p.id,b:p.id,n:0})
  if(n>34){const k=min(1,(n-34)/18);q.x+=(p.x+p.f*20-q.x)*k*.5;q.y=600-Math.sin(k*PI)*90-k*30}
  if(n>52){t.take(q.id);p.act=null;p.hold=q.st?'strach':'glowa';w.have=1;t.g.cab=(t.g.cab||0)+1;tire(t,p,30);t.emit('catch',p.x,p.y-30,{a:p.id});applause(t,210);p.job=w;w.m='fetch'}
  return
 }
 p.pose='';p.go={x:640-t.g.cab*8,v:3.2,f:-1};if(p.x<700){if(p.hold==='strach')t.g.strach=1;else t.g.bed=(t.g.bed||0)+1;p.hold='';p.job={m:'hunt',t:60};p.go=null}
}
function cabbages(t,skip=[]){BEDS.forEach((x,i)=>{if(!skip.includes(i))t.put('glowa',x,594,{silk:1,small:1,high:14,w:20,h:24,n:i,hat:i===3?1:0})});if(!t.g.strach)t.put('glowa',2664,600,{silk:1,small:1,high:70,w:30,h:96,n:9,st:1})}
function pulled(t){for(const q of t.props('glowa'))if(q.got===t.s.tick||q.fly){
 if(!q.fly){q.fly=1;q.silk=0;q.vy=-11;q.vx=t.p.x>q.x?2:-2;t.emit('rip',q.x,590);const p=awake(t).filter(p=>['hunt','aim'].includes(p.job.m)&&!p.stun).sort((a,b)=>abs(a.x-q.x)-abs(b.x-q.x))[0];if(p)spot(t,p,q)}
 if(q.fly===1){q.vy+=.5;q.x+=q.vx;q.y=min(594,q.y+q.vy);if(q.y>=594&&q.vy>0){q.fly=2;q.got=0}}}}

// ---- The place answers: springy lines, a well, a bell, a basket on a rope, a lamp to be turned.
function toys(t,b){
 const g=t.g;g.dip??=[0,0];g.dip[0]*=.86;g.dip[1]*=.86
 for(const h of t.all){
  for(const [i,[a,c,y]] of [[2030,2230,470],[2240,2440,440]].entries())if(h.x>a&&h.x<c&&h.ground===y&&!carried(t,h)){g.dip[i]=34;t.push(h,h.vx*1.1,-16.5);h.jumps=1;t.emit('rip',h.x,y)}
  if(h.hold==='koc'&&(t.time-(g.wrap||0)>90&&abs(h.vx)>3||h.act)){h.hold='';t.put('koc',h.x-20,600,{small:1})}
 }
 if(!g.down&&t.use(WELL,'Do studni',undefined,44)){const h=t.s.players.find(q=>q.id===g.by);if(h&&!carried(t,h)){g.down={h:h.id,t:0};t.emit('wheel',WELL,560)}}
 if(g.down){
  const q=g.down,h=t.s.players.find(p=>p.id===q.h);q.t++;const k=min(1,q.t/34)
  if(!h||h.dead)g.down=null
  else{
   Object.assign(h,{x:WELL,y:596+k*k*86,vx:0,vy:0,ground:-1,stun:3,act:null,inv:6,rides:1,pose:'sit',part:null});h.safe=[1840,600]
   t.cam({x:WELL,y:575,z:1.55,k:.09})
   if(q.t===50&&!g.marks){g.marks=1;t.say('kreski')}
   const b=t.s.pads[h.id]?.b||0;if(q.t>40&&b&~(q.b||0)||q.t>330){h.rides=0;h.stun=0;h.pose='';h.y=590;t.push(h,(b&1?-3:b&2?3:0),-19);h.jumps=1;h.inv=40;g.down=null;t.cam();t.emit('splash',WELL,590);t.emit('knock',WELL,560)
    for(const p of guards(t))if(abs(p.x-WELL)<130&&p.job.m!=='rest'){t.push(p,sign(p.x-WELL||1)*8,-8);p.stun=60;p.wet=1;tire(t,p,26)}}
   if(q)q.b=b
  }
 }
 if(!b.end&&!b.go&&!b.won&&t.use(1190,'Dzwonek',undefined,34)){g.rang=t.time;t.emit('bellbig',1190,520);g.ringer=t.time+70}
 if(g.ringer===t.time){t.emit('bellbig',3400,500);g.answer=t.time}
 basket(t)
}
function basket(t){
 const g=t.g;g.bas??={at:0};const r=g.bas
 if(r.h===undefined){
  const a=r.at<.5?2866:3180;if(t.use(a,'Do koszyka',undefined,46)){const h=t.s.players.find(q=>q.id===g.by);if(h&&!carried(t,h)){r.h=h.id;r.d=r.at<.5?1:-1;r.t=0;t.emit('wheel',a,500)}}
  // It comes back by itself for whoever stands on the other side.
  const far=t.all.some(h=>r.at<.5?h.x>3100:h.x<2920&&h.x>2300),wait=t.all.some(h=>abs(h.x-(r.at<.5?2866:3180))<110)?240:50;if(far&&abs(r.at-(r.at<.5?1:0))>.001&&(r.w=(r.w||0)+1)>wait){r.at=t.clamp(r.at+(r.back??=r.at<.5?1:-1)*.012,0,1);if(r.at===0||r.at===1){r.w=0;r.back=undefined;delete r.back}}
  else if(r.back){r.at=t.clamp(r.at+r.back*.012,0,1);if(r.at===0||r.at===1)delete r.back}
  return
 }
 const h=t.s.players.find(p=>p.id===r.h);r.t++;r.at=t.clamp(r.at+r.d*.0085,0,1);if(!h||h.dead){delete r.h;return}
 const u=.08+.84*r.at,x=2866+314*u,y=452+140*u*(1-u)+96;Object.assign(h,{x,y:y-5,vx:0,vy:0,ground:-1,stun:3,act:null,inv:4,pose:'sit',rides:1});h.safe=[r.d>0?2840:3190,600]
 if(r.t%16===0)t.emit('wheel',x,y)
 if(r.at===(r.d>0?1:0)){delete r.h;Object.assign(h,{rides:0,stun:0,pose:'',x:r.d>0?3196:2850,y:590});t.push(h,r.d*3,-7)}
}
// Oil burns down; three turns of the crank bring it back. True on the turn that lights it fully.
function lampwork(t,b,o={}){
 const g=t.g;g.oil??=1;g.turn??=0;g.spin??=0
 if(o.burn!==0)g.oil=max(0,g.oil-(o.burn||.00022))
 g.spin+=(g.turn*PI*2-g.spin)*.12
 if(g.oil<.3&&!o.quiet&&(b.dark=(b.dark||0)+1)%900===200&&!g.say)t.say(b.dark%1800<900?'ciemno1':'ciemno2','rownia')
 if(o.lock||t.time-(g.turned??-99)<22)return false
 if(t.use(LAMP,'Zakręć lampą',undefined,66)){g.turned=t.time;g.turn++;t.emit('wheel',LAMP,520);const was=g.oil;g.oil=min(1,max(g.oil,.1)+.34);if(g.oil>=.99&&was<.99){t.emit('lampon',2760,450,{n:1});return true}}
 return false
}
// People who live here all night.
function folk(t,o={}){
 if(!o.nokluska){const k=t.npc('kluska',470,undefined,{pose:'sit',shoes:1,f:1});k.hold='tree'}
 if(!o.norownia)t.npc('rownia',866,undefined,{f:1,pose:'kneel'})
 t.npc('baba',560,undefined,{tag:'tlum',f:1});t.npc('dziad',380,undefined,{tag:'tlum',f:1})
 if(!o.nocab)cabbages(t,o.gone||[])
}
function crowd(t){for(const p of t.s.players)if(p.tag==='tlum')p.pose=t.g.clap?'cheer':''}
function common(t,b,o){patrol(t,o);toys(t,b);pulled(t);crowd(t)}

// ---- Olek does whatever you did, one second later.
const LATER=60,known={jab1:1,jab2:1,hook:1,spin:1,body:1,knee:1,upper:1,axe:1,launch:1,sweep:1,flash:1,drop:1,back:1},swap={air:'jab2',air2:'hook',slam:'axe'}
const favourite=h=>Object.entries(h.moves||{}).filter(([k])=>known[k]&&!['jab1','jab2'].includes(k)).sort((a,b)=>b[1]-a[1])[0]?.[0]||'hook'
const rounds=h=>max(1,min(3,Math.round((h.turns||0)/max(1,h.spins||0))||1))
const delay=h=>{const l=(h.kl||[]).filter(v=>v>=0);return l.length?l.reduce((a,b)=>a+b,0)/l.length:(h.kl||[]).length?999:80}
function key(t,p,bits){const q=t.s.pads[p.id];if(q){q.tap|=bits&~q.b;q.b=bits}}
function echo(t,p,q,foe){
 const o=t.g.ol;if(!o||o.end){key(t,p,0);return}
 const d=foe.x-p.x,far=abs(d),next=o.q[0],due=next?next.at-t.time:999,a=p.act
 if(a?.k==='leash'||a?.k==='whirl'){key(t,p,a.k==='leash'||(a.turns||0)<o.turns&&a.age<72?128:0);if(a.k==='whirl'&&!o.w){o.w=1;t.say('obroty'+o.turns,p)}return}
 if(a){key(t,p,0);return}
 p.f=sign(d)||p.f;p.warn=due<26&&due>0?due:0
 if(due<=0){
  o.q.shift();p.warn=0;o.idle=0;o.n++
  if(next.k==='jump'){key(t,p,16|(d>0?2:1));return}
  if(next.k==='scarf'){if(far<340)throwScarf(p,foe.x+foe.vx*5,chest(foe));if(!o.s){o.s=1;t.say(delay(t.hab)>150?'czeka1':'czeka0',p)}return}
  p.act={k:next.k,age:0,hits:[],hit:false,ang:p.f>0?0:PI};t.emit('swing',p.x,chest(p),{a:p.id,k:next.k})
  if(!o.m){o.m=1;t.say('twoje',p)}
  return
 }
 // Left alone, he begins the way you usually begin.
 if(!next&&++o.idle>120){o.idle=0;const n=o.own=(o.own||0)+1,k=n%3===0?'scarf':n%3===1?'jab1':favourite(t.hab);o.q.push({at:t.time+34,k});if(k==='jab1')o.q.push({at:t.time+56,k:'jab2'},{at:t.time+80,k:favourite(t.hab)});if(n===2&&!o.f){o.f=1;t.say('zawsze',p)}}
 const want=due<54?next.k==='scarf'?190:62:150;key(t,p,far>want+20?(d>0?2:1):far<want-40&&due>54?(d>0?1:2):0)
}

// ---- Bronia. She never strikes and she never leaves the wood: two of her people carry the bridge along under her feet.
function under(t,p){
 const g=t.g;g.boards??=[-1,0,1].map(i=>floor(p.x/64)+i);const n=floor(p.x/64)
 for(const e of [n-1,n,n+1])if(!g.boards.includes(e)){const i=g.boards.reduce((m,v,j)=>abs(v-n)>abs(g.boards[m]-n)?j:m,0);g.boards[i]=e;t.emit('knock',e*64+32,600);g.laid=t.time}
 for(const [k,d] of [['bolek',1],['zenka',-1]]){const q=t.who('nosi'+k);if(!q)continue;const s=p.go?sign(p.go.x-p.x)||1:p.f,X=t.clamp(p.x+s*d*112,1010,2850);if(abs(q.x-X)>12)q.go={x:X,v:max(1.5,abs(q.x-X)*.05+(p.go?.v||1)),f:-s*d};q.hold=q.go&&floor((t.time+(d>0?0:16))/32)%2?'plank':'';if(!q.go){q.f=sign(p.x-q.x)||1;q.pose='kneel'}else q.pose=''}
}
const JOKES=['zart1','zart2','zart3'],REACH=[[900,2.7],[430,2],[70,1]]
function matron(t,b){
 const p=t.who('bronia'),h=t.p,g=t.g;if(!p||!h)return;const w=b.w??={m:'come',t:60,n:0,miss:0}
 under(t,p)
 // A hand that has been taught to hold will not strike her.
 for(const q of t.all)if(q.act&&abs(q.x-p.x)<110&&!['scarf','swing','grab'].includes(q.act.k)&&abs(q.y-p.y)<110){q.act=null;q.want=0;q.vx=0;if(!b.no){b.no=1;t.say('nie')}}
 if(w.m==='done')return
 if(w.m==='come'){
  p.pose='';const d=h.x-p.x,far=abs(d),hide=hidden(t,h)&&far>40;if(w.t>0)w.t--
  if(hide&&(w.look=(w.look||0)+1)===60&&!g.say)t.say('piore',p)
  if(!w.t&&!hide&&far<320&&abs(h.y-p.y)<230&&free(h)&&!h.inv&&h.x>EDGE){w.m='aim';w.t=46;p.go=null;return}
  const X=t.clamp(h.x-sign(d)*170,980,2700);p.go=far>190&&h.x>EDGE?{x:X,v:w.n?1.7:2.1}:null;if(!p.go)p.f=sign(d)||1;return
 }
 if(w.m==='aim'){p.go=null;p.warn=w.t;p.f=sign(h.x-p.x)||p.f;if(w.t>9){w.x=h.x+h.vx*6;w.y=chest(h)}if(--w.t<=0){p.warn=0;throwScarf(p,w.x,w.y);w.m='fly';w.t=60}return}
 if(w.m==='fly'){
  const c=p.act?.tip&&!p.act.back&&t.all.find(q=>free(q)&&!q.inv&&abs(q.x-p.act.tip[0])<44&&p.act.tip[1]>q.y-q.h-30&&p.act.tip[1]<q.y+26)
  if(c&&!hidden(t,c)){p.act=null;c.act=null;c.part={st:'reel',reach:1,by:p.id,x:c.x,y:c.y,r:0,late:0,v:0,vx:0,a:0};t.emit('snag',c.x,c.y-30,{a:p.id,b:c.id,n:1});w.m='haul';w.h=c.id;w.t=90;return}
  if(!p.act||--w.t<=0){w.miss++;w.m='come';w.t=100;if(!g.say)t.say('pudlo'+(1+w.miss%2),p);if(w.miss>=3){w.miss=0;w.n++;w.t=140}}
  if(w.n>=3)w.m='tired';return
 }
 const c=t.s.players.find(q=>q.id===w.h)
 if(w.m==='haul'){if(!c||c.dead){w.m='come';w.t=60;return}if(c.part?.st==='safe'||--w.t<0){c.part=null;w.m='carry';w.from=p.x;w.t=0;t.hush(.4);const [far,v]=REACH[min(2,w.n)];w.to=max(DECK+50,p.x-far);w.v=v;t.say(JOKES[min(2,w.n)],p)}return}
 if(w.m==='carry'){
  if(c)t.cam({x:p.x-40,y:500,z:1.36,k:.06});
  w.t++;const wait=w.n===2&&w.t<70;p.go=wait?null:{x:w.to,v:w.v,f:-1};p.pose=wait?'carry':'';const b2=t.s.pads[c?.id]?.b||0;if(b2&~(w.b||0)&&w.t>30&&!b.wrig){b.wrig=1;w.wr=t.time}w.b=b2
  if(c)Object.assign(c,{x:p.x+2,y:p.y-p.h-5+(wait?Math.sin(t.time/2)*2:0),vx:0,vy:0,ground:-1,stun:3,act:null,inv:5,f:1,pose:'sleep'})
  if(!c||p.x<=w.to+12||w.t>900){w.m='tidy';w.t=0;p.go=null;if(c){Object.assign(c,{x:p.x+52,y:599,ground:600,pose:'',f:-1,stun:3})}p.f=1}
  return
 }
 // Straightens the scarf. This takes as long as it takes.
 if(w.m==='tidy'){w.t++;p.pose=w.t<50?'point':'';if(c&&w.t<56)Object.assign(c,{stun:3,vx:0,f:-1});if(w.t===20){t.emit('offer',p.x+40,530);t.say('szalik'+min(3,w.n+1),p)}if(w.t>=56){if(c)c.inv=70;w.n++;w.t=w.n<3?170:0;w.m=w.n<3?'come':'tired';if(w.n===3)p.pose='kneel'}}
}

;(typeof Saga!=='undefined'?Saga:require('../saga.js')).add({
 id:'ch8',name:'Ratunku, ratują',first:'sen3',tune:'lamp',
 people:{cien:['Cień','#5f7088','cap'],florek:['Florek','#e0b04a','cap',.94],zenka:['Zenka','#8fb4a0','bun',1],bolek:['Bolek','#8f86b8','helm',1.3],baba:['Sąsiadka','#b7808a','bun'],dziad:['Sąsiad','#8a9a78','straw'],sasiad8:['Ten od drzwi','#7f8a9a','hood']},
 foes:{florek:{...base,col:'#e0b04a',hat:'cap',size:.94},zenka:{...base,col:'#8fb4a0',hat:'bun'},bolek:{...base,hp:130,speed:.62,col:'#8f86b8',hat:'helm',size:1.3},
  olek:{hp:250,speed:.95,size:1,dmg:.62,col:'#f0c23c',hat:'',boss:true,title:'Olek',sub:'nocna zmiana, spóźniony o sekundę',plans:[['jab1','jab2']],gap:170,phases:[['echo']]}},
 moves:{echo},
 maps:{dream:dream.map,a:{sky:'pier',night:true,w:3960,name:'Filar',solids:[[-200,600,1100,44,0],[900,600,200,14,0],[1100,600,1800,400,0],[3140,600,820,400,0],[1372,392,376,16,1],[2030,470,200,8,1],[2240,440,200,8,1],[1840,2100,120,4,1]],hooks:[]},
  r:{sky:'pier',w:3960,name:'Filar',solids:[[-200,600,1100,44,0],[900,600,200,14,0],[1100,600,1800,400,0],[3140,600,820,400,0],[1372,392,376,16,1],[2030,470,200,8,1],[2240,440,200,8,1],[1840,2100,120,4,1]],hooks:[]}},
 tips:{korba:'Podejdź do lampy i kręć ATAKIEM.',wyrwij:'Naciskaj cokolwiek, byle szybko.',oklaski:'Kiedy klaszczą, mają zajęte ręce. Biegnij!',pranie:'Stań bez ruchu za praniem.',kapusta:'Szarfą wyrwij kapustę. Ktoś ją uratuje.',olek:'Robi to, co ty. Sekundę później.',bronia:'Zakręć lampą. Bronia ma krótki oddech.'},
 lines:{
  dorota1:[['dorota','Trzy obroty korbą. Potem cisza.','focus'],['ja','Dla lampy?','ask'],['dorota','Dla mnie. Lampa jest głucha.','hum']],
  dorota2:[['dorota','Lampa ma świecić do rana. Pani inspektor kreśli według niej linię.','focus'],['ja','A pani?','ask'],['dorota','Idę spać na most. Podobno jedzie — chcę to sprawdzić na leżąco.','sly']],
  dorota3:[['dorota','Olej stoi na dole, pod drabiną. Kapusty nie zagaduj, bo stwardnieje.','hum']],
  puka:[['ja','Pani Doroto, tamte lampy znowu odpowiadają!','awe'],['dorota','To Wacek. Sprawdza, czy potrafisz kręcić.','hum']],
  kap:[['ja','Pusta bańka, drabina, na dole olej. Minuta roboty.','proud']],
  mam:[['olek','Mam! Pierwszy raz złapałem ciebie!','joy'],['ja','…Dziękuję.','resign'],['olek','Zdradliwa ta drabina.','sly'],['ja','Drabina zachowała się bez zarzutu.','sly'],['olek','Spadałaś z bańką na olej?','ask'],['ja','Schodziłam. Po olej.','sly'],['florek','Punkt czwarty: „Mówi, że tylko schodzi. Trzymać”.','proud'],['florek','Sama to pani pisała. Uczymy się tego na pamięć.','proud']],
  lawka1:[['kluska','Dobry wieczór. Pierwszy raz tutaj? Proszę się ukłonić, krócej klaszczą.','sly']],
  lawka2:[['kluska','Kiedy klaszczą, mają zajęte ręce. Zawsze wtedy zerkałem na drabinę.','sly']],
  mam1:[['florek','Mam! Pani Igo, już dobrze! Już po wszystkim!','relief'],['ja','Po czym właściwie?','ask']],
  mam2:[['zenka','No już, już. Każdy na początku tak kopie.','hum']],
  mam3:[['bolek','Przepraszam. Lekka pani jest, proszę więcej jeść.','hum']],
  mam4:[['zenka','Koc dostaniesz, herbatę dostaniesz. Olej nigdzie nie ucieknie.','relief']],
  wyrwal1:[['florek','Punkt szósty! „Wyrywa się. Łapać od nowa”!','fear']],
  wyrwal2:[['zenka','Kto cię tego uczył? A, no tak.','sly']],
  wyrwal3:[['bolek','Upuściłem ją. Nikomu nie mówcie.','fear']],
  oklaski1:[['florek','Uratowana! Punkt ósmy: koc!','joy'],['ja','Mnie naprawdę nie trzeba…','anger'],['florek','„Mówi, że nie trzeba. Dać dwa”.','proud']],
  oklaski2:[['kluska','Drugi raz. Zaczyna się pani wyrabiać.','sly']],
  oklaski3:[['kluska','Za czwartym razem dają własny kubek.','sly']],
  oklaski4:[['kluska','Własny kubek! Gratuluję. Mój ma ucho z drugiej strony.','joy']],
  oklaski5:[['kluska','Ja po piątym razie przestałem się rozpakowywać.','resign']],
  dosc_florek:[['florek','Przerwa regulaminowa. Piętnaście minut. Pani też to wpisała.','tired']],
  dosc_zenka:[['zenka','Siadam. Jak będziesz spadać, to krzycz.','tired']],
  dosc_bolek:[['bolek','Mnie już ręce bolą od tego ratowania.','tired']],
  mokro:[['ja','Wszystko w porządku?','ask'],['florek','Kapie mi z regulaminu.','resign']],
  pranie1:[['zenka','Nikogo nie ma. Tylko pranie… z nogami.','hum']],
  pranie2:[['florek','Prania nie ma w regulaminie.','focus']],
  kapusta1:[['florek','Człowiek za burtą! Cały zielony!','fear']],
  kapusta2:[['zenka','Trzymam cię, mała! Nie patrz w dół!','focus']],
  kapusta3:[['bolek','Cicho, cicho. Już cię mam, nie płacz.','relief']],
  strach:[['florek','Panie! Nic panu nie jest? …Nie odpowiada. Jest w szoku.','fear']],
  ciemno1:[['rownia','Ciemno, proszę pani! Linijka to nie nietoperz!','anger']],
  ciemno2:[['rownia','Jestem w połowie kreski! Światło!','anger']],
  kreski:[['ja','Kreski. Po jednej na każdą noc. Aż do samej wody.','awe'],['ja','U nas na ścianie kreska znaczy „złapany”. Tu znaczy „świeciłam”.','sad']],
  szukaja:[['zenka','Zostawiła lampę w nocy! Przypadek podręcznikowy!','anger'],['ja','To mój własny podręcznik!','anger'],['bolek','I bardzo dobry.','proud']],
  po:[['zenka','Uparta jesteś. Jak wszyscy, których dotąd trzymałam.','tired'],['ja','Oni też mówili, że wcale nie spadają?','fear'],['zenka','Każdy. Myśleliśmy, że to ze strachu.','sad'],['ja','…','sad']],
  zupa:[['bolek','Dobra ta kapusta. W zupie jest jakaś spokojniejsza.','relief']],
  regul:[['florek','Punkt pierwszy: „Złapać”. Punkt drugi: „Zapytać” — skreślony.','focus'],['ja','Kto go skreślił?','ask'],['florek','Pani. Na marginesie dopisała pani: „szkoda czasu”.','hum'],['ja','…Miałam wtedy dużo pracy.','resign']],
  drzwi1:[['sasiad8','Proszę zapukać! Mam teraz drzwi — można pukać!','joy']],
  drzwi2:[['sasiad8','Kto tam? …Przepraszam, uwielbiam to. Jeszcze raz!','joy']],
  drzwi3:[['sasiad8','Dziecko przestało kaszleć. Teraz tylko trzaska drzwiami cały dzień.','joy']],
  koc1:[['sasiad8','W koc nie zapukasz. Proszę wołać „puk”.','resign'],['ja','Puk.','resign'],['sasiad8','Zapraszam! Trochę wieje, ale zapraszam.','hum']],
  koc2:[['sasiad8','Rozumiem z tymi drzwiami. Też bym gonił. Zjesz zupy?','relief']],
  plot:[['ja','Równy dołek. Akurat na jedną doniczkę.','hum'],['ja','„T. K.” Ktoś to odmierzył co do palca.','awe']],
  olek1:[['olek','Oddaj szarfę po dobroci i wracaj do domu.','focus'],['ja','Olek, ja pilnuję —','focus'],['olek','Punkt siódmy: „Ma ważny powód. Powód też trzymać”.','proud'],['ja','Ten punkt był niezły.','joy'],['olek','Wszystkie były świetne. Tysiąc dni patrzyłem, jak to robisz.','proud'],['ja','I co z tego?','ask'],['olek','I dziś ja jestem pierwszy.','proud']],
  twoje:[['olek','To twój cios. Ćwiczyłem przed lustrem.','proud']],
  zawsze:[['olek','Zawsze od tego zaczynasz. Mam to w zeszycie.','sly']],
  obroty1:[['olek','Jeden obrót. Nigdy nie miałaś cierpliwości.','sly']],
  obroty2:[['olek','Dwa obroty i rzut. Zupełnie jak ty!','joy']],
  obroty3:[['olek','Trzy obroty! Kręcisz nimi, aż czapki spadają!','joy']],
  czeka0:[['olek','Rzucasz od razu. Zapisałem sobie: „nie myśleć”.','sly']],
  czeka1:[['olek','Najpierw długo patrzysz. Nigdy nie wiedziałem na co.','ask']],
  olek2:[['olek','Dobra, dobra! Przegrałem twoimi własnymi ciosami.','tired'],['ja','Są świetne. Tylko spóźnione.','joy'],['olek','O sekundę. Zawsze o tę samą sekundę.','resign']],
  zupa9:[['florek','Punkt dziewiąty! „Po wszystkim zupa”! Niosę dla obojga!','joy']],
  trzyma:[['florek','Trzymam się! …A raczej trzymałem się!','fear']],
  moze:[['olek','Mogę? Iga, mogę teraz ja?','focus']],
  zlapal:[['florek','Dziękuję! Rany, dziękuję! Dziękuję!','relief'],['olek','Mam go! Iga, jest ciężki… i taki prawdziwy!','awe'],['ja','Widzę. Nie puszczaj, on nie ma walizki.','focus']],
  zlapala:[['florek','Dziękuję! Rany, dziękuję! Dziękuję!','relief'],['olek','Już brałem zamach.','resign'],['ja','Widziałam. Dobry był.','joy']],
  szybko:[['ja','Szybko podziękował.','sly'],['olek','No. Od razu.','hum'],['ja','Ja tobie dzisiaj podziękowałam dopiero po namyśle.','relief'],['olek','Też to zauważyłem.','sly']],
  odwolane:[['olek','Nocna zmiana! Ręce precz od pani Igi!','proud'],['zenka','A punkt czwarty?','ask'],['olek','Skreślić. On machał rękami o pomoc, ona niosła bańkę na olej.','focus'],['bolek','To kto to powie Broni?','fear'],['olek','…Nikt nie musi. Już idzie.','fear']],
  bronia1:[['bronia','Dosyć tego, dziecko. Wracamy do domu.','anger'],['ja','Bronia, przecież już świta!','anger'],['bronia','Świt to jeszcze nie śniadanie. Do śniadania trzymamy każdego.','focus'],['ja','A po co ci te deski?','ask'],['bronia','W nocy się nie wysiada. Mnie to też dotyczy, więc biorę most ze sobą.','proud']],
  nie:[['ja','Nie. Broni nie uderzę.','anger']],
  piore:[['bronia','Wieszałam pranie, zanim się urodziłaś. Pranie nie oddycha.','sly']],
  pudlo1:[['bronia','Ho, ho. Kto cię uczył uników? Ja cię uczyłam uników!','proud']],
  pudlo2:[['bronia','Poczekaj no. Albo nie czekaj, ja poczekam.','sly']],
  zart1:[['bronia','Ile desek trzeba, żeby dojść na koniec świata?','hum'],['bronia','Jednej. Tylko ciągle ktoś ją przekłada.','sly']],
  zart2:[['bronia','Pyta furman w karczmie: daleko jeszcze do karczmy?','hum'],['bronia','Karczmarz na to: rano było bliżej.','sly']],
  zart3:[['bronia','Przychodzi siostra do siostry…','hum'],['bronia','…Zapomniałam, jak to szło dalej.','sad']],
  szalik1:[['bronia','I jeszcze ten szalik. Kto widział tak latać z szalikiem.','focus']],
  szalik2:[['bronia','Szalik poprawię… Przytyłaś? Ktoś tu chyba przytył.','sly']],
  szalik3:[['bronia','Szalik leży dobrze. Tylko ręce mi się przyzwyczaiły.','sad']],
  zmeczona:[['bronia','Rób, co masz do zrobienia. Ja tylko popatrzę.','tired']],
  zaciela:[['ja','Korba się zacięła.','hum'],['bronia','Pokaż no.','focus']],
  swieci:[['bronia','I ona tak co noc? Ręcznie?','ask'],['ja','Kreski ma w studni. Możesz policzyć.','hum'],['bronia','Nie muszę. Mam dokładnie tyle samo na ścianie.','sad']],
  slizga:[['bronia','Ojej!','fear']],
  mamcie:[['ja','Mam cię. Pierwszy raz.','relief'],['bronia','…Dziękuję. Aż mi dech zaparło.','relief']],
  sama1:[['bronia','Sama dałam radę. Widzisz? Jeszcze potrafię.','proud']],
  brzeg:[['zenka','Szefowo, skończyły się deski!','fear'],['bronia','Jak to się skończyły?','awe'],['bolek','Poszły pod stół. Zaraz będzie śniadanie.','hum']],
  daje:[['ja','Tu jest trawa. Sprawdzałam.','relief']],
  mokra:[['bronia','Mokra.','awe'],['ja','To rosa.','relief'],['bronia','Sześćdziesiąt lat nie miałam mokrych butów. Okropne. Gdzie śniadanie?','hum']],
  sniad1:[['dorota','Most jedzie całą noc. Trzeszczy, buja i ktoś chodzi po suficie.','tired'],['bronia','Ale wyspałaś się?','ask'],['dorota','Pierwszy raz w życiu. Nikogo nie musiałam pilnować.','relief'],['bronia','No. Skoro śniadanie, to cię puszczam.','relief']],
  florekp:[['florek','Skreśliłem punkt czwarty i została luka. O co pytać na drabinie?','ask']],
  florekp2:[['florek','Pani wie, jak tu żyją. Co trzeba mieć, żeby zejść? Proszę pokazać!','focus']],
  buty:[['florek','„Buty?” Są, znoszone. To dobrze czy źle?','ask'],['dorota','To znaczy, że używane.','hum']],
  zup:[['florek','„Zupa?” Jest, gorąca. Sprawdziłem dwa razy.','proud'],['dorota','Trzy razy.','sly']],
  sasiad:[['florek','„Sąsiad?” Jest. Odpowiada i narzeka, że tak wcześnie.','joy']],
  sam:[['florek','Dobrze, sam sprawdzę. Buty stoją, zupa pachnie, sąsiad dzwoni.','focus']],
  trzy:[['florek','Buty? Zupa? Sąsiad? Trzy razy tak i nie łapać. Proste jak drut!','proud'],['bronia','I nie w nocy.','focus'],['florek','I nie w nocy. Już dopisuję.','relief']],
  kluska0:[['kluska','Dobrze pani spała?','hum'],['ja','Nie dałam się złapać. Prawie.','hum'],['kluska','Zazdroszczę techniki.','sly'],['kluska','Filar stoi. Drabina stoi. Ja na razie też stoję.','hum']],
  kluska1:[['kluska','Podobno panią dziś łapali.','hum'],['ja','Łapali.','resign'],['kluska','I co pani mówiła?','ask'],['ja','…Dziękowałam.','sad'],['kluska','No właśnie. Człowiek chce być miły.','sad']],
  prosta:[['rownia','Mam linię! Całą noc mierzyłam od lampy. Prosta jak od linijki.','proud'],['olek','I gdzie teraz stoimy?','ask'],['rownia','Trzydzieści kroków obok. Końcówka mostu leży krzywo.','focus'],['dorota','Mówiłam, że krzywo.','sly'],['ja','To co robimy z tą krzywą końcówką?','ask'],['rownia','Zdejmujemy. Od tej strony. Dziś, zanim się ściemni.','focus']]
 },
 notes:w=>[w.f.olek===1?['Nocna zmiana','Olek zdążył na czas. Florek wykreślił punkt czwarty.']:w.f.olek===0?['Nocna zmiana','Złapany, jak zawsze. Punkt czwarty wykreślony.']:null],
 beats:{
  sen3:dream.last('lampa'),
  // One lamp, three turns.
  lampa:{map:'a',at:2640,check:true,
   set(t){t.g.oil=.02;folk(t);t.npc('dorota',2836,undefined,{f:-1,hold:'poduszka',shoes:0});t.npc('bronia',760,undefined,{f:1})},
   start(t,b){t.mood(0);t.tune('lamp');t.g.clap=0;t.say('dorota1','dorota');t.tip('korba',420)},
   step(t,b){
    const d=t.who('dorota');toys(t,b)
    if(!b.lit){t.goal(LAMP);if(lampwork(t,b,{burn:0,quiet:1})||b.t>1500){b.lit=b.t;t.g.oil=1;t.goal(null)}return}
    lampwork(t,b,{burn:0,quiet:1,lock:1});const n=b.t-b.lit
    t.g.wink=n;if([70,110,150].includes(n))t.emit('lampon',2400,430,{n:.3})
    if(n===60)t.say('puka');if(n===330)t.say('dorota2',d)
    if(n===620){t.walk(d,700,3.2,1);t.say('dorota3',d)}
    if(n>640||n>330&&t.p.x<2000){if(d.x>2000&&!d.go)t.walk(d,700,3.2,1);t.g.oil=.55;t.go('drabina')}
   }},
  // A short errand, seen from the wrong side.
  drabina:{map:'a',at:1500,check:true,
   set(t){t.g.oil=.55;folk(t)},
   start(t,b){t.goal(1130);t.mood(0);b.st=0},
   step(t,b){
    toys(t,b);lampwork(t,b,{burn:.0001,quiet:1});const d=t.who('dorota');if(d&&(d.x<760||b.st&&abs(d.x-1650)<30)){if(d.x>800)t.emit('door',1650,560);t.gone(d)}else if(d&&b.st&&d.x>1180&&d.go?.x!==1650)t.walk(d,1650,3.4)
    const h=t.p,near=t.near(h,1130,70)&&h.x>1080
    if(b.st===0){
     if(near&&!b.near){b.near=b.t;t.say('kap')}
     if(t.use(1130,'Zejdź po olej',undefined,64)||b.near&&near&&b.t-b.near>260){
      b.st=1;b.at=b.t;t.g.still=1;t.goal(null);const o=t.npc('olek',640,undefined,{f:1});t.walk(o,824,3.4,1);t.npc('florek',600,undefined,{tag:'florekn',f:1});t.walk(t.who('florekn'),690,3)
      const c=t.s.players.find(q=>q.id===t.g.by)||h;b.h=c.id;c.hold='banka';c.act=null;c.x=1080;c.f=1;c.part={st:'climb',reach:-1,v:.62,vx:0,to:800,a:0}
     }
     return
    }
    const c=t.s.players.find(q=>q.id===b.h),n=b.t-b.at,o=t.who('olek')
    if(b.st===1){
     t.cam({x:1010,y:560,z:1.25,k:.05})
     if(n===96){t.g.clap=60;t.say('mam1','florekn')}
     if(n===120||c.dead){t.mute();o.x=824;o.go=null;throwScarf(o,c.x,c.y-30)}
     if(n>=130){Object.assign(c.part,{st:'reel',by:o.id,x:c.x,y:c.y,r:0,late:n});o.act=null;t.emit('snag',c.x,c.y-30,{a:o.id,b:c.id,n:1});b.st=2}
     return
    }
    if(b.st===2){if(c.part&&c.part.st!=='safe')return;c.part=null;b.st=3;b.at=b.t;t.g.clap=400;t.g.saved=0;t.emit('clap',700,500);t.emit('crowd',700,500);t.cam({x:c.x,y:500,z:1.5,k:.06});c.pose='sit';c.f=-1}
    crowd(t);if(b.st===3){c.pose=n<170?'sit':'';if(n===70)t.talk('mam');if(n===76){c.hold='koc';t.emit('clap',700,500)}if(n>150){t.g.still=0;t.cam();t.cut('lawka')}}
   }},
  // Blanket, bench, an experienced neighbour.
  lawka:{map:'a',at:560,check:true,
   set(t){t.g.oil=.4;t.g.saved=0;t.g.held=0;folk(t);for(const [k,x] of [['florek',425],['zenka',335]])guard(t,k,x,{f:1});enlist(t,guards(t));for(const p of t.s.players)if(p.tag==='tlum'&&p.kind==='baba')p.x=640},
   start(t,b){t.mood(0);b.n=0;t.all.forEach((h,i)=>{h.hold='koc';h.pose='sit';h.f=-1});t.g.clap=0;t.say('lawka1','kluska');t.cam({x:600,y:500,z:1.45,k:.06})},
   step(t,b){
    crowd(t);lampwork(t,b,{burn:.00012,quiet:1})
    if(!b.up){
     t.g.wrap=t.time
     for(const h of t.all){const q=t.s.pads[h.id],b1=q?.b||0,w=(b.w??={})[h.id]||0;Object.assign(h,{vx:0,stun:3,act:null});if(b1&~w&&b.t>50){b.n++;t.emit('rip',h.x,560);b.sh=b.t}b.w[h.id]=b1}
     t.g.jolt=b.sh&&b.t-b.sh<10?1:0;if(b.t>50)t.cue('WYRWIJ SIĘ')
     if(b.n>=4||b.t>560){b.up=b.t;t.cue();t.cam();t.g.jolt=0;t.say('lawka2','kluska');t.tip('oklaski',540);t.goal(1500);t.all.forEach(h=>{h.stun=0;h.pose='';h.f=1;h.hold='';t.put('koc',h.x,600,{small:1});t.push(h,3,-7)});applause(t,330)}
     return
    }
    common(t,b);if(b.t-b.up===330)t.say('szukaja','zenka')
    if(t.p.x>1130&&!carried(t,t.p))t.go('pranie')
   }},
  // Through the washing, back to the lamp.
  pranie:{map:'a',at:1180,check:true,
   set(t){t.g.oil=.3;folk(t);for(const [k,x] of [['florek',830],['zenka',900]])guard(t,k,x,{wait:60});guard(t,'bolek',2560,{f:-1});enlist(t,guards(t))},
   start(t,b){t.mood(1);t.tune('lamp');t.goal(LAMP);if(!t.s.players.some(p=>p.kind==='bolek'&&p.tag==='straz'))guard(t,'bolek',2560,{f:-1});enlist(t,guards(t))},
   step(t,b){
    common(t,b);const done=lampwork(t,b,{burn:.0002})
    if(!b.tip&&t.p.x>1960&&t.p.x<2460){b.tip=1;t.tip('pranie',360)}
    if((b.t%900===500)&&t.p.x<1000&&t.quiet)t.say('ciemno1','rownia')
    if(done||b.t>2700)t.go('kapusta')
   }},
  // Whoever leaves the ground gets rescued.
  kapusta:{map:'a',at:2700,check:true,
   set(t){t.g.oil=1;folk(t);for(const [k,x] of [['florek',2250],['zenka',2180]])guard(t,k,x);enlist(t,guards(t))},
   start(t,b){t.mood(0);t.goal(null);b.gag=0;t.g.hauls=0;for(const p of awake(t)){for(const h of t.all)if(p.job.h===h.id)drop(t,p,h);p.job={m:'hunt',t:0};p.warn=0;p.go=null;p.hold=''}
    let f=awake(t).find(p=>p.kind==='florek');if(!f){for(const p of guards(t))t.gone(p);f=guard(t,'florek',2230);guard(t,'zenka',2160);t.g.off=0}
    f.hp=f.max;f.x=2330;f.y=599;const z=awake(t).find(p=>p.kind==='zenka')||guard(t,'zenka',2180);z.hp=z.max;const o=awake(t).find(p=>p.kind==='bolek');if(o){o.x=2170;o.y=599;o.act=null;o.stun=0}z.x=2250;z.y=599;if(!t.props('glowa').length)cabbages(t)
    b.f=f.id;b.z=z.id;t.hold();t.all.forEach(h=>{if(h.x<2660)h.x=2720;h.f=-1});t.g.still=1;t.cam({x:2560,y:520,z:1.4,k:.07})},
   step(t,b){
    const f=t.s.players.find(p=>p.id===b.f),z=t.s.players.find(p=>p.id===b.z),q=t.props('glowa').find(q=>q.hat)
    if(!b.war){
     for(const h of t.all)h.inv=max(h.inv,8)
     toys(t,b);lampwork(t,b,{burn:0,quiet:1,lock:1});crowd(t);t.g.clap=max(0,(t.g.clap||0)-1)
     // Tiptoe, tiptoe, stop. A headscarf. Somebody small is sitting in the dark.
     if(f&&q&&!b.got){if(b.t===20)t.walk(f,2462,1.2,1);if(b.t===24&&z)t.walk(z,2404,1.2,1);if(b.t===24)for(const p of awake(t))if(p.kind==='bolek')t.walk(p,2350,1.6,1);if(b.t===120){f.pose='point';t.emit('late',f.x,500)}if(b.t===160){f.pose='';throwScarf(f,q.x,q.y-20)}if(b.t===171)t.emit('snag',q.x,q.y-20,{a:f.id,b:f.id,n:1})
      if(b.t>171){const k=min(1,(b.t-171)/26);q.x+=(f.x+34-q.x)*k*.35;q.y=594-Math.sin(k*PI)*120-k*26}
      if(b.t===202){b.got=1;b.hat=1;t.take(q.id);f.act=null;f.hold='glowahat';t.emit('catch',f.x,560,{a:f.id});t.g.clap=150;t.emit('clap',f.x,500)}}
     if(b.t>202){for(const p of awake(t))if(p.id!==b.f){p.pose=t.g.clap?'cheer':'';p.f=sign(f.x-p.x)||1};if(b.t===250&&f)f.pose='bow';if(b.t===300&&f){f.pose='';f.hold='koczapka'}}
     if(b.t===370||!f){b.war=b.t;t.g.still=0;t.cam();t.mood(1);t.g.bed=(t.g.bed||0)+1;t.g.cab=1;if(f){f.hold='';f.job={m:'hunt',t:0}}let o=awake(t).find(p=>p.kind==='bolek');if(!o){for(const p of guards(t))if(p.kind==='bolek')t.gone(p);o=guard(t,'bolek',2080,{wait:40})}o.hp=max(o.hp,90);o.job={m:'hunt',t:40};o.go=null;t.g.roll=[f,z,o].filter(Boolean).map(p=>[p.kind,p.id]);t.g.off=0;t.say('szukaja',z||o);t.tip('kapusta',480)}
     return
    }
    // Twice out of bed is once too often.
    if(t.g.hauls>1&&(t.w.tries||0)<2){t.g.hauls=0;return void t.fail()}
    common(t,b);lampwork(t,b,{burn:.0005});t.goal(t.g.oil<.35?LAMP:t.p.x<1500?2500:null);b.calm=awake(t).length?0:(b.calm||0)+1
    if(b.t-b.war>420&&!t.g.cab2&&t.g.cab<2&&!t.g.say){t.g.cab2=1;t.tip('kapusta',420)}
    if(b.calm&&(t.g.oil>.35||b.calm>1500)||b.t-b.war>2700){for(const p of awake(t))rest(t,p);t.heal(.6);t.go('przerwa')}
   }},
  // Everybody sits. The tea is Dorota's, the quiet too.
  przerwa:{map:'a',at:2300,check:true,
   set(t){t.g.oil=.7;folk(t,{gone:[3]});for(const [i,[k]] of shift.entries()){const p=t.npc(k,[2140,1980,2560][i],undefined,{tag:'straz',pose:'sit',hold:'tea',f:i?1:-1});p.job={m:'rest',t:0}}},
   start(t,b){t.g.tip='';t.mood(0);t.hush(0);t.goal(1330);t.cue();if(!t.who('sasiad8'))t.npc('sasiad8',3300,undefined,{f:-1});b.kn=0;},
   step(t,b){
    toys(t,b);pulled(t);lampwork(t,b,{burn:.00008,quiet:1});const n8=t.who('sasiad8'),f=t.f
    t.g.clap=0;crowd(t)
    for(const [k,l] of [['florek','regul'],['zenka','po'],['bolek','zupa']]){const p=t.who(k);if(p&&t.use(p.x,k==='florek'?'Regulamin':k==='zenka'?'Zenka':'Bolek',undefined,40))t.say(l,p)}
    if(t.use(3452,f.door===1?'Zapukaj':'Zawołaj „puk”',undefined,46)){b.kn++;t.emit(f.door===1?'knock':'rip',3452,540);b.ans=b.t}
    if(b.ans&&b.t-b.ans===40){t.g.peek=t.time;if(f.door===1){t.emit('door',3452,560);t.say('drzwi'+min(3,b.kn),n8)}else t.say(b.kn===1?'koc1':'koc2',n8)}
    if(!b.nb&&t.p.x>3170){b.nb=1;t.walk(n8,3500,1.4,-1)}
    if(t.use(3700,'Dołek',undefined,60)){t.say('plot');b.plot=1}
    // Somebody is waiting by the gangway with his arms crossed.
    if(b.t>240&&!b.o){b.o=1;const o=t.npc('olek',700,undefined,{f:1});t.walk(o,1230,2.6,1)}
    const o=t.who('olek');if(o&&!o.go)o.pose='arms'
    if(o&&!o.go&&(t.near(t.p,o,170)||b.t>1500&&t.p.x<2900)){t.g.still=0;t.talk('olek1');t.go('olek')}
   }},
  // One second behind.
  olek:{map:'a',at:1500,check:true,
   set(t){t.g.oil=.6;folk(t,{gone:[3]});t.npc('olek',1230,undefined,{f:1,pose:'arms'})},
   start(t,b){
    t.mood(2);t.goal(null);t.cue();for(const p of guards(t))if(p.x<2480)t.walk(p,2560+p.id%3*40,3);const o=t.who('olek'),x=o?.x??1230;if(o)t.gone(o)
    const f=t.foe('olek',x);f.f=1;b.id=f.id;b.x=x;t.g.ol={q:[],n:0,idle:60,turns:rounds(t.hab)};t.lock(880,2470);if(t.p.x<1330||t.p.x>2300)t.all.forEach((h,i)=>{h.x=1420+i*40;h.y=599});t.tip('olek',420)},
   step(t,b){
    toys(t,b);crowd(t);lampwork(t,b,{burn:.0001,quiet:1})
    const p=t.s.players.find(q=>q.id===b.id),o=t.g.ol
    // Whatever you did goes into his notebook.
    if(!b.won)for(const e of t.s.fx)if(e.at===t.s.tick&&t.s.roster[e.a]&&o.q.length<5){const k=e.t==='lash'?'scarf':e.t==='jump'?'jump':e.t==='swing'?known[e.k]?e.k:swap[e.k]:0;if(k)o.q.push({at:t.time+LATER,k})}
    // Nobody waits upstairs for ever: he hops down to whoever stays below.
    if(p&&!p.dead&&!b.won){b.up=p.ground>=0&&p.y<t.p.y-110?(b.up||0)+1:0;if(b.up>100){b.up=0;p.y+=26;p.vy=3;p.ground=-1}}
    if(p&&!p.dead&&!b.won){b.x=p.x;if(p.stun>8&&b.t%2)p.stun--;if(p.hp>p.max*.14)return}
    if(!b.won){
     b.won=b.t;o.end=1;t.mood(0);t.g.haz=[];if(p)t.gone(p);for(const h of t.all)h.held=-1
     t.npc('olek',t.clamp(b.x,1180,2300),undefined,{f:sign(t.p.x-b.x)||1,pose:'sit'});t.free();t.heal(1);return}
    const n=b.t-b.won;if(n===40)t.say('olek2','olek');if(n===200){t.who('olek').pose='';t.walk(t.who('olek'),1190,2.6,-1);t.goal(1200)}
    if(n>360)t.go('kladka')
   }},
  // This one is falling.
  kladka:{map:'a',at:1300,check:true,
   set(t){t.g.oil=.5;folk(t,{gone:[3]});t.npc('olek',1190,undefined,{f:-1})},
   start(t,b){t.mood(0);t.goal(1240);t.g.r=0;t.g.r=3960;for(const p of guards(t))if(p.kind==='florek')t.gone(p);const f=t.npc('florek',560,undefined,{tag:'pada',f:1});f.hold='garnek';b.f=f.id;t.walk(t.who('olek'),1184,2.6,-1)},
   step(t,b){
    toys(t,b);const f=t.s.players.find(q=>q.id===b.f),o=t.who('olek');lampwork(t,b,{burn:.0001,quiet:1})
    if(!b.go){if(t.near(t.p,1240,190)||b.t>480){b.go=b.t;t.goal(null);t.g.r=1700;t.g.l=1108;t.say('zupa9',f);t.walk(f,1000,3)}return}
    const n=b.t-b.go
    if(!b.crack){if(f.x>980){b.crack=b.t;f.go=null;f.vx=0;t.hide(1);t.g.broken=t.time;t.emit('rip',1000,600);t.emit('creak',1000,600);t.shake(9);t.mood(2);f.hold='';t.put('garnek',1010,610,{fall:1});f.part={st:'climb',reach:1,v:.12,vx:0,to:900,a:0};f.pose='flail';t.say('trzyma',f);t.all.forEach(h=>{if(h.x<1150)h.x=1150})}return}
    const m=b.t-b.crack,q=f.part
    for(const g of t.props('garnek'))if(g.fall){g.y+=min(12,m*.4);if(g.y>800){t.take(g.id);t.emit('splash',1010,720)}}
    if(!b.done)t.cam({x:1070,y:560,z:1.35,k:.08})
    if(m===56&&q.st==='climb'){Object.assign(q,{st:'fall',v:1.15,a:0,to:1100});t.say('moze',o);t.face(o,-1);o.pose='point'}
    // You have the scarf. He has one too, and for once he is on time.
    if(m===200&&q.st==='fall'){o.pose='';throwScarf(o,f.x,f.y-30)}
    if(m>=210&&q.st==='fall'){Object.assign(q,{st:'reel',by:o.id,x:f.x,y:f.y,r:0,late:m});o.act=null;t.emit('snag',f.x,f.y-30,{a:o.id,b:f.id,n:1});b.olek=1}
    if(q.st==='reel'&&q.by!==o.id&&!b.mine){b.mine=1;o.pose=''}
    if(q.st==='safe'&&!b.done){b.done=b.t;f.pose='sit';t.mood(0);t.cam();t.f.olek=b.olek?1:0;t.save();t.emit('clap',1150,500);t.say(b.olek?'zlapal':'zlapala',f)}
    if(!b.done)return
    const k=b.t-b.done
    if(k===380)t.say('szybko');if(k===420)f.pose=''
    if(k===640){t.g.still=0;for(const [g,x] of [['zenka',1330],['bolek',1400]]){const p=t.who(g);if(p){p.pose='';p.hold='';if(p.x>1700)p.x=1700;t.walk(p,x,3.2,-1)}else{const p=t.npc(g,1690,undefined,{tag:'straz',f:-1});p.job={m:'rest',t:0};t.walk(p,x,3.2,-1)}}}
    if(k===800)t.talk('odwolane')
    if(k>830)t.cut('bronia')
   }},
  // The bridge comes along.
  bronia:{map:'r',at:1420,check:true,
   set(t){t.g.oil=.34;t.g.turn=0;t.g.boards=null;folk(t,{gone:[3]});const p=t.npc('bronia',1010,undefined,{f:1,size:1.14});p.job=null;t.npc('bolek',1120,undefined,{tag:'nosibolek'});t.npc('zenka',900,undefined,{tag:'nosizenka'});t.npc('olek',760,undefined,{f:1});t.npc('florek',700,undefined,{tag:'florekn',f:1})},
   start(t,b){t.mood(0);t.tune('lamp');t.g.clap=0},
   step(t,b){
    const p=t.who('bronia');toys(t,b)
    if(!b.on){under(t,p);if(b.t===10)t.walk(p,1200,1.7,1);if(b.t===130||t.near(t.p,p,150)&&b.t>30){t.talk('bronia1');b.on=b.t;t.mood(1);t.goal(LAMP);t.tip('bronia',420)}return}
    if(b.st===undefined){
     b.cr=b.cr||0;matron(t,b);const w=b.w
     // Two turns are easy. The third one sticks.
     t.g.oil=max(.12,t.g.oil-.0001);t.g.spin=(t.g.spin||0)+((t.g.turn||0)*PI*2-(t.g.spin||0))*.12
     if(w.m!=='carry'&&w.m!=='haul'&&b.t-(b.last??-99)>22&&t.use(LAMP,'Zakręć lampą',undefined,66)){b.last=b.t;t.emit('wheel',LAMP,520);if(b.cr<2){b.cr++;t.g.turn=(t.g.turn||0)+1;t.g.oil=.12+b.cr*.2}else{t.emit('creak',LAMP,520);t.g.jam=t.time;b.jam=(b.jam||0)+1}}
     if(w.m==='tired'||b.jam&&w.m==='come'&&w.n>1||b.t-b.on>2700&&['come','aim'].includes(w.m)){b.st=0;b.at=b.t;w.m='done';p.warn=0;p.go=null;t.mood(0);t.goal(LAMP);t.say('zmeczona',p);t.walk(p,2600,2.2,1)}
     return
    }
    under(t,p);const n=b.t-b.at
    t.g.spin=(t.g.spin||0)+((t.g.turn||0)*PI*2-(t.g.spin||0))*.12
    if(b.st===0){
     if(p.x<2570&&!p.go)t.walk(p,2600,2.2,1);if(!p.go)p.pose=p.pose==='kneel'?'':p.pose
     if(t.time-(b.last2??-99)>22&&t.use(LAMP,'Zakręć lampą',undefined,66)){b.last2=t.time;t.emit('wheel',LAMP,520);if(b.cr<2){b.cr++;t.g.turn=(t.g.turn||0)+1;t.g.oil=.12+b.cr*.2}else{t.g.jam=t.time;t.emit('creak',LAMP,520);b.jam=(b.jam||0)+1}}
     if(!p.go&&p.x>2540&&(b.jam&&b.cr>=2||n>1500)){b.st=1;b.at=b.t;b.cr=2;t.say('zaciela');t.g.jam=t.time}
     return
    }
    if(b.st===1){if(n===130)t.walk(p,2660,1.4,1);if(n>190&&!p.go&&!b.t3){b.t3=b.t;p.pose='point'}
     if(b.t3){const m=b.t-b.t3;if(m===24||m===60){t.emit('creak',LAMP,520);t.g.jam=t.time}if(m===96){t.g.turn=(t.g.turn||0)+1;t.g.oil=1;t.emit('wheel',LAMP,520);t.emit('lampon',2760,450,{n:1});p.pose=''}if(m===170)t.say('swieci',p);if(m>520)t.go('krawedz')}}
   }},
  // The planks have run out.
  krawedz:{map:'r',at:2560,check:true,
   set(t){t.g.oil=1;folk(t,{gone:[3]});t.npc('bronia',2620,undefined,{f:-1,size:1.14});t.npc('bolek',2520,undefined,{tag:'nosibolek'});t.npc('zenka',2720,undefined,{tag:'nosizenka'});t.g.boards=null},
   start(t,b){t.mood(0);t.goal(null);t.walk(t.who('bronia'),1420,2.4,-1);b.st=0;t.g.still=0;t.goal(1500)},
   step(t,b){
    const p=t.who('bronia'),g=t.g;toys(t,b);g.oil=1
    if(b.st===0){
     under(t,p);if(!p.go&&p.x>1450)t.walk(p,1420,2.4,-1)
     if(!p.go&&p.x<1450){b.st=1;b.at=b.t;for(const k of ['bolek','zenka']){const q=t.who('nosi'+k);q.tag='wolny'+k;q.hold='plank';t.walk(q,1215+(k==='zenka'?56:0),2.6,-1)}t.say('brzeg',p);g.boards=[floor(p.x/64)];p.x=floor(p.x/64)*64+32}
     return
    }
    const n=b.t-b.at
    if(b.st===1){if(n===170)for(const k of ['bolek','zenka']){const q=t.who('wolny'+k);if(q)q.hold=''}
     if(n>240&&(t.near(t.p,p,240)||n>900)){b.st=2;b.at=b.t;t.g.slide=t.time;p.pose='flail';t.say('slizga',p);t.emit('creak',p.x,600);t.goal(null)}return}
    if(b.st===2){
     t.cam({x:p.x,y:520,z:1.55,k:.07});if(n>12)t.cue('tap');p.x+=Math.sin(n/5)*.6
     const c=t.now('lash',e=>t.s.roster[e.a]);if(c&&abs(t.p.x-p.x)<360||n>250){b.mine=c?1:0;b.st=3;b.at=b.t;t.cue();p.pose='';if(c){t.emit('snag',p.x,p.y-30,{a:c.a,b:p.id,n:1});t.emit('catch',p.x,p.y-30,{a:c.a,b:p.id});p.f=sign(t.p.x-p.x)||1}t.say(c?'mamcie':'sama1',p)}
     return
    }
    // Holding out a hand is enough. So is waiting.
    if(b.st===3){
     t.cam({x:p.x,y:520,z:1.55,k:.07});if(n===190)t.say('daje');if(n>150)t.cue('palm')
     const o=n>150?t.offer(p):0;if(o>34||n>900){t.cue();b.st=4;b.at=b.t;t.emit('took',p.x,p.y-40);p.f=-1;t.walk(p,p.x-84,.8,1)}
     return
    }
    if(b.st===4){if(n===50)t.emit('stamp',p.x,600);if(n===110)t.say('mokra',p);if(n>200&&t.quiet||n>430){t.cam();t.cut('sniadanie')}}
   }},
  // Breakfast.
  sniadanie:{map:'r',at:1400,check:true,f:-1,
   set(t){
    t.g.oil=0;t.g.day=1;t.g.boards=null;t.put('garnek',1262,554,{small:1});t.npc('dorota',1150,undefined,{f:1});t.npc('bronia',1226,undefined,{f:1,pose:'sit'});t.npc('olek',1318,undefined,{f:-1,pose:'sit'});t.npc('zenka',1345,undefined,{f:-1,pose:'sit',hold:'tea'});t.npc('bolek',1492,undefined,{f:-1,pose:'sit',hold:'tea'});t.npc('florek',1450,undefined,{f:-1,hold:'zeszyt'})
    const k=t.npc('kluska',1980,undefined,{f:1,shoes:1});k.hold='tree';t.npc('sasiad8',3300,undefined,{f:-1});t.npc('baba',560);t.npc('dziad',640)},
   start(t,b){t.mood(0);t.hush(0);t.tune('lamp');b.n=0;t.say('sniad1','dorota')},
   step(t,b){
    toys(t,b);const f=t.who('florek'),k=t.who('kluska')
    if(b.t===480||b.t===1500&&!b.n)t.say(b.t===480?'florekp':'florekp2',f)
    const note=(k,l,x)=>{if(b[k])return;b[k]=1;b.n++;b.said=b.t;t.say(l,f);t.walk(f,x,3);t.g.notes=b.n}
    if(b.t>300&&!b.end){
     if(!b.buty&&t.use(1594,'Buty Doroty',undefined,40))note('buty','buty',1540)
     if(!b.zupa&&t.use(1270,'Zupa',undefined,38)){t.heal(1);note('zupa','zup',1330)}
     if(t.g.answer&&t.time-t.g.answer<4)note('sas','sasiad',1230)
     if(b.t>300)t.goal(!b.buty?1594:!b.sas?1190:!b.zupa?1270:null)
     if(b.t>1500&&b.n<3&&t.quiet){b.n=3;t.say('sam',f);b.said=b.t}
    }
    if(!b.kl&&t.near(t.p,k,110)&&t.quiet){b.kl=1;t.say((t.g.saved||0)>0||t.hab.saved8?'kluska1':'kluska0',k)}
    if(b.n>=3&&!b.end&&b.t-b.said>60&&t.quiet){b.end=b.t;t.goal(1300);t.say('trzy',f);const r=t.npc('rownia',860,undefined,{f:1});r.hold='rulon';t.walk(r,1112,1.6,1)}
    if(b.end){const n=b.t-b.end,r=t.who('rownia');if(n>150&&!r.go&&t.quiet&&!b.r){b.r=b.t;t.say('prosta',r)}
     if(b.r){const m=b.t-b.r;if(m===2)t.cam({x:1230,y:500,k:.04});if(m>60&&t.quiet&&!b.bell){b.bell=b.t;t.emit('bellbig',700,400);t.all.forEach(h=>{if(abs(h.vx)<1)t.face(h,-1)});for(const p of t.s.players)if(p.npc)p.f=p.x>1000?-1:p.f;t.cam({x:1000,y:470,k:.03});t.g.crane=t.time}if(b.bell&&b.t-b.bell>170)t.end()}}
   }}
 }
})
})()
