// Measures how the bodies move. The real simulation and the real view run without a screen; every drawn skeleton is caught on its way to the pen.
// MOTION_ROOT=<another checkout> measures that version instead, so an old problem can be shown with the same ruler.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=process.env.MOTION_ROOT||path.join(__dirname,'..'),{abs,max,min,hypot}=Math
// Something that can be called, read and added up, whatever the painter asks for.
const any=()=>{const f=()=>p,p=new Proxy(f,{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='length'?0:p,set:()=>true});return p}
function stage(){
 const ctx=vm.createContext({console,performance:{now:()=>0},matchMedia:()=>({matches:false}),innerWidth:844,innerHeight:390,devicePixelRatio:1,anything:any()})
 for(const f of ['brawl-gear','brawl-maps','brawl','brawl-bot','brawl-pose','figure','brawl-impact','brawl-light'])vm.runInContext(fs.readFileSync(path.join(root,f+'.js'),'utf8'),ctx,{filename:f})
 vm.runInContext('const Look=anything,Lang={t:t=>t},World=anything,Life=anything,Decor=anything,SagaView=anything,SagaData=anything,Road=anything,SagaMore=anything',ctx)
 for(const f of ['scarf-cloth','brawl-view'])if(fs.existsSync(path.join(root,f+'.js')))vm.runInContext(fs.readFileSync(path.join(root,f+'.js'),'utf8'),ctx,{filename:f})
 return vm.runInContext(`(()=>{const seen=new Map();Figure.paint=(g,q,r)=>{if(r.id!==undefined)seen.set(r.id,{q:q.map(a=>[a[0],a[1]]),f:r.f,k:r.k,dead:r.dead,cloth:(r.tails?r.tails.map(c=>c.p):[r.chain]).map(c=>c&&c.map(a=>[a.x,a.y]))})}
  const c={width:1688,height:780,clientWidth:844,clientHeight:390,getContext:()=>anything};BrawlView.init(c,false);return {Brawl,Gear,Arenas,BrawlBot:typeof BrawlBot==='undefined'?null:BrawlBot,Poses,view:BrawlView,seen}})()`,ctx)
}
const T=stage(),{Brawl,Gear,Arenas,Poses,view,seen}=T,{LEFT,RIGHT,UP,DOWN,JUMP,HIT,HEAVY,GUARD,THROW}=Brawl.bits
let s
function duel(f=0,g=0,gap=300,x=500){
 s=Brawl.create({roster:[{name:'a',fighter:f},{name:'b',fighter:g}],mode:'ko',goal:3,seed:5});s.map=Arenas.maps.findIndex(m=>m.name==='Dojo');s.twist='';s.gift='';s.blocks=Arenas.maps[s.map].solids.map(()=>1);s.phase='fight';s.drop=1e9
 s.players.forEach((p,i)=>Object.assign(p,{x:x+i*gap,y:600,gun:null,f:i?-1:1}));view.reset();for(let i=0;i<40;i++)tick();return s.players
}
const last=new Map()
function tick(a=0,b=0){
 for(const [k,v] of seen)last.set(k,v)
 seen.clear();Brawl.step(s,{0:{b:a},1:{b}});view.consume(s,()=>{});view.update(s);view.draw(s,0,true)
}
const failed=[],check=(ok,text)=>{console.log((ok?'  ok   ':'  FAIL ')+text);if(!ok)failed.push(text)}
const feet=[8,10],fighters=Gear.fighters.map((_,i)=>i)
// How far the feet that touch the ground slip between two ticks, in body units.
function slip(i,p){
 const a=last.get(i),b=seen.get(i);if(!a||!b||p.ground<0)return 0
 // The foot that sweeps along the floor is the blow itself, not a standing foot.
 const own=p.act&&Gear.moves[p.act.k]&&p.act.age>=Gear.moves[p.act.k][0]*.5?Poses.limb[p.act.k]:0
 return max(...feet.map(j=>j!==own&&max(p.y-a.q[j][1],p.y-b.q[j][1])<1.2*b.k?abs(b.q[j][0]-a.q[j][0])/b.k:0))
}
// The front leg becomes the rear one when a body turns round, so the feet are matched both ways and the shorter way counts.
const jump=(i,p,was)=>{
 const a=last.get(i),b=seen.get(i);if(!a||!b||a.dead||b.dead)return 0
 const gap=(m,n)=>hypot(b.q[m][0]-p.x-a.q[n][0]+was.x,b.q[m][1]-p.y-a.q[n][1]+was.y)/b.k
 return max(gap(0,0),gap(1,1),gap(4,4),gap(6,6),min(max(gap(8,8),gap(10,10)),max(gap(8,10),gap(10,8))))
}
const lift=(i,p)=>{const b=seen.get(i);return min(...feet.map(j=>p.y-b.q[j][1]))/b.k}
const sunk=(i,p)=>{const b=seen.get(i);return max(...feet.map(j=>b.q[j][1]-p.y))/b.k}

