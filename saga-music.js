// A small live score: drums, bass and a plucked line, thicker in a fight and heavier against a boss.
const SagaMusic=(()=>{
 let ctx,out,noise,at=0,step=0,level=0,want=0,playing=false,loud=-1,hush=false
 const roots={wieczor:55,wzgorze:50,pozar:46,miasto:48,dachy:45,krag:43,ekspres:41,huta:40,przelecz:52,twierdza:38,szczyt:38,las:53,port:42}
 const scale=[0,2,3,7,8,12,14,15],turns=[0,0,-4,-2]
 const hz=n=>440*2**((n-69)/12)
 function start(){
  try{ctx=new AudioContext()}catch{return false}
  out=ctx.createGain();out.gain.value=0
  const squash=ctx.createDynamicsCompressor();out.connect(squash).connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate/2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  return true
 }
 function voice(type,f,t,d,v,cut=2400,bend=1){
  const o=ctx.createOscillator(),q=ctx.createBiquadFilter(),e=ctx.createGain()
  o.type=type;o.frequency.setValueAtTime(f,t);if(bend!==1)o.frequency.exponentialRampToValueAtTime(f*bend,t+d)
  q.type='lowpass';q.frequency.value=cut
  e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(v,t+.008);e.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(q).connect(e).connect(out);o.start(t);o.stop(t+d+.02)
 }
 function hiss(t,d,v,f){
  const n=ctx.createBufferSource(),q=ctx.createBiquadFilter(),e=ctx.createGain()
  n.buffer=noise;q.type='highpass';q.frequency.value=f;e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.0001,t+d)
  n.connect(q).connect(e).connect(out);n.start(t);n.stop(t+d)
 }
 function beat(t,root,len){
  const i=step%16,bar=(step/16|0)%4,base=root+turns[bar],n=(k,o=0)=>hz(base+scale[k%8]+o)
  if(i===0){for(const k of [0,3])voice('sawtooth',n(k),t,len*15,.05,520+level*260);voice('sine',hz(base-12),t,len*9,.2)}
  const melody=[0,-1,3,-1,4,-1,3,2,-1,5,-1,3,-1,2,1,-1][(i+bar*3)%16]
  if(melody>=0&&(level||i%4===0))voice('triangle',n(melody,12),t,.42,level?.085:.075,3200)
  if(!level)return
  if(i%8===0||level>1&&i%8===6)voice('sine',130,t,.3,.5,600,.32)
  if(i%8===4)hiss(t,.16,.16,1300)
  if(i%2===0||level>1)hiss(t,.035,.045,7000)
  if(i%2===0)voice('sawtooth',hz(base-12+(i===14?3:0)),t,.17,.13,level>1?900:560)
  if(level>1&&i%4===2)voice('square',n([4,3,2,0][bar],0),t,.2,.05,1500)
 }
 function tick(s,on){
  if(on&&!ctx&&!start())return
  if(!ctx)return
  if(on!==playing){playing=on;out.gain.setTargetAtTime(on?.5*BrawlSound.level():0,ctx.currentTime,.2);BrawlSound.tune(false)}
  if(!on)return
  if(loud!==BrawlSound.level()){loud=BrawlSound.level();out.gain.setTargetAtTime(hush?0:.5*loud,ctx.currentTime,.1)}
  // Some moments in the story belong to silence.
  if(hush!==!!s.saga.hush){hush=!hush;out.gain.setTargetAtTime(hush?0:.5*loud,ctx.currentTime,hush?.5:1.2)}
  if(ctx.state!=='running')ctx.resume()
  want=s.players.some(p=>p.boss&&!p.dead&&s.phase!=='menu')||s.saga.wall?2:s.saga.on?1:0
  const len=60/(level>1?142:level?122:88)/4
  if(at<ctx.currentTime-.2)at=ctx.currentTime+.05
  while(at<ctx.currentTime+.18){
   if(step%4===0)level=want
   beat(at,roots[s.world.at]||48,len);at+=len;step++
  }
 }
 function stop(){if(playing){playing=false;out.gain.setTargetAtTime(0,ctx.currentTime,.1)}}
 return {tick,stop}
})()
