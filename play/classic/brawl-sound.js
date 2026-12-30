// Small synthesised effects plus the existing recorded hits and music.
const BrawlSound=(()=>{
 let ctx,out,noise,hits=[],music,tape,veil,sides=[],lane=null,wanted=false,on=true,last={},vol={music:1,fx:1}
 const base=()=>.3*vol.music,loud=()=>on?.8*vol.fx:0
 try{on=localStorage.brawlSound!=='off'}catch{}
 function unlock(){
  if(!ctx){
   try{ctx=new AudioContext()}catch{return}
   const limit=ctx.createDynamicsCompressor()
   out=ctx.createGain();out.gain.value=loud();out.connect(drive()).connect(limit).connect(ctx.destination)
   // Five places from left to right are enough to know where a blow came from.
   if(ctx.createStereoPanner)sides=[-.75,-.4,0,.4,.75].map(v=>{const n=ctx.createStereoPanner();n.pan.value=v;n.connect(out);return n})
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   for(let i=1;i<4;i++)fetch('hit'+i+'.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{hits[i-1]=b}).catch(()=>{})
   band()
  }
  ctx.resume();tune(true)
 }
 // A phone speaker cannot move air below two hundred hertz. A gentle curve adds the overtones by which the ear still hears the bass.
 function drive(){const n=ctx.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;c[i]=Math.tanh(x*1.5+.12*x*x)/Math.tanh(1.5)}n.curve=c;return n}
 // iOS ignores the volume of an audio element, so the music gets its own gain. The app serves files itself and hands over the whole track.
 function band(){
  music=new Audio();music.loop=true;tape=ctx.createGain();tape.gain.value=base()
  veil=ctx.createBiquadFilter();veil.type='lowpass';veil.frequency.value=2400;ctx.createMediaElementSource(music).connect(veil).connect(tape).connect(ctx.destination)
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
  node.connect(e).connect(lane||out)
 }
 // No two blows sound the same: every event is a little higher or lower than the last. Tunes and bells stay in tune.
 let bend=1
 const tuned=new Set(['bell','relic','done','clear','name','place','goal','go','crown','card','known','offer','took'])
 function tone(type,a,b,d,v){
  a*=bend;b*=bend
  const o=ctx.createOscillator(),t=ctx.currentTime
  o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,b),t+d)
  env(o,v,d);o.start();o.stop(t+d)
 }
 function wash(a,b,d,v,q=.8){
  a*=bend;b*=bend;v*=.92+Math.random()*.16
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
 let boomAt=-1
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
 // Under the feet: [landing, step]. The same body sounds different on every ground.
 const steel={katana(){tone('triangle',2900,2500,.3,.22);tone('sine',4300,4100,.16,.1)},hammer(){tone('square',210,120,.2,.2);tone('triangle',760,720,.34,.2)}}
 const floors={
  wood:[v=>{tone('sine',150,62,.13,v);wash(700,260,.08,v*.7)},v=>{tone('sine',210,110,.05,v);wash(900,500,.03,v*.6)}],
  stone:[v=>{wash(1700,500,.09,v);tone('sine',110,50,.09,v*.7)},v=>wash(2100,1200,.03,v)],
  metal:[v=>{tone('triangle',430,405,.3,v*.35);tone('sine',120,60,.12,v);wash(2600,1300,.05,v*.5)},v=>{tone('triangle',620,600,.09,v*.3);wash(2900,1900,.025,v*.6)}],
  grass:[v=>{wash(3000,900,.14,v*.6);tone('sine',105,52,.1,v*.7)},v=>wash(3600,2100,.06,v*.5)],
  snow:[v=>{wash(2100,600,.17,v*.8,2);tone('sine',90,50,.1,v*.5)},v=>wash(2300,1100,.09,v*.6,2.4)]
 }
 // ---- What goes on all the time: feet, breath, the pull of the scarf, the pulse of the fight. Called once a tick, never writes to the state.
 let ear=640,ground='wood',heat=0,effort=0,breathAt=0,beatAt=0,ticks=0,pull=null
 const walked={}
 function stringOf(){
  const o=ctx.createOscillator(),n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),e=ctx.createGain(),q=ctx.createGain()
  o.type='sawtooth';o.frequency.value=70;q.gain.value=.12;n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=3.2;e.gain.value=0
  o.connect(q).connect(f);n.connect(f);f.connect(e).connect(out);o.start();n.start();return {o,f,e,v:0}
 }
 const tension=p=>({swing:()=>.25+Math.min(.75,Math.abs(p.act.spin*p.act.len)/19),whirl:()=>.8,leash:()=>.55}[p.act?.k]?.()??(p.tied>4?.4:0))
 function strain(v){
  if(v>.02)pull??=stringOf();if(!pull||Math.abs(v-pull.v)<.03&&v)return
  pull.v=v;const t=ctx.currentTime;pull.e.gain.setTargetAtTime(v*.2,t,.05);pull.f.frequency.setTargetAtTime(300+v*900,t,.06);pull.o.frequency.setTargetAtTime(58+v*64,t,.06)
 }
 function breathe(p){
  const busy=p.act||p.dash||p.ground<0||p.run,low=p.hp<p.max*.25
  effort=Math.max(low?.6:0,Math.min(1,effort+(busy?.0035:-.0022)))
  if(effort<.5||p.act||p.dead||--breathAt>0)return
  breathAt=112-effort*48;const v=(effort-.3)*.16;wash(700,1500,.3,v*.7,1.6);setTimeout(()=>ctx&&wash(1500,480,.42,v,1.3),430)
 }
 function walk(p){
  if(p.ground<0||!p.run||Math.abs(p.vx)<2){walked[p.id]=40;return}
  if((walked[p.id]=(walked[p.id]||0)+Math.abs(p.vx))<74)return
  walked[p.id]=0;lane=sides.length?sides[Math.max(0,Math.min(4,Math.round(2+(p.x-ear)/300)))]:null;floors[ground][1](.16);lane=null
 }
 // The tune waits behind a curtain and comes forward with every blow. When somebody is close to losing, a heart joins in.
 function pulse(s,people){
  heat=Math.max(0,heat-.0022);if(veil&&ticks%6===0)veil.frequency.setTargetAtTime(s.phase==='fight'?1500*(12**Math.min(1,.25+heat)):1300,ctx.currentTime,.25)
  const worst=Math.min(1,...people.map(p=>p.hp/p.max));if(s.phase!=='fight'||worst>.22||s.saga||--beatAt>0)return
  beatAt=worst<.1?38:52;tone('sine',72,40,.12,.5);setTimeout(()=>ctx&&on&&tone('sine',62,36,.14,.4),150)
 }
 // Each fighter wins with their own five notes, in their own instrument. Order of Gear.fighters.
 const themes=[['triangle',[293,440,587,523,587],[0,.14,.28,.46,.6]],['sawtooth',[98,98,147,131,98],[0,.2,.4,.6,.8]],['square',[587,698,587,880,1175],[0,.08,.16,.24,.42]],['sine',[392,440,523,440,392],[0,.26,.5,.76,1.02]],['sawtooth',[659,523,784,659,988],[0,.09,.18,.27,.4]],['triangle',[196,294,392,294,392],[0,.18,.36,.5,.66]]]
 function theme(who){const q=themes[who];if(!q)return;dip(1.2);q[1].forEach((f,i)=>setTimeout(()=>ctx&&on&&tone(q[0],f,f,i===4?.9:.24,q[0]==='sawtooth'?.13:.24),500+q[2][i]*1000))}
 // The place itself: wind over stone, birds over grass, a hum of iron, drops under a roof. From the left or the right, now and then.
 const airs={wood:()=>tone('sine',1300,900,.05,.05),stone:()=>wash(260,520,1.6,.07,1.2),grass:()=>{for(const i of [0,1,2])setTimeout(()=>ctx&&on&&tone('sine',2500+i*260,3100,.07,.035),i*120)},metal:()=>tone('sine',84,80,1.8,.08),snow:()=>wash(420,900,2,.08,1.8)}
 let airAt=120,phase=''
 function air(){if(--airAt>0||!sides.length)return;airAt=260+Math.random()*340;lane=sides[Math.random()<.5?0:4];airs[ground]();lane=null}
 function turnOf(s){
  if(phase===s.phase)return
  if(s.phase==='outro'&&phase==='fight'&&!s.saga&&s.won?.length===1)theme(cast[s.won[0]])
  phase=s.phase
 }
 function frame(s,me,x,floor){
  if(!on||!ctx||ctx.state!=='running')return
  ticks++;ear=x;ground=floors[floor]?floor:'wood';turnOf(s);if(!s.saga)air()
  const people=s.players.filter(p=>s.roster[p.id]&&!p.dead),own=people.find(p=>p.id===me)
  strain(s.phase==='fight'?Math.max(0,...people.map(tension)):0);if(s.phase!=='fight')return pulse(s,people)
  people.forEach(walk);if(own)breathe(own);pulse(s,people)
 }
 const quiet=()=>{if(pull&&pull.v){pull.v=0;pull.e.gain.setTargetAtTime(0,ctx.currentTime,.05)}}
 const play={
  hit(e){
   const w=e.w||1
   if(w>2)blast(e.k==='fury'?3:1)
   heat=Math.min(1,heat+w*.09)
   if(steel[e.k])steel[e.k]();if(cast[e.a]===5&&w>1)tone('triangle',1180,1150,.22,.14)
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
  land(e){const v=Math.min(1,e.a<4?.55:.3);floors[ground][0](v)},
  fall(){tone('sine',90,34,.14,.6);wash(260,80,.12,.4);floors[ground][0](.7)},grip(){wash(700,300,.09,.5)},
  lash(){wash(900,4200,.16,.42,1.2)},snag(){wash(5200,1500,.05,.8,.6);tone('sine',240,90,.12,.6)},reel(){wash(2600,500,.22,.4,1.4);tone('triangle',180,420,.16,.18)},
  whirl(e){wash(380+Math.min(5,e.n)*130,1300+Math.min(5,e.n)*260,.24,.5,1.1)},fling(e){wash(700,3400,.2,.7,.8);if(e.n)tone('sine',420,840,.22,.3)},save(){wash(4200,1800,.05,.7);tone('sine',180,420,.24,.45)},rescue(){wash(700,3400,.2,.6,.8);tone('triangle',392,784,.3,.35)},hook(){wash(4200,1800,.05,.7);tone('square',620,240,.06,.12)},letgo(){wash(600,2800,.26,.55,.9)},loop(e){wash(500,2600+Math.min(4,e.n)*500,.34,.6,1);tone('sine',300+Math.min(5,e.n)*70,600+Math.min(5,e.n)*140,.26,.2)},toy(e){const n=Math.min(14,e.n||0);tone('triangle',294*2**([0,2,4,7,9,12,14,16,19,21,24,26,28,31,33][n]/12),180,.16,.5);wash(900,300,.06,.45)},toyland(e){tone('sine',170,70,.09,Math.min(.5,e.n*.04))},skip(){wash(420,110,.12,.55);tone('sine',110,50,.12,.5)},vault(){wash(420,110,.12,.9);tone('sine',170,520,.18,.45);wash(900,3000,.2,.4)},pane(){dip(1.1);wash(7500,3200,.3,.9,.5);shards()},rush(){tone('sine',130,40,.2,.8);wash(2200,300,.16,.6)},flow(e){for(let i=0;i<Math.min(6,e.n);i++)setTimeout(()=>ctx&&tone('triangle',[392,440,523,587,659,784][i],[392,440,523,587,659,784][i],.2,.18),i*55)},whip(){wash(6500,1600,.05,.8,.6);tone('triangle',900,1700,.16,.2)},bowl(){tone('sine',150,52,.2,.8);wash(900,300,.14,.6)},comeback(){wash(700,4200,.2,.7,.8);tone('triangle',330,660,.18,.28)},
  knot(){wash(3200,700,.12,.8);tone('triangle',330,660,.18,.35)},fury(){tone('sawtooth',90,560,.45,.3);wash(300,2600,.5,.6)},scene(){dip(.55);tone('sine',60,30,.6,.9)},time(){tone('square',330,330,.4,.14)},
  ko(e){if(e.a<4){blast(2);dip(1.3)}sample(2,.6,1);tone('sine',120,30,.6,.7)},boom(e){wash(500,45,e.r>100?.6:.25,1.1,.4);tone('sine',100,28,.45,.7)},
  clash(e){tone('triangle',e.n?1900:2600,e.n?500:1500,e.n?.5:.14,.5);wash(5200,900,e.n?.3:.09,.8,.6);if(e.n){blast(2);sample(2,.8,1)}},grind(){wash(1800,3200,.14,.4);tone('sawtooth',110,170,.16,.25)},
  finish(){blast(2);sample(2,.55,1)},parry(){tone('triangle',1300,2300,.18,.4)},slip(){dip(.45);wash(5200,300,.42,.7,.7);tone('sine',62,40,.5,.9)},counter(){blast(1.4);sample(2,.78,1);tone('triangle',990,1980,.3,.3);tone('sine',495,247,.35,.5)},block(){wash(1500,900,.08,.4)},known(){tone('triangle',392,392,.09,.22);setTimeout(()=>ctx&&tone('triangle',311,311,.16,.24),95)},
  free(){wash(900,4200,.14,.5);tone('sine',260,620,.16,.35)},tech(){wash(800,3200,.1,.4);tone('sine',300,520,.1,.25)},burst(){blast(1.3);wash(300,3800,.32,.7);tone('triangle',330,990,.24,.35)},
  crush(){wash(900,120,.3,.7)},freeze(){tone('triangle',2400,700,.3,.25)},revive(){tone('sine',330,990,.4,.3)},pick(){tone('triangle',520,1040,.1,.25)},
  empty(){tone('square',220,130,.08,.12)},jump(){wash(500,1100,.09,.15)},spring(){tone('sine',170,680,.25,.4)},dash(){wash(900,2600,.14,.35)},
  slam(){wash(260,50,.3,1);tone('sine',90,30,.3,.7);floors[ground][0](1)},thud(){wash(300,90,.14,.5);floors[ground][0](.8)},crack(){wash(1100,250,.18,.5)},ping(){tone('sine',2000,1500,.06,.14)},
  swing(){wash(900,1900,.08,.14)},goal(){[0,120,240].forEach((d,i)=>setTimeout(()=>tone('square',[392,494,659][i],[392,494,659][i],.25,.16),d))},
  kick(){tone('sine',260,90,.12,.5)},crown(){tone('triangle',660,1320,.25,.3)},pass(){tone('square',500,250,.15,.16)},go(){tone('square',440,880,.25,.15)},
  card(){tone('triangle',600,900,.12,.25)},taunt(){tone('sawtooth',300,240,.16,.1)},shot:e=>guns[e.k]?.()
 }
 function event(e){
  if(!on||!ctx||ctx.state!=='running')return
  const now=ctx.currentTime
  if(now-(last[e.t]??-1)<.03)return
  last[e.t]=now;bend=tuned.has(e.t)?1:.94+Math.random()*.12;lane=sides.length&&Number.isFinite(e.x)&&e.x?sides[Math.max(0,Math.min(4,Math.round(2+(e.x-ear)/300)))]:null;play[e.t]?.(e);lane=null;bend=1
 }
 function volume(v){Object.assign(vol,v);if(out)out.gain.value=loud();if(music)tape.gain.value=base()}
 // Phones suspend audio after a call or a trip to another app. The next touch brings it back.
 const wake=()=>{if(!ctx){unlock();return true}if(ctx.state!=='running')ctx.resume();return false}
  // What the speakers play, for the recorder of a clip.
 let copy
 function stream(){if(!ctx||!on)return null;if(!copy){copy=ctx.createMediaStreamDestination();out.connect(copy);tape?.connect(copy)}return copy.stream}
 return {frame,quiet,cast:list=>{cast=list},stream,volume,wake,level:()=>on?vol.music:0,unlock,toggle,event,tune,isOn:()=>on}
})()
