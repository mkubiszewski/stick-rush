// The score and the hits share one limiter. Media elements remain the fallback.
const soundstage=(()=>{
 let score,noise,hits=[],target=-1,last=-1
 function init(ctx){
  hits=[];last=-1;score=null;target=-1
  try{
   const gain=ctx.createGain()
   gain.connect(master)
   ctx.createMediaElementSource(music).connect(gain)
   score=gain
   music.volume=1
  }catch{}
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  let data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  for(let i=1;i<=3;i++){
   fetch($('hit'+i).src).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
    .then(buf=>{if(ctx===ac)hits[i]=buf}).catch(()=>{})
  }
 }
 function level(value){
  if(Math.abs(value-target)<.012&&value!==0&&value!==1||value===target)return
  if(score)score.gain.setTargetAtTime(value,ac.currentTime,value<target?.013:.067)
  else music.volume=value
  target=value
 }
 function ready(){return !mute&&ac?.state==='running'&&master&&noise}
 function env(node,at,peak,duration,rise=.002){
  const gain=ac.createGain()
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(peak,at+rise)
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
  node.connect(gain).connect(master)
 }
 function wash(from,to,duration,volume,delay=0,rise=.004){
  const at=ac.currentTime+delay,src=ac.createBufferSource(),bp=ac.createBiquadFilter()
  src.buffer=noise;src.loop=true
  bp.type='bandpass';bp.Q.value=.82
  bp.frequency.setValueAtTime(from,at)
  bp.frequency.exponentialRampToValueAtTime(to,at+duration)
  src.connect(bp);env(bp,at,volume,duration,rise)
  src.start(at,Math.random()*.6);src.stop(at+duration)
 }
 function cue(hz,d,v){
  if(!ready())return
  if(hz<240){
   wash(190,72,d,v*2.4)
   wash(580,160,d*.55,v*.7)
  }else if(hz<600){
   wash(hz*2,160,d*1.32,v,0,d*.21)
  }else{
   wash(2200,630,d,v*.85)
  }
 }
 function hit(l){
  if(mute)return
  l=Math.min(3,Math.max(1,l))
  const now=performance.now()
  if(now-last<100&&last>=0)return
  last=now
  if(!ready()||!hits[l])return sample(l)
  const src=ac.createBufferSource()
  src.buffer=hits[l];src.playbackRate.value=.93+Math.random()*.12
  src.connect(master);src.start()
 }
 function material(kind){
  if(!ready())return
  if(kind==='m'){
   wash(1260,420,.26,.14)
   wash(320,160,.33,.23)
  }else if(kind==='g'){
   wash(3800,1700,.34,.13)
   wash(2400,850,.24,.08,.06)
  }else{
   wash(920,380,.14,.24)
   wash(480,130,.21,.19,.025)
  }
 }
 return {init,level,cue,hit,material}
})()
