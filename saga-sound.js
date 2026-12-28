// Sounds of the campaign: wood, water, cloth and people. SagaSound.play(event,state); SagaSound.sea(0..1) sets a soft bed of water.
// SagaMusic calls run(on) every frame, so the bed falls silent with the pause, the mute button and the end of a chapter.
const SagaSound=(()=>{
 let ctx,out,noise,bed,dead=false,going=false,tide=0,heard=-1,seed=11,ends=[],last={},baked={}
 const rate=22050,rnd=()=>(seed=(seed*16807)%2147483647)/1073741823.5-1,any=(a,b)=>a+(b-a)*Math.random()
 // The same setting of effects as in the fights.
 function fx(){try{return JSON.parse(localStorage['brawl.volume']||'{}').fx??1}catch{return 1}}
 const loud=()=>BrawlSound.isOn()?.8*fx():0
 function start(){
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   const limit=ctx.createDynamicsCompressor();limit.threshold.value=-14;limit.ratio.value=6
   out=ctx.createGain();out.gain.value=loud();out.connect(limit).connect(ctx.destination)
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()
   return true
  }catch{ctx=null;dead=true;return false}
 }
 // ---- Tools. `at` is seconds from now; every envelope opens and closes softly.
 let side=0,far=1
 function gate(node,src,at,d,v,rise){
  const e=ctx.createGain(),t=ctx.currentTime+.005+at,end=t+d
  ends=ends.filter(x=>x>ctx.currentTime);if(ends.length>=22)return
  ends.push(end)
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*far,t+Math.min(rise,d*.8));e.gain.setTargetAtTime(0,t+Math.min(rise,d*.8),Math.max(.004,(d-Math.min(rise,d*.8))/5));e.gain.linearRampToValueAtTime(0,end+.02)
  let to=out;if(side&&ctx.createStereoPanner){to=ctx.createStereoPanner();to.pan.value=side;to.connect(out)}
  node.connect(e).connect(to);if(src.buffer)src.start(t,Math.random()*1.5);else src.start(t);src.stop(end+.03)
 }
 function tone(type,a,b,d,v,at=0,rise=.006,cut=0){
  const o=ctx.createOscillator(),t=ctx.currentTime+.005+at;let n=o
  o.type=type;o.frequency.setValueAtTime(a,t);if(a!==b)o.frequency.exponentialRampToValueAtTime(Math.max(20,b),t+d)
  if(cut){n=ctx.createBiquadFilter();n.type='lowpass';n.frequency.value=cut;o.connect(n)}
  gate(n,o,at,d,v,rise)
 }
 function wash(a,b,d,v,at=0,q=.8,rise=.006,type='bandpass'){
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),t=ctx.currentTime+.005+at
  n.buffer=noise;n.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d)
  n.connect(f);gate(f,n,at,d,v,rise)
 }
 // Longer textures are computed once, on first use.
 function bake(name,secs,fill){
  if(baked[name])return baked[name]
  const b=ctx.createBuffer(1,Math.ceil(secs*rate),rate),d=b.getChannelData(0);fill(d,rate)
  let top=0;for(const x of d)top=Math.max(top,Math.abs(x));for(let i=0;i<d.length;i++)d[i]*=.9/(top||1)
  return baked[name]=b
 }
 function tape(buffer,v,at=0,pace=1){const n=ctx.createBufferSource();n.buffer=buffer;n.playbackRate.value=pace;gateFlat(n,at,buffer.duration/pace,v)}
 function gateFlat(n,at,d,v){
  const e=ctx.createGain(),t=ctx.currentTime+.005+at;ends=ends.filter(x=>x>ctx.currentTime);if(ends.length>=22)return
  ends.push(t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*far,t+.004);e.gain.setValueAtTime(v*far,t+d-.05);e.gain.linearRampToValueAtTime(0,t+d-.002)
  n.connect(e).connect(out);n.start(t)
 }
 // ---- Materials
 const knock=(v,at=0,f=1)=>{tone('sine',300*f,240*f,.12,v,at,.002);tone('triangle',690*f,640*f,.05,v*.35,at,.002);wash(1500*f,700*f,.035,v*.5,at,.9,.002)}
 const cloth=(v,at=0)=>wash(900,2700,.16,v,at,.7,.05)
 // Sticking and slipping: many small clicks through the body of a board.
 const groan=(name,secs,from,to,body)=>bake(name,secs,(d,sr)=>{
  let p=0,a=0,b=0;const w=6.2832*body/sr,r=.984
  for(let i=0;i<d.length;i++){const k=i/d.length;p+=(from+(to-from)*k+22*Math.sin(k*23))/sr;let x=0;if(p>=1){p-=1;x=.5+.5*Math.abs(rnd())}const y=2*r*Math.cos(w*(1+.12*Math.sin(k*5)))*a-r*r*b+x;b=a;a=y;d[i]=y*Math.sin(3.1416*k)**.6}
 })
 const applause=(n,secs)=>bake('clap'+n,secs,(d,sr)=>{
  for(let p=0;p<n;p++){let t=Math.abs(rnd())*.25;const gap=.2+Math.abs(rnd())*.09,f=900+Math.abs(rnd())*1300,g=.5+Math.abs(rnd())*.5
   while(t<secs-.1){let a=0,b=0;const at=t*sr|0,w=6.2832*f/sr,m=sr*.045|0,fade=Math.min(1,(secs-t)/(secs*.5));for(let i=0;i<m;i++){const y=1.86*Math.cos(w)*a-.865*b+rnd()*Math.exp(-i/sr*220);b=a;a=y;d[at+i]+=y*g*fade*Math.min(1,i/20)*(1-i/m)}t+=gap*(1+rnd()*.12)}}
 })
 const cheers=()=>bake('crowd',1.9,(d,sr)=>{
  for(let k=0;k<11;k++){let p=0,a=0,b=0;const f0=150+k*23+rnd()*12,f=620+k*41,w=6.2832*f/sr,late=Math.abs(rnd())*.18
   for(let i=0;i<d.length;i++){const t=i/sr-late;if(t<0)continue;const u=t/1.72;if(u>=1)break;p+=f0*(1+.35*Math.sin(3.1416*Math.min(1,u*1.5)))*(1+.012*Math.sin(t*(31+k)))/sr;p-=p|0;const x=(p*2-1)*.5+rnd()*.25,y=1.94*Math.cos(w)*a-.9409*b+x;b=a;a=y;d[i]+=y*Math.min(1,t*9)*(1-u)**1.2}}
 })
 const pour=()=>bake('pour',1.1,(d,sr)=>{for(let k=0;k<46;k++){const at=(Math.abs(rnd())*.95*sr)|0,f=(620+at/sr*700)*(1+rnd()*.25),m=sr*.05|0;for(let i=0;i<m&&at+i<d.length;i++)d[at+i]+=Math.sin(6.2832*f*(1+i/m*.5)*i/sr)*Math.min(1,i/60)*Math.exp(-i/m*5)}})
 const tear=()=>bake('rip',.42,(d,sr)=>{let a=0;for(let i=0;i<d.length;i++){const k=i/d.length;if(Math.abs(rnd())<.02+.05*k)a=rnd()*(.5+k);a*=.93;d[i]=(a+rnd()*.12)*Math.min(1,i/90)*(1-k)**.5}})
 const water=()=>{
  const n=rate*8,x=rate,b=ctx.createBuffer(2,n,rate),d=b.getChannelData(0),raw=new Float32Array(n+x);let a=0,z=0,h=0,u=0,w=0
  for(let i=0;i<n+x;i++){if(i%64===0){const k=i/n*6.2832;u=.65+.35*Math.sin(k*2);w=.05*(.5+.5*Math.sin(k*3))**2}const r=rnd();a+=(r-a)*.08;z+=(a-z)*.008;h+=(r-h)*.45;raw[i]=(a-z)*u+h*w}
  for(let i=0;i<n;i++){const k=i/x;d[i]=k<1?raw[i]*Math.sqrt(k)+raw[n+i]*Math.sqrt(1-k):raw[i]}
  const r=b.getChannelData(1);r.set(d.subarray(rate*3));r.set(d.subarray(0,rate*3),n-rate*3)
  return b
 }
 // ---- Events
 const events={
  plank(){tape(groan('lift',.34,70,150,520),.24);knock(.36,.2,.75);knock(.22,.29,1.1)},
  creak(){tape(groan('creak',.7,46,78,640),.34,0,any(.85,1.15))},
  splash(){wash(1500,260,.5,.6,0,.5,.012);tone('sine',170,60,.18,.45);wash(3800,1600,.7,.14,.12,.6,.12);for(let i=0;i<4;i++)tone('sine',any(500,900),any(1100,1700),.05,.08,.22+i*.09+any(0,.04))},
  // Cloth goes round, someone lands, and the chord says it is all right.
  catch(){cloth(.5);cloth(.34,.09);tone('sine',165,72,.2,.7,.13);wash(420,170,.12,.4,.13,.7);[293.7,440,587.3,740].forEach((f,i)=>tone('triangle',f,f,.75-i*.06,[.15,.13,.13,.09][i],.15+i*.045,.025,2600))},
  late(){wash(2200,700,.24,.2,0,.8,.03);tone('triangle',330,322,.3,.11,.04,.02,1500);tone('triangle',247,240,.45,.11,.2,.02,1300)},
  offer(){wash(700,1500,.42,.16,0,.6,.16);tone('sine',440,440,.6,.05,.08,.12)},
  took(){cloth(.26);tone('triangle',440,440,.4,.1,.05,.03,2200);tone('triangle',587.3,587.3,.7,.12,.19,.03,2200)},
  clap(e){const n=Math.max(1,e.n|0||6),size=n<4?2:n<12?7:18;tape(applause(size,size<4?1.2:size<12?1.8:2.4),size<4?.36:size<12?.46:.52,0,any(.96,1.05))},
  goose(){honk(0,.16,1);honk(.21,.26,.88)},
  tea(){tape(pour(),.26);tone('sine',2350,2340,.35,.05,1.06,.002);tone('sine',3720,3700,.2,.03,1.06,.002)},
  knock(){[0,.17,.37].forEach((t,i)=>knock(.55-i*.05,t))},
  bellbig(){[[1,1.1],[2,.7],[2.41,.42],[3,.3],[4.18,.18],[5.43,.1]].forEach(([k,v],i)=>tone('sine',131*k,130.6*k,3.4/(1+i*.55),v*.26,0,.004));wash(2400,900,.05,.2,0,.8,.002)},
  lampon(){wash(2600,5200,.16,.16,0,.8,.02);wash(500,260,.5,.1,.1,.6,.12);tone('sine',880,880,1.3,.06,.16,.06);tone('sine',1318.5,1318.5,1.1,.035,.24,.06)},
  beat(){tone('sine',980,960,.05,.13,0,.002);wash(2600,2000,.02,.1,0,1,.002)},
  tilt(){tape(groan('tilt',1.3,24,52,270),.3);tone('sine',62,44,1.1,.24,0,.2);wash(300,150,1,.14,.1,.8,.3)},
  rip(){tape(tear(),.36,0,any(.9,1.1))},
  wheel(){tone('sine',72,56,.3,.3,0,.03);wash(240,190,.3,.3,0,1,.04);knock(.18,.05,.6);knock(.13,.2,.66)},
  foam(){wash(2600,1300,.9,.13,0,.4,.25);wash(5200,3400,.7,.05,.2,.5,.25)},
  gust(){wash(260,760,.75,1,0,1.1,.3);wash(760,240,.8,.9,.5,1.1,.3);wash(1700,1100,.9,.16,.2,3,.35)},
  crowd(){tape(cheers(),.36,0,any(.96,1.04));tape(applause(7,1.8),.16,.15)},
  coin(){tone('triangle',1865,1860,.07,.12,0,.002);tone('triangle',2489,2480,.3,.12,.06,.002)},
  snore(){wash(190,300,.8,.6,0,3.5,.35);tape(groan('snore',.8,24,30,300),.2);wash(900,620,.75,.08,1,2,.25)},
  whistle(){for(let i=0;i<5;i++)tone('sine',i%2?2380:2240,i%2?2360:2220,.075,.09,i*.06,.014);tone('sine',2300,2080,.22,.09,.3,.02)},
  stamp(){tone('sine',170,58,.16,.55,0,.002);wash(900,240,.07,.5,0,.7,.002);wash(3200,1800,.05,.1,.12,1,.01)},
  door(){tape(groan('door',.55,38,96,820),.24);tone('sine',140,62,.17,.6,.52,.002);wash(700,200,.1,.45,.52,.7,.002);tone('triangle',1500,1300,.04,.09,.57,.002)}
 }
 function honk(at,d,k){
  const o=ctx.createOscillator(),q=ctx.createBiquadFilter(),t=ctx.currentTime+.005+at
  o.type='sawtooth';o.frequency.setValueAtTime(300*k,t);o.frequency.linearRampToValueAtTime(430*k,t+d*.25);o.frequency.linearRampToValueAtTime(330*k,t+d)
  q.type='bandpass';q.frequency.setValueAtTime(800,t);q.frequency.linearRampToValueAtTime(1250,t+d*.4);q.frequency.linearRampToValueAtTime(900,t+d);q.Q.value=2.4
  o.connect(q);gate(q,o,at,d,.62,.018);wash(1500,1100,d,.1,at,1.5,.02)
 }
 // The heavier textures are prepared one per frame, before anyone asks.
 const warm=[cheers,()=>applause(2,1.2),()=>applause(7,1.8),()=>applause(18,2.4),pour,tear]
 // The shortest time between two sounds of a kind.
 const rest={clap:.7,crowd:1,gust:.7,foam:.4,snore:1.2,creak:.25,tilt:.6,wheel:.16,bellbig:.5,tea:.8,goose:.25,beat:.08}
 function place(e,s){
  const p=s?.players?.find?.(p=>!p.dead&&!p.bot)||s?.players?.[0],dx=Number.isFinite(e.x)&&p&&Number.isFinite(p.x)?e.x-p.x:0
  side=Math.abs(dx)<60?0:Math.max(-.6,Math.min(.6,dx/900));far=Math.max(.25,1-Math.max(0,Math.abs(dx)-700)/1600)
 }
 function play(e,s){
  try{
   if(!e||!Object.hasOwn(events,e.t)||!BrawlSound.isOn()||!ctx&&(dead||!start()))return
   if(ctx.state!=='running'){wake();return}
   const now=ctx.currentTime;if(now-(last[e.t]??-9)<(rest[e.t]||.04))return
   last[e.t]=now;level();place(e,s);events[e.t](e)
  }catch{}
 }
 function level(){const v=loud();if(v!==heard){heard=v;out.gain.setTargetAtTime(v,ctx.currentTime,.03)}}
 const wake=()=>{if(ctx&&ctx.state!=='running')Promise.resolve(ctx.resume()).catch(()=>{})}
 // ---- The bed of water
 function swell(){
  if(!ctx)return
  const v=going&&BrawlSound.isOn()?tide*tide*.32:0
  if(!bed){if(!v)return;const n=ctx.createBufferSource();n.buffer=water();n.loop=true;bed=ctx.createGain();bed.gain.value=0;bed.v=0;n.connect(bed).connect(out);n.start()}
  if(bed.v!==v){bed.v=v;bed.gain.cancelScheduledValues(ctx.currentTime);bed.gain.setTargetAtTime(v,ctx.currentTime,going?.6:.12)}
 }
 function sea(v){const x=Math.max(0,Math.min(1,+v||0));if(x===tide)return;tide=x;try{swell()}catch{}}
 function run(on){
  if(!on&&!going)return
  try{
   if(on&&!ctx&&(dead||!start()))return
   if(!ctx)return
   if(on)wake()
   if(on!==going){going=on;swell()}
   if(on){level();warm.shift()?.()}
  }catch{}
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)run(false)})
 return {play,sea,run}
})()
