// Small synthesised effects plus the existing recorded hits and music.
const BrawlSound=(()=>{
 let ctx,out,noise,hits=[],music,tape,wanted=false,on=true,last={},vol={music:1,fx:1}
 const base=()=>.3*vol.music,loud=()=>on?.8*vol.fx:0
 try{on=localStorage.brawlSound!=='off'}catch{}
 function unlock(){
  if(!ctx){
   try{ctx=new AudioContext()}catch{return}
   const limit=ctx.createDynamicsCompressor()
   out=ctx.createGain();out.gain.value=loud();out.connect(limit).connect(ctx.destination)
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   for(let i=1;i<4;i++)fetch('hit'+i+'.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{hits[i-1]=b}).catch(()=>{})
   band()
  }
  ctx.resume();tune(true)
 }
 // iOS ignores the volume of an audio element, so the music gets its own gain. The app serves files itself and hands over the whole track.
 function band(){
  music=new Audio();music.loop=true;tape=ctx.createGain();tape.gain.value=base()
  ctx.createMediaElementSource(music).connect(tape).connect(ctx.destination)
  if(!window.stickHome)music.src='nightfall.mp3'
  else fetch('nightfall.mp3').then(r=>r.blob()).then(b=>{music.src=URL.createObjectURL(b);tune(wanted)}).catch(()=>{})
 }
 function tune(play){
  wanted=play
  if(!music)return
  if(play&&on&&music.src)music.play().catch(()=>{})
  else music.pause()
 }
 function toggle(){
  on=!on
  try{localStorage.brawlSound=on?'on':'off'}catch{}
  if(out)out.gain.value=loud()
  tune(on)
  return on
 }
 function env(node,v,d){
  const e=ctx.createGain(),t=ctx.currentTime
  e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.001,t+d)
  node.connect(e).connect(out)
 }
 function tone(type,a,b,d,v){
  const o=ctx.createOscillator(),t=ctx.currentTime
  o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,b),t+d)
  env(o,v,d);o.start();o.stop(t+d)
 }
 function wash(a,b,d,v,q=.8){
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),t=ctx.currentTime
  n.buffer=noise;n.loop=true;f.type='bandpass';f.Q.value=q
  f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d)
  n.connect(f);env(f,v,d);n.start(t,Math.random()*.8);n.stop(t+d)
 }
 function sample(i,rate,v){
  if(!hits[i])return wash(700,160,.12,v)
  const n=ctx.createBufferSource();n.buffer=hits[i];n.playbackRate.value=rate;env(n,v,.6);n.start()
 }
 const guns={pistol:()=>wash(1900,300,.12,.7),uzi:()=>wash(2300,500,.06,.4),shotgun:()=>{wash(1200,120,.28,1);tone('square',150,40,.15,.2)},rail:()=>{tone('sawtooth',1900,90,.3,.22);wash(3000,400,.25,.6)},
  rocket:()=>wash(400,1500,.4,.6),grenade:()=>tone('sine',210,70,.16,.5),hole:()=>tone('sine',90,420,.35,.4),boomer:()=>wash(700,1500,.2,.4),chicken:()=>cluck(),gust:()=>wash(300,1900,.28,.9),frost:()=>tone('triangle',1500,900,.09,.2),flame:()=>wash(600,300,.09,.22)}
 function cluck(){tone('square',760,480,.07,.12);setTimeout(()=>ctx&&tone('square',900,380,.12,.13),85)}
 // Splinters land one after another, each smaller and quieter. The music waits until the last of them.
 function shards(){for(let i=0;i<11;i++){const f=1900+Math.random()*2600;setTimeout(()=>{if(!ctx)return;tone('triangle',f,f*.95,.1+Math.random()*.08,.16/(1+i*.22));if(i%3===0)wash(6800,4200,.04,.3/(1+i*.3))},i*62+Math.random()*50+(i>5?i*24:0))}}
 // Music steps back for a moment, so that one sound can be heard.
 function dip(secs){if(!music)return;const t=ctx.currentTime;tape.gain.cancelScheduledValues(t);tape.gain.setTargetAtTime(base()*.15,t,.02);tape.gain.setTargetAtTime(base(),t+secs,.12)}
 // A dry crack, a breath of silence, then the pressure wave.
 let boomAt=0
 function blast(power){
  const now=ctx.currentTime
  if(now-boomAt<.25)return
  boomAt=now;wash(5200,1800,.05,.9,.5);tone('square',190,40,.09,.35)
  if(music){tape.gain.value=base()*.2;setTimeout(()=>{tape.gain.value=base()},300+power*160)}
  setTimeout(()=>{if(on&&ctx){tone('sine',150,22,.45+power*.2,1.2);wash(240+power*60,35,.4+power*.25,1.2,.4)}},90+power*85)
 }
 // Every fighter strikes with their own material: cloth, horn, claw, bamboo, spark, iron. By the order of Gear.fighters.
 let cast=[]
 const voices=[[1,()=>wash(3000,700,.09,.28,1.2)],[.8,()=>tone('sawtooth',92,44,.2,.4)],[1.22,()=>wash(6200,3000,.05,.42,2)],[1.06,()=>{tone('square',880,520,.045,.12);tone('triangle',1320,700,.07,.24)}],[1.12,()=>{tone('sawtooth',1800,240,.08,.12);wash(5200,7400,.06,.24,3)}],[.9,()=>{tone('triangle',620,610,.32,.16);tone('sine',1490,1480,.2,.09)}]]
 const play={
  hit(e){
   const w=e.w||1
   if(w>2)blast(e.k==='fury'?3:1)
   const who=voices[cast[e.b]];if(who&&w>1)who[1]()
   sample(w>1?w-1:0,([0,1.12,.92,.7][w]+Math.random()*.08)*(who?who[0]:1),[0,.6,1,1][w])
   // A low body under the slap of the recording.
   tone('sine',[0,150,125,105][w],[0,60,38,28][w],[0,.09,.2,.38][w],[0,.45,.9,1.1][w])
   wash([0,1700,1100,800][w],[0,500,180,90][w],[0,.05,.12,.24][w],[0,.3,.6,.9][w])
  },
  break(){blast(1.6);sample(2,.55,1);tone('sawtooth',240,60,.5,.35);wash(2400,200,.4,.8)},quake(){wash(300,40,.5,1.2,.4);tone('sine',80,22,.6,1)},strike(e){if(e.k==='bolt'){wash(3000,200,.5,.7);tone('sine',90,30,.5,.6)}else wash(700,120,.22,.6)},smoke(){wash(500,2200,.2,.35)},
  roar(){tone('sawtooth',130,48,.8,.5);wash(600,80,.8,.7,.5)},coin(){tone('square',880,880,.06,.08);setTimeout(()=>ctx&&tone('square',1320,1320,.12,.08),60)},eat(){tone('triangle',440,880,.25,.25)},grow(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>ctx&&tone('triangle',f,f,.25,.2),i*90))},
  latch(){wash(3400,1500,.03,.7,2);tone('square',310,150,.05,.16);setTimeout(()=>ctx&&tone('sine',190,90,.08,.4),45)},
  bell(e){const f=[0,988,784,587][e.n];tone('sine',f,f*.995,1.6,.5);tone('sine',f*2.76,f*2.7,.5,.16)},relic(){[523,784,1047,1568].forEach((f,i)=>setTimeout(()=>ctx&&tone('triangle',f,f,.5,.2),i*110))},done(){[392,587,784].forEach((f,i)=>setTimeout(()=>ctx&&tone('triangle',f,f,.3,.25),i*120))},
  name(){tone('sawtooth',73,70,1.2,.4);wash(200,60,1,.8)},place(){tone('sine',196,196,1.4,.35);tone('sine',294,294,1.4,.2)},clear(){[392,523,659].forEach((f,i)=>setTimeout(()=>ctx&&tone('triangle',f,f,.3,.2),i*80))},
  splat(){sample(2,.75,1);wash(900,60,.4,1.1,.5);tone('sine',95,26,.45,1)},shift(){wash(1500,50,.9,1.3,.4);tone('sine',80,22,.8,1)},bound(){tone('sine',120,34,.22,.9);wash(400,80,.18,.6)},
  fall(){tone('sine',90,34,.14,.6);wash(260,80,.12,.4)},grip(){wash(700,300,.09,.5)},
  lash(){wash(900,4200,.16,.42,1.2)},snag(){wash(5200,1500,.05,.8,.6);tone('sine',240,90,.12,.6)},reel(){wash(2600,500,.22,.4,1.4);tone('triangle',180,420,.16,.18)},
  whirl(e){wash(380+Math.min(5,e.n)*130,1300+Math.min(5,e.n)*260,.24,.5,1.1)},fling(e){wash(700,3400,.2,.7,.8);if(e.n)tone('sine',420,840,.22,.3)},save(){wash(4200,1800,.05,.7);tone('sine',180,420,.24,.45)},rescue(){wash(700,3400,.2,.6,.8);tone('triangle',392,784,.3,.35)},hook(){wash(4200,1800,.05,.7);tone('square',620,240,.06,.12)},letgo(){wash(600,2800,.26,.55,.9)},loop(e){wash(500,2600+Math.min(4,e.n)*500,.34,.6,1);tone('sine',300+Math.min(5,e.n)*70,600+Math.min(5,e.n)*140,.26,.2)},toy(e){const n=Math.min(14,e.n||0);tone('triangle',294*2**([0,2,4,7,9,12,14,16,19,21,24,26,28,31,33][n]/12),180,.16,.5);wash(900,300,.06,.45)},toyland(e){tone('sine',170,70,.09,Math.min(.5,e.n*.04))},skip(){wash(420,110,.12,.55);tone('sine',110,50,.12,.5)},vault(){wash(420,110,.12,.9);tone('sine',170,520,.18,.45);wash(900,3000,.2,.4)},pane(){dip(1.1);wash(7500,3200,.3,.9,.5);shards()},rush(){tone('sine',130,40,.2,.8);wash(2200,300,.16,.6)},flow(e){for(let i=0;i<Math.min(6,e.n);i++)setTimeout(()=>ctx&&tone('triangle',[392,440,523,587,659,784][i],[392,440,523,587,659,784][i],.2,.18),i*55)},whip(){wash(6500,1600,.05,.8,.6);tone('triangle',900,1700,.16,.2)},bowl(){tone('sine',150,52,.2,.8);wash(900,300,.14,.6)},comeback(){wash(700,4200,.2,.7,.8);tone('triangle',330,660,.18,.28)},
  knot(){wash(3200,700,.12,.8);tone('triangle',330,660,.18,.35)},fury(){tone('sawtooth',90,560,.45,.3);wash(300,2600,.5,.6)},scene(){tone('sine',60,30,.6,.9)},time(){tone('square',330,330,.4,.14)},
  ko(e){if(e.a<4)blast(2);sample(2,.6,1);tone('sine',120,30,.6,.7)},boom(e){wash(500,45,e.r>100?.6:.25,1.1,.4);tone('sine',100,28,.45,.7)},
  clash(e){tone('triangle',e.n?1900:2600,e.n?500:1500,e.n?.5:.14,.5);wash(5200,900,e.n?.3:.09,.8,.6);if(e.n){blast(2);sample(2,.8,1)}},grind(){wash(1800,3200,.14,.4);tone('sawtooth',110,170,.16,.25)},
  finish(){blast(2);sample(2,.55,1)},parry(){tone('triangle',1300,2300,.18,.4)},slip(){dip(.45);wash(5200,300,.42,.7,.7);tone('sine',62,40,.5,.9)},counter(){blast(1.4);sample(2,.78,1);tone('triangle',990,1980,.3,.3);tone('sine',495,247,.35,.5)},block(){wash(1500,900,.08,.4)},
  crush(){wash(900,120,.3,.7)},freeze(){tone('triangle',2400,700,.3,.25)},revive(){tone('sine',330,990,.4,.3)},pick(){tone('triangle',520,1040,.1,.25)},
  empty(){tone('square',220,130,.08,.12)},jump(){wash(500,1100,.09,.15)},spring(){tone('sine',170,680,.25,.4)},dash(){wash(900,2600,.14,.35)},
  slam(){wash(260,50,.3,1);tone('sine',90,30,.3,.7)},thud(){wash(300,90,.14,.5)},crack(){wash(1100,250,.18,.5)},ping(){tone('sine',2000,1500,.06,.14)},
  swing(){wash(900,1900,.08,.14)},goal(){[0,120,240].forEach((d,i)=>setTimeout(()=>tone('square',[392,494,659][i],[392,494,659][i],.25,.16),d))},
  kick(){tone('sine',260,90,.12,.5)},crown(){tone('triangle',660,1320,.25,.3)},pass(){tone('square',500,250,.15,.16)},go(){tone('square',440,880,.25,.15)},
  card(){tone('triangle',600,900,.12,.25)},taunt(){tone('sawtooth',300,240,.16,.1)},shot:e=>guns[e.k]?.()
 }
 function event(e){
  if(!on||!ctx||ctx.state!=='running')return
  const now=ctx.currentTime
  if(now-(last[e.t]||0)<.03)return
  last[e.t]=now;play[e.t]?.(e)
 }
 function volume(v){Object.assign(vol,v);if(out)out.gain.value=loud();if(music)tape.gain.value=base()}
 // Phones suspend audio after a call or a trip to another app. The next touch brings it back.
 const wake=()=>{if(!ctx){unlock();return true}if(ctx.state!=='running')ctx.resume();return false}
  // What the speakers play, for the recorder of a clip.
 let copy
 function stream(){if(!ctx||!on)return null;if(!copy){copy=ctx.createMediaStreamDestination();out.connect(copy);tape?.connect(copy)}return copy.stream}
 return {cast:list=>{cast=list},stream,volume,wake,level:()=>on?vol.music:0,unlock,toggle,event,tune,isOn:()=>on}
})()
