// The last blow of a match once more, slowly. Keeps the newest snapshots and plays them back through the normal view.
const Replay=(()=>{
 const keep=150,after=84
 let hit=0,film=[],late=0,at=-1,round=-1,age=0,kept=[]
 function record(s){
  if(at>=0||!['fight','outro'].includes(s.phase))return
  if(s.round!==round){round=s.round;film=[];late=0}
  if(s.phase==='outro'){if(!late){late=1;hit=film.length}else if(!s.freeze)late++;if(late>after)return}
  film.push(Brawl.pack(s));if(film.length>keep){film.shift();hit--}
 }
 const clear=()=>{film=[];late=0;at=-1;round=-1}
 function start(){
  if(at>=0||film.length<40)return false
  at=0;age=0;kept=film;BrawlView.reset();return true
 }
 // The same scene once more, for the camera.
 function again(){if(at>=0||kept.length<40)return false;film=kept;late=after;return start()}
 // Any other stretch of play, slowest where it was best.
 function show(shots,peak){if(at>=0||shots.length<40)return false;film=shots;hit=peak;late=after;return start()}
 // One screen tick. The stretch around the knock-out runs at a third of the speed, the rest at half.
 function tick(onEvent){
  const n=Math.floor(at),q=film[n]
  age++
  if(!q){stop();return false}
  if(n!==tick.n){tick.n=n;tick.s=Brawl.unpack(JSON.parse(q));tick.s.phase='fight';BrawlView.consume(tick.s,onEvent)}
  BrawlView.update(tick.s);at+=n>hit-22&&n<hit+14?1/3:.7
  return true
 }
 function stop(){if(at>=0){clear();tick.n=-1;tick.s=null;BrawlView.reset()}}
 // Thumbs still hammering from the fight must not skip it.
 const skip=()=>{if(at<0||age<35)return false;stop();return true}
 return {again,show,has:()=>kept.length>=40,forget:()=>{kept=[]},skip,record,start,tick,stop,clear,on:()=>at>=0,state:()=>tick.s}
})()

// "How did I do that?" Adds up what happens within a breath and keeps the best stretch, so it can be sent to a friend.
const Moments=(()=>{
 const worth={slip:4,save:3,rescue:6,counter:6,loop:5,vault:5,catch:4,bowl:6,splat:5,fling:4,hook:2,pane:4,finish:7,parry:4,comeback:6,ko:4,whirl:3,bound:3,flow:4,clash:3},span=210,least=15,tail=46
 let film=[],heat=0,top=0,peak=0,cool=0,best=null,offer=0,seen=-1
 const mine=(s,e)=>e.a===undefined||e.a<s.roster.length&&!s.roster[e.a]?.bot
 function clear(){film=[];heat=top=cool=offer=0;best=null;seen=-1}
 const points=(s,e)=>e.t==='toy'?e.n>=4?3:0:e.t==='catch'&&!(e.n>0)?2:worth[e.t]||0
 // A quiet walk is not worth a film, and whoever stands far away is not in it.
 const dull=s=>s.saga&&!s.saga.on&&!s.players.some(p=>s.roster[p.id]&&(p.ground<0||p.act))&&!s.players.some(p=>p.team===1&&!p.dead&&abs(p.x-s.players[0].x)<700)
 const near=s=>s.players.length<7?s:{...s,players:s.players.filter(p=>s.roster[p.id]||abs(p.x-s.players[0].x)<760)},{abs}=Math
 // Called after every step of a game somebody plays here. Returns true when a new moment is ready.
 function watch(s){
  if(offer)offer--
  if(s.phase!=='fight'){if(film.length&&!top)film=[];if(!top)return false}
  if(!top&&heat<.5&&dull(s)){film=[];return false}
  if(s.phase==='fight'||top){film.push(Brawl.pack(near(s)));if(film.length>span){film.shift();peak--}}
  heat*=.989
  for(const e of s.fx)if(e.at===s.tick&&s.tick!==seen&&mine(s,e))heat+=points(s,e)
  seen=s.tick
  if(heat>=least&&heat>top){top=heat;peak=film.length-1;cool=tail}
  if(!top||--cool>0)return false
  const got=film.length>60&&(!best||top>best.score||!offer);if(got){best={film:[...film],hit:peak,score:top};offer=420}
  top=0;heat=0;return got
 }
 const play=()=>!!best&&Replay.show(best.film,best.hit)
 return {watch,clear,play,has:()=>!!best,offered:()=>offer>0,done:()=>{offer=0}}
})()
