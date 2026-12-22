// A bounded, local portrait crop of the playfield, recorded before the player HUD.
const replay=(()=>{
 const view=$('film'),out=view.getContext('2d'),box=$('replay'),save=$('saveFilm')
 let frames=[],pool=[],bestClip=[],merit=0,peak=0,next=0,focus=null,playing=0,recorder=null,readyFile
 function reset(){
  frames=[];pool=[];bestClip=[];merit=peak=next=0;focus=null;readyFile=null
 }
 function show(m){
  $('highlight').hidden=!!lab||!['pause','gate','lost','win','epilogue'].includes(m)||frames.length<6&&!bestClip.length
 }
 function capture(now){
  if(mode!=='play'||lab||now<next||document.hidden)return
  next=now+50
  let z=shot.inverse?.inverse?.()
  const near=lock?.hp>0?lock:nearest()
  const interest=near&&abs(near.x-p.x)<245?near:null
  const x=p.x+(interest?(interest.x-p.x)*.49:p.f*28),y=F-p.y-80
  const at=z?z.transformPoint({x,y}):{x:x*r,y:y*r}
  const h=min(c.height,(interest?580:510)*r),w=h*9/16
  const target=clamp(at.x-w/2,0,c.width-w)
  focus=focus===null?target:lerp(focus,target,abs(target-focus)>w?.92:.36)
  const frame=pool.pop()||document.createElement('canvas')
  if(frame.width!==225){frame.width=225;frame.height=400}
  frame.getContext('2d').drawImage(c,focus,clamp(at.y-h*.55,0,c.height-h),w,h,0,0,225,400)
  const strength=kickAge<.06?kickPower:0
  frames.push({frame,strength})
  if(frames.length>80){
   const old=frames.shift()
   if(!bestClip.includes(old))pool.push(old.frame)
  }
  const value=combo*3+strength*3+(execution?.hit?22:0)+(pathRun.offered()?6:0)
  if(value>merit&&frames.length>=6){
   merit=value;peak=now+510
  }
  if(peak&&now>=peak){
   for(const f of bestClip)if(!frames.includes(f))pool.push(f.frame)
   bestClip=frames.slice();peak=0
  }
 }
 function paint(clip,i){
  out.drawImage(clip[i].frame,0,0,450,800)
  out.fillStyle='#160f17';out.fillRect(0,745,450,55)
  out.font='italic 900 29px Arial';out.textAlign='center';out.fillStyle='#ffda91'
  out.fillText('STICK RUSH',225,783)
  out.fillStyle='#ed4b31';out.fillRect(0,742,450*(i+1)/clip.length,3)
 }
 function play(clip,record=false){
  cancelAnimationFrame(playing)
  const timeline=[]
  clip.forEach((f,i)=>{
   timeline.push(i)
   if(f.strength>1)timeline.push(i)
  })
  let start=performance.now(),previous=-1
  function step(now){
   let n=max(0,Math.floor((now-start)/50))
   if(n>=timeline.length){
    if(record){if(recorder?.state==='recording')recorder.stop();return}
    start=now;n=0
   }
   let i=timeline[n]
   if(i!==previous){
    paint(clip,i)
    if(clip[i].strength&&!clip[i-1]?.strength){
     boom(106,.16,.17)
     if(record&&mix)note(134,.2,.22)
    }
    if(record&&mix&&n%10===0)note([146.83,110,116.54,87.31][Math.floor(n/10)%4],.65,.085)
    previous=i
   }
   playing=requestAnimationFrame(step)
  }
  step(start)
 }
 let mix=null
 function note(hz,duration,gain){
  const tone=ac.createOscillator(),amp=ac.createGain(),now=ac.currentTime
  tone.type='triangle';tone.frequency.value=hz
  if(duration<.3)tone.frequency.exponentialRampToValueAtTime(54,now+.13)
  amp.gain.setValueAtTime(.0001,now)
  amp.gain.exponentialRampToValueAtTime(gain,now+.008)
  amp.gain.exponentialRampToValueAtTime(.0001,now+duration)
  tone.connect(amp).connect(mix);tone.start();tone.stop(now+duration)
 }
 let selection
 function open(){
  selection=peak||!bestClip.length?frames.slice():bestClip
  if(!selection.length)return
  readyFile=null;recorder=null;box.hidden=false;save.disabled=false
  save.hidden=!view.captureStream||!window.MediaRecorder
  save.textContent='PRZYGOTUJ KLIP'
  play(selection)
 }
 function close(){
  cancelAnimationFrame(playing);box.hidden=true
  if(recorder?.state==='recording')recorder.stop()
 }
 $('closeFilm').onclick=close
 $('highlight').onclick=open
 save.onclick=async()=>{
  if(readyFile){
   if(navigator.canShare?.({files:[readyFile]})){
    try{return await navigator.share({files:[readyFile]})}catch(e){if(e.name==='AbortError')return}
   }
   const a=document.createElement('a');a.href=URL.createObjectURL(readyFile);a.download=readyFile.name;a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
  }
  let stream
  try{
   stream=view.captureStream(20)
   mix=null
   if(!mute&&ac?.state==='running'&&ac.createMediaStreamDestination){
    mix=ac.createMediaStreamDestination()
    stream.addTrack(mix.stream.getAudioTracks()[0])
   }
   const mime=['video/mp4','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
   const rec=recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{})
   const data=[]
   save.disabled=true;save.textContent='ZAPISUJĘ…'
   rec.ondataavailable=e=>{if(e.data.size)data.push(e.data)}
   rec.onerror=()=>{save.hidden=true;stream.getTracks().forEach(t=>t.stop())}
   rec.onstop=()=>{
    stream.getTracks().forEach(t=>t.stop())
    if(box.hidden||rec!==recorder)return
    mix=null
    if(data.length){
     readyFile=new File(data,['stick-rush.'+(rec.mimeType.includes('mp4')?'mp4':'webm')],{type:rec.mimeType.split(';')[0]})
     save.textContent='UDOSTĘPNIJ / ZAPISZ'
    }else save.textContent='SPRÓBUJ JESZCZE RAZ'
    save.disabled=false;play(selection)
   }
   rec.start();play(selection,true)
  }catch{stream?.getTracks().forEach(t=>t.stop());save.hidden=true;play(selection)}
 }
 return {reset,capture,show,active:()=>!box.hidden,close}
})()
