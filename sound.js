// The score and the hits share one limiter. Media elements remain the fallback.
const soundstage=(()=>{
 let score,noise,hits=[],target=-1,last=-1,previous=0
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
 function tone(from,to,duration,volume,delay=0){
  const at=ac.currentTime+delay,osc=ac.createOscillator()
  osc.frequency.setValueAtTime(from,at)
  osc.frequency.exponentialRampToValueAtTime(to,at+duration*.48)
  env(osc,at,volume,duration);osc.start(at);osc.stop(at+duration)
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
   const f=Math.max(45,hz*.51)
   tone(hz*1.52,f,d,v);tone(hz*2.35,f*2,d*.83,v*.48)
   wash(900,130,d,v*.7)
  }else if(hz<600){
   wash(hz*3,160,d*1.32,v*1.4,0,d*.21)
   tone(hz*.56,76,d,v*.29)
  }else{
   tone(hz*.61,hz*.59,d*1.85,v*.58)
   tone(hz*1.22,hz*1.2,d,v*.19)
   wash(3400,630,d,v*.55)
  }
 }
 function hit(l){
  if(mute)return
  l=Math.min(3,Math.max(1,l))
  if(!ready()||!hits[l])return sample(l)
  const now=ac.currentTime
  if(now-last<.034&&l<=previous)return
  previous=l;last=now
  const src=ac.createBufferSource()
  src.buffer=hits[l];src.playbackRate.value=.93+Math.random()*.12
  src.connect(master);src.start()
 }
 function material(kind){
  if(!ready())return
  if(kind==='m'){
   for(const [f,v] of [[126,.19],[341,.095],[772,.043],[1368,.024]])tone(f,f*.978,.93,v,.014)
   wash(2550,650,.28,.16)
  }else if(kind==='g'){
   wash(5200,1700,.37,.31)
   for(let i=0;i<9;i++){
    const f=1160+Math.random()*3200
    tone(f,f*.96,.14+Math.random()*.21,.04,.018+i*.034+Math.random()*.023)
   }
  }else{
   for(let i=0;i<4;i++){
    const at=i*.033
    wash(1600,380,.095,.34,at)
    tone(370-i*43,104,.14,.12,at)
   }
  }
 }
 return {init,level,cue,hit,material}
})()