// 1. Standing. Feet do not move at all, and at least one carries the weight.
{
 let worst=0,air=0,both=0,n=0
 for(const f of fighters){const [p]=duel(f);for(let i=0;i<200;i++){tick();worst=max(worst,slip(0,p));air=max(air,lift(0,p));n++;if(feet.every(j=>p.y-seen.get(0).q[j][1]<1.2*seen.get(0).k))both++}}
 check(worst<.05,'idle: feet slip per tick '+worst.toFixed(3));check(air<1.2,'idle: lower foot above the ground '+air.toFixed(2));check(both/n>.95,'idle: both feet on the ground '+Math.round(both/n*100)+'% of the time')
}
// 2. Blows on the ground. A standing foot is not dragged by the body, nothing hovers or sinks, the limb is where the blow lands.
{
 const keys={jab1:HIT,launch:HEAVY,sweep:HEAVY|DOWN,body:HIT|DOWN,back:HEAVY|LEFT},sum={},reach={};let hover=0,deep=0,worst=''
 for(const k in keys)for(const f of fighters){
  const [p]=duel(f,0,150);let total=0;tick(keys[k])
  for(let i=0;i<50;i++){
   tick();total+=slip(0,p);deep=max(deep,sunk(0,p));const l=p.ground>=0?lift(0,p):0;if(l>hover){hover=l;worst=k}
   if(p.act?.age===Gear.moves[k][0]&&Poses.limb[k]){const b=seen.get(0),q=b.q[Poses.limb[k]],e=hypot(max(0,(q[0]-p.x)*p.f),q[1]-p.y+36*b.k)/b.k;reach[k]=min(reach[k]??99,e/Gear.moves[k][3])}
  }
  sum[k]=(sum[k]||0)+total/6
 }
 const all=Object.values(sum),mean=all.reduce((a,b)=>a+b)/all.length
 // Lunges still pull the rear foot a little when the body flies further than the leg is long. The limit guards what was won (before: about 60), it is not zero.
 check(mean<15,'blows: slip of standing feet in a whole blow, mean '+mean.toFixed(1)+' · '+Object.entries(sum).map(([k,v])=>k+' '+v.toFixed(1)).join(', '))
 check(hover<4,'blows: hovering '+hover.toFixed(1)+' '+worst);check(deep<.6,'blows: feet under the ground '+deep.toFixed(2))
 const low=Object.entries(reach).sort((a,b)=>a[1]-b[1])[0];check(low[1]>.4,'blows: the striking limb reaches out, least '+low[0]+' '+low[1].toFixed(2)+' of its reach')
}
// 3. Running: the foot on the ground keeps its place, there is a moment of flight, the hips rise and fall.
{
 let worst=0,name='';const flights=[],bobs=[]
 for(const f of fighters){const [p]=duel(f,0,900,220);for(let i=0;i<30;i++)tick(RIGHT);let slid=0,n=0,fly=0,lo=1e9,hi=-1e9
  for(let i=0;i<70;i++){tick(RIGHT);const b=seen.get(0),v=slip(0,p);if(lift(0,p)<1.2){slid+=v*b.k/abs(p.vx);n++}else fly++;const h=(p.y-b.q[2][1])/b.k;lo=min(lo,h);hi=max(hi,h)}
  if(slid/max(1,n)>worst){worst=slid/n;name=Gear.fighters[f].name};flights.push(fly/70);bobs.push(hi-lo)}
 check(worst<.2,'run: slip as a share of the speed '+worst.toFixed(2)+' '+name);check(min(...flights)>.04&&max(...flights)<.6,'run: share of flight '+flights.map(v=>v.toFixed(2)));check(min(...bobs)>.8,'run: hips rise and fall by '+bobs.map(v=>v.toFixed(1)))
}
// 4. No pops: hands, feet and head never teleport around the body when one thing turns into another.
{
 const plans={turn:i=>i<30?RIGHT:i<60?LEFT:i<63?RIGHT:0,jump:i=>i%40<2?JUMP|RIGHT:RIGHT,dodge:i=>i%50===5?GUARD|RIGHT:i%50<8?RIGHT:0,guard:i=>i%30<12?GUARD:0}
 let worst=0,where='',many=0
 const watch=(name,i)=>{const p=s.players[i],w=watch[i];if(p&&w&&seen.get(i)&&last.get(i)&&!s.freeze){const v=jump(i,p,w),m=p.act&&Gear.moves[p.act.k],snap=m&&abs(p.act.age-m[0])<6||p.held>=0||p.dash;if(!snap){if(v>26)many++;if(v>worst){worst=v;where=name+' '+Gear.fighters[s.roster[i].fighter].name+' '+(p.act?.k||'')+' stun '+p.stun+' down '+p.down}}}}
 const before=()=>s.players.forEach((p,i)=>watch[i]={x:p.x,y:p.y})
 for(const f of fighters)for(const k in plans){duel(f,0,900,300);for(let i=0;i<100;i++){before();tick(plans[k](i));watch(k,0)}}
 for(const f of fighters)for(const [k,b] of [['launch',HEAVY],['sweep',HEAVY|DOWN],['jab',HIT],['back',HEAVY|LEFT],['spin',0]]){duel(0,f,62);for(let i=0;i<150;i++){before();tick(k==='spin'?(i<30&&i%4<2?HIT:HEAVY):i<2?b:0,i===8?HEAVY|RIGHT:0);watch('hit by '+k,1)}}
 check(worst<34,'transitions: longest leap of a hand, foot or head in one tick '+worst.toFixed(1)+' ('+where+')');check(many<12,'transitions: leaps above 26 '+many)
}
// 5. Character. Every pair of fighters stands differently, even without colour and size.
{
 const shape=fighters.map(f=>{const [p]=duel(f);const b=seen.get(0);return b.q.slice(0,11).map(([x,y])=>[(x-p.x)/b.k,(y-p.y)/b.k])})
 let near=1e9,pair='';for(const a of fighters)for(const b of fighters)if(a<b){const d=shape[a].reduce((v,q,i)=>v+hypot(q[0]-shape[b][i][0],q[1]-shape[b][i][1]),0)/11;if(d<near){near=d;pair=Gear.fighters[a].name+'/'+Gear.fighters[b].name}}
 check(near>4,'silhouettes: closest pair '+pair+' differs by '+near.toFixed(1)+' per joint')
}
// 6. The scarf: cloth that hangs, streams behind, never stretches like rubber and never sinks into the floor.
{
 let long=0,deep=0,wild=0,hang=0,stream=0,rest=0
 const len=c=>c.slice(1).reduce((v,q,i)=>v+hypot(q[0]-c[i][0],q[1]-c[i][1]),0)
 for(const f of fighters){
  const [p]=duel(f,0,900,220);const at=()=>seen.get(0).cloth[0];if(!at()){wild++;continue}
  let calm=0;for(let i=0;i<60;i++)tick();const full=len(at())
  for(let i=0;i<60;i++){tick();const a=last.get(0).cloth[0],b=at();calm=max(calm,hypot(b[b.length-1][0]-a[a.length-1][0],b[b.length-1][1]-a[a.length-1][1]))}
  {const c=at(),e=c[c.length-1];hang+=(e[1]-c[0][1])/full/6;rest=max(rest,calm)}
  for(let i=0;i<260;i++){tick(i<60?RIGHT:i<120?LEFT:i%60<2?JUMP:i%60<9?GUARD|RIGHT:0);const c=at();if(!c)continue;long=max(long,len(c)/full);if(p.ground>=0)deep=max(deep,...c.map(q=>q[1]-p.y));if(c.some(q=>!Number.isFinite(q[0]+q[1])))wild++;if(i>30&&i<60)stream+=(c[0][0]-c[c.length-1][0])/full/29/6}
 }
 check(!wild,'scarf: everybody who fights wears one');check(hang>.55,'scarf: at rest it hangs down by '+hang.toFixed(2)+' of its length');check(rest<4,'scarf: the end calms down at rest, '+rest.toFixed(1)+' per tick');check(stream>.45,'scarf: streams behind a runner by '+stream.toFixed(2)+' of its length');check(long<1.12,'scarf: longest stretch '+long.toFixed(2));check(deep<.5,'scarf: under the floor '+deep.toFixed(1))
}
// 7. After the bell: the winner celebrates, the loser is low, a tired body stoops.
{
 let low=1e9,stoop=1e9
 for(const f of fighters){
  const [p,o]=duel(f,f);const head=i=>(s.players[i].y-seen.get(i).q[0][1])/seen.get(i).k,h=head(0);s.phase='outro';s.won=[0];s.wait=100;for(let i=0;i<60;i++)tick()
  low=min(low,head(0)-head(1));const q=duel(f,f)[0];q.hp=q.max*.1;q.calm=0;for(let i=0;i<90;i++)tick();stoop=min(stoop,h-head(0))
 }
 check(low>10,'end: the winner stands taller than the loser by at least '+low.toFixed(1));check(stoop>1.5,'tired: the head sinks by at least '+stoop.toFixed(1))
}
// 8. Styles of everybody else in the campaign: complete numbers, a stance above the ground.
if(Poses.styles)for(const k in Poses.styles){
 const st=Poses.styles[k],p={id:9,x:0,y:0,h:66,f:1,vx:0,vy:0,ground:0,held:-1,chase:-1,hp:1,max:2,run:0,st:{}},r=Poses.rig(p,'',k);let q
 for(const c of ['fidget','enter','win','lose'])assert.ok(st[c].every((v,i)=>i%2?v>0:v.length===13&&v.every(Number.isFinite)),k+' '+c)
 for(let t=0;t<500;t++)q=Poses.move(r,p,{t});assert.ok(q.flat().every(Number.isFinite),k);assert.ok(q[8][1]>-1.2&&q[10][1]>-1.2&&q[0][1]<-30,k+' stands')
}
// 9. Bots fight for real: no broken numbers anywhere, whatever happens.
{
 let bad=0,deep=0
 for(const f of fighters){duel(f,(f+1)%6,200);const keys=[HIT,HEAVY,THROW,JUMP|RIGHT,GUARD,LEFT,RIGHT,HIT|DOWN,HEAVY|DOWN,JUMP|LEFT,THROW|RIGHT];let a=0,b=0,z=f*7+1
  for(let i=0;i<900;i++){if(i%7===0){z=(z*16807)%2147483647;a=keys[z%11];b=keys[(z>>8)%11]}tick(a,b);for(const [i,v] of seen){if(v.q.flat().some(n=>!Number.isFinite(n)))bad++;const p=s.players.find(p=>p.id===i);if(p&&p.ground>=0&&!v.dead&&s.phase==='fight')deep=max(deep,...v.q.map(q=>(q[1]-p.y)/v.k))}}
 }
 check(!bad,'fights: broken numbers '+bad);check(deep<3,'fights: anything under the ground '+deep.toFixed(1))
}
// 7. What only a picture showed: a parry is seen, a roll stays on the floor, a jump has three phases, a miss looks unlike a hit.
{
 const at=(n,a,b=()=>0,gap=62,f=0)=>{const [p]=duel(f,0,gap),out=[];for(let i=0;i<n;i++){tick(a(i),b(i));const v=seen.get(0);out.push({q:v.q.map(c=>[(c[0]-p.x)/v.k,(c[1]-p.y)/v.k]),vy:p.vy,air:p.ground<0,act:p.act?.age,k:p.act?.k,parry:s.fx.some(e=>e.t==='parry'&&e.at===s.tick)})}return out}
 const far=(a,b)=>max(...[0,4,6].map(j=>hypot(a.q[j][0]-b.q[j][0],a.q[j][1]-b.q[j][1])))
 const g=at(50,i=>i<35?GUARD:0,i=>i<2?HIT:0),n=g.findIndex(q=>q.parry);check(n>0&&max(...g.slice(n,n+22).map(q=>far(q,g[n-1])))>12,'parry: the hands move, '+(n>0?max(...g.slice(n,n+22).map(q=>far(q,g[n-1]))).toFixed(0):'none'))
 let low=-99;for(const f of fighters)for(const q of at(12,i=>i<2?GUARD|RIGHT:0,()=>0,900,f))low=max(low,q.q[0][1]);check(low<-4,'roll: the head stays above the floor '+(-low).toFixed(1))
 const j=at(60,i=>i<12?JUMP:0,()=>0,900).filter(q=>q.air),up=j.find(q=>q.vy>-9),top=j.find(q=>q.vy>-.4),down=j.findLast(q=>q.air);check(far(up,top)>9&&far(top,down)>9,`jump: rise, top and fall differ ${far(up,top).toFixed(0)} ${far(top,down).toFixed(0)}`)
 const miss=at(40,i=>i<2?HEAVY:0,()=>0,900).find(q=>q.act===28),stop=at(60,i=>i<2?HEAVY:0,i=>i<45?GUARD:0).find(q=>q.act===28);check(miss&&stop&&far(miss,stop)>9,'kick: thin air and a guard end differently '+(miss&&stop?far(miss,stop).toFixed(0):'none'))
}
console.log(failed.length?'RUCH: '+failed.length+' poza normą':'Ruch OK');process.exitCode=failed.length?1:0
