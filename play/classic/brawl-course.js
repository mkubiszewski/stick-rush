// The run through the yard: a clock between two flags, a ghost of the best run (own or sent by a friend in a link) and tricks to invent.
// Pure bookkeeping: it reads the match and never changes it. The app keeps the results.
const Course=(()=>{
 const from=330,to=4900,every=10,longest=60*90
 // Seconds. A run with rings only takes about nine, walking over everything over twenty.
 const medals=[['złoto',10],['srebro',14],['brąz',22]]
 const medal=t=>medals.find(m=>t<=m[1])?.[0]||''
 // What happened since the feet last touched the ground, in order. A trick looks only at that.
 const count=(l,k)=>l.filter(q=>q.t===k).length,then=(l,a,b)=>{const i=l.findIndex(q=>q.t===a);return i>=0&&l.slice(i+1).some(q=>q.t===b)}
 const tricks=[
  {id:'rings',t:'Trzy obręcze bez dotykania ziemi',ok:l=>count(l,'hook')>2},
  {id:'glass',t:'Z obręczy prosto przez szybę',ok:l=>then(l,'hook','pane')},
  {id:'step',t:'Odbij się od manekina i złap obręcz',ok:l=>then(l,'vault','hook')},
  {id:'loop',t:'Dwie pętle na jednej linie',ok:l=>l.some(q=>q.t==='loop'&&q.n>1)},
  {id:'throw',t:'Zakręć manekinem i traf nim drugiego',ok:l=>then(l,'fling','bowl')},
  {id:'drop',t:'Dwie obręcze i cios w lądowaniu',ok:l=>{const i=l.findIndex(q=>q.t==='hook'),r=l.slice(i+1);return i>=0&&r.some((q,k)=>q.t==='hook'&&r.slice(k+1).some(e=>e.t==='hit'))}},
  {id:'clean',t:'Cały bieg, najwyżej trzy lądowania',end:r=>r.lands<4},
  {id:'gold',t:'Bieg na złoto',end:r=>r.t<=medals[0][1]}
 ]
 let run=null,foe=null,air=[],ground=0,keep=0,was=null,lands=0
 function start(rival=null){run=null;keep=0;foe=rival;air=[];ground=0;was=null;lands=0}
 // One event of the player. Returns the id of a trick just done.
 function saw(e,done=[]){
  if(!['hook','pane','vault','loop','fling','bowl','hit'].includes(e.t)||(e.t==='hit'?e.b:e.a)!==0)return ''
  air.push({t:e.t,n:e.n||0,at:e.at||0});if(air.length>24)air.shift();if(e.t==='fling')keep=60
  return tricks.find(q=>q.ok&&!done.includes(q.id)&&q.ok(air))?.id||''
 }
 // One tick. Returns the result at the moment the second flag is passed.
 function tick(p){
  if(!p||p.dead)return null
  settle(p)
  const x=was;was=p.x
  if(run&&(p.x<from-40||run.n>longest))run=null
  if(!run&&x!==null&&x<from&&p.x>=from&&p.x-x<60){run={n:0,log:[]};lands=0}
  if(!run)return null
  if(run.n%every===0)run.log.push(Math.round(p.x),Math.round(p.y))
  run.n++
  if(p.x<to)return null
  run.log.push(Math.round(p.x),Math.round(p.y))
  const r={t:Math.round(run.n/.6)/100,log:run.log,lands};run=null;return r
 }
 // A thrown body lands after the thrower, so a throw is remembered for a moment longer than the flight.
 function settle(p){
  if(keep)keep--
  if(p.ground<0){ground=0;return}
  if(++ground===1&&run)lands++
  if(ground>2&&!keep)air=[]
 }
 const ended=(r,done=[])=>tricks.filter(q=>q.end&&!done.includes(q.id)&&q.end(r)).map(q=>q.id)
 // Where the other one was at this moment of the run, with the way behind for the scarf.
 function at(q,n){const k=n/every,i=Math.min(Math.floor(k),q.log.length/2-1),j=Math.min(i+1,q.log.length/2-1),u=Math.min(1,k-i);return [q.log[i*2]+(q.log[j*2]-q.log[i*2])*u,q.log[i*2+1]+(q.log[j*2+1]-q.log[i*2+1])*u]}
 function ghost(){
  if(!foe)return null
  const n=run?run.n:0,path=[];for(let i=0;i<9;i++)path.push(at(foe,Math.max(0,n-i*2.4)))
  return {path,name:foe.name||'',done:n/60>foe.t}
 }
 // How far ahead (minus) or behind the ghost, in seconds: when was the ghost here?
 function gap(){
  if(!run||!foe||run.n<30)return null
  const l=foe.log,x=was;let i=0;while(i<l.length/2-1&&l[i*2]<x)i++
  return (run.n-i*every)/60
 }
 // ---- A run in a link: name, time and the way. Everything that comes back is checked, it may have been written by anybody.
 const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',two=v=>abc[v>>6]+abc[v&63],num=(s,i)=>abc.indexOf(s[i])*64+abc.indexOf(s[i+1])
 const lift=3400,fit=v=>Math.max(0,Math.min(4095,Math.round(v)))
 function pack(q,name){let o='';for(let i=0;i<q.log.length;i+=2)o+=two(fit(q.log[i]/2))+two(fit((q.log[i+1]+lift)/2));return `bieg=${Math.round(q.t*100)}.${encodeURIComponent(name||'')}.${o}`}
 function unpack(text){
  const m=/^#?bieg=(\d{3,4})\.([^.]{0,160})\.([\w-]{16,2400})$/.exec(text||'');if(!m||m[3].length%4)return null
  let name='';try{name=decodeURIComponent(m[2])}catch{return null}
  const t=m[1]/100,log=[];for(let i=0;i<m[3].length;i+=4)log.push(num(m[3],i)*2,num(m[3],i+2)*2-lift)
  const n=log.length/2,right=Math.abs((n-1)*every/60-t)<.4&&t>=4&&log[0]<from+80&&log[log.length-2]>=to-4
  return right?{t,log,name:name.replace(/[\x00-\x1f<>]/g,'').slice(0,12)}:null
 }
 return {from,to,medals,medal,tricks,start,saw,tick,ended,ghost,gap,pack,unpack,foe:()=>foe,on:()=>!!run,time:()=>run?run.n/60:0}
})()
if(typeof module!=='undefined')module.exports=Course
