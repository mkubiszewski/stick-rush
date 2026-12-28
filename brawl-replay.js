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
 return {again,has:()=>kept.length>=40,forget:()=>{kept=[]},skip,record,start,tick,stop,clear,on:()=>at>=0,state:()=>tick.s}
})()
