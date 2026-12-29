// Every device ends up as {b: bits, a: aim angle or null}.
const Pads=(()=>{
 const {LEFT,RIGHT,UP,DOWN,JUMP,HIT,GUARD,THROW,TAUNT,HEAVY,FURY}=Brawl.bits
 const left={KeyA:LEFT,KeyD:RIGHT,KeyS:DOWN,KeyW:JUMP,Space:JUMP,KeyF:HIT,KeyG:HEAVY,KeyH:GUARD,KeyR:THROW,KeyT:TAUNT,KeyV:FURY}
 const right={ArrowLeft:LEFT,ArrowRight:RIGHT,ArrowDown:DOWN,ArrowUp:JUMP,KeyK:HIT,KeyL:HEAVY,Semicolon:GUARD,KeyO:THROW,KeyI:TAUNT,
  Numpad1:HIT,Numpad2:HEAVY,Numpad3:GUARD,Numpad5:THROW,Numpad0:TAUNT,Numpad4:FURY,KeyM:FURY}
 const all={KeyA:LEFT,KeyD:RIGHT,KeyS:DOWN,KeyW:JUMP,Space:JUMP,ArrowLeft:LEFT,ArrowRight:RIGHT,ArrowDown:DOWN,ArrowUp:JUMP,
  KeyJ:HIT,KeyK:HEAVY,KeyL:GUARD,ShiftLeft:GUARD,KeyE:THROW,KeyH:THROW,KeyT:TAUNT,KeyU:FURY}
 // A tap shorter than one tick is remembered until the next tick reads it.
 const recent=new Set(),keys=new Set(),mouse={x:0,y:0,b:0,recent:0,at:-9999},touch={b:0,recent:0,held:new Map()}
 let playing=()=>false,taken=[]
 const typing=e=>/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)
 addEventListener('keydown',e=>{
  if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return
  if(playing()&&(left[e.code]||right[e.code]||all[e.code]))e.preventDefault()
  if(!e.repeat)recent.add(e.code)
  keys.add(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>clear())
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse')Object.assign(mouse,{x:e.clientX,y:e.clientY,at:performance.now()})})
 function flush(){recent.clear();mouse.recent=touch.recent=0}
 function clear(){flush();keys.clear();mouse.b=0;touch.b=0;touch.held.clear();origin=null;stickBits=0;knob.hidden=true;for(const q of buttons)q.classList.remove('on')}
 const scene=document.getElementById('scene'),knob=document.getElementById('knob'),stick=document.getElementById('stick')
 scene.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse')return
  const bit=e.button===2?HEAVY:e.button===1?THROW:HIT
  mouse.b|=bit;mouse.recent|=bit;mouse.at=performance.now()
 })
 addEventListener('pointerup',e=>{if(e.pointerType==='mouse')mouse.b&=~(e.button===2?HEAVY:e.button===1?THROW:HIT)})
 addEventListener('contextmenu',e=>{if(playing())e.preventDefault()})
 const from=map=>{let b=0;for(const set of [keys,recent])for(const k of set)b|=map[k]||0;return b}
 // ---- Touch: a stick under the left thumb. On the right the nearest button answers, so a near miss still counts.
 let origin=null,stickBits=0,simple=false
 stick.addEventListener('pointerdown',e=>{
  e.preventDefault();stick.setPointerCapture(e.pointerId)
  origin={id:e.pointerId,x:e.clientX,y:e.clientY};knob.hidden=false;tilt(e)
 })
 stick.addEventListener('pointermove',tilt)
 function tilt(e){
  if(origin?.id!==e.pointerId)return
  let dx=e.clientX-origin.x,dy=e.clientY-origin.y
  const d=Math.hypot(dx,dy)
  // The base follows a long drag, so turning back answers at once.
  if(d>50){const k=1-50/d;origin.x+=dx*k;origin.y+=dy*k;dx-=dx*k;dy-=dy*k}
  const r=stick.getBoundingClientRect()
  knob.style.left=origin.x-r.left+'px';knob.style.top=origin.y-r.top+'px'
  knob.style.setProperty('--x',dx+'px');knob.style.setProperty('--y',dy+'px')
  const side=Math.abs(dx)>11&&Math.abs(dx)>Math.abs(dy)*.45,tall=Math.abs(dy)>24&&Math.abs(dy)>Math.abs(dx)*.8
  const was=stickBits&JUMP
  stickBits=(side?dx>0?RIGHT:LEFT:0)|(tall?dy>0?DOWN:UP:0)|(simple&&dy<-30?JUMP:0)
  if(stickBits&JUMP&&!was)touch.recent|=JUMP
 }
 function release(e){if(origin?.id===e.pointerId){origin=null;stickBits=0;knob.hidden=true}}
 for(const t of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(t,release)
 const acts=document.getElementById('acts'),buttons=[...acts.querySelectorAll('button')]
 function nearest(x,y){
  let best=null,gap=80
  for(const btn of buttons){
   if(!btn.offsetWidth||btn.style.visibility==='hidden')continue
   const r=btn.getBoundingClientRect(),d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)-r.width/2
   if(d<gap){best=btn;gap=d}
  }
  return best
 }
 // While the buttons are being arranged the thumbs press nothing.
 let frozen=false
 const starts=new Map()
 function hold(id,btn){
  const old=touch.held.get(id)
  if(old===btn)return
  if(btn){
   touch.held.set(id,btn);touch.recent|=Brawl.bits[btn.dataset.b]
   buzz(12)
  }else touch.held.delete(id)
  const down=[...touch.held.values()]
  for(const q of buttons)q.classList.toggle('on',down.includes(q))
 }
 acts.addEventListener('pointerdown',e=>{if(frozen)return;e.preventDefault();acts.setPointerCapture(e.pointerId);starts.set(e.pointerId,e.clientY);hold(e.pointerId,nearest(e.clientX,e.clientY))})
 acts.addEventListener('pointermove',e=>{
  if(!touch.held.has(e.pointerId))return
  if(simple){if(touch.held.get(e.pointerId).dataset.b==='HIT'&&starts.get(e.pointerId)-e.clientY>22)hold(e.pointerId,buttons.find(q=>q.dataset.b==='HEAVY'));return}
  // Rolling the thumb onto another button presses it without lifting.
  const btn=nearest(e.clientX,e.clientY),r=btn?.getBoundingClientRect()
  if(btn&&Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.42)hold(e.pointerId,btn)
 })
 for(const t of ['pointerup','pointercancel','lostpointercapture'])acts.addEventListener(t,e=>hold(e.pointerId,null))
 const touchBits=()=>[...touch.held.values()].reduce((a,q)=>a|Brawl.bits[q.dataset.b],stickBits|touch.recent)
 // ---- Gamepad: standard layout, right stick aims.
 function pad(i){
  const p=navigator.getGamepads?.()[i]
  if(!p)return {b:0,a:null}
  const [x,y,rx=0,ry=0]=p.axes,on=n=>p.buttons[n]?.pressed
  let b=0
  if(x<-.35||on(14))b|=LEFT
  if(x>.35||on(15))b|=RIGHT
  if(y<-.6||on(12))b|=UP
  if(y>.6||on(13))b|=DOWN
  if(on(0))b|=JUMP
  if(on(2)||on(7))b|=HIT
  if(on(3))b|=HEAVY
  if(on(5))b|=THROW
  if(on(1)||on(6))b|=GUARD
  if(on(4))b|=FURY
  if(on(11)||on(10))b|=THROW
  if(on(8))b|=TAUNT
  return {b,a:Math.hypot(rx,ry)>.45?round(Math.atan2(ry,rx)):null}
 }
 const round=a=>Math.round(a*100)/100
 function mine(aim){
  const t=touchBits(),k=from(all)|mouse.b|mouse.recent,g=taken.includes('pad0')?{b:0,a:null}:pad(0)
  const fresh=performance.now()-mouse.at<2500||mouse.b
  return {b:t|k|g.b,a:g.a??(fresh&&!t?round(aim(mouse)):null)}
 }
 function read(dev,aim){
  if(dev==='me')return mine(aim)
  if(dev==='kb1')return {b:from(left),a:null}
  if(dev==='kb2')return {b:from(right),a:null}
  if(dev==='touch')return {b:touchBits(),a:null}
  if(dev.startsWith('pad'))return pad(+dev[3])
  return {b:0,a:null}
 }
 let buzzes=true
 function buzz(ms){if(buzzes)navigator.vibrate?.(ms)}
 function rumble(dev,power){
  const i=dev==='me'?0:dev.startsWith('pad')?+dev[3]:-1
  navigator.getGamepads?.()[i]?.vibrationActuator?.playEffect?.('dual-rumble',{duration:90+power*110,strongMagnitude:power,weakMagnitude:power}).catch?.(()=>{})
 }
 return {freeze:v=>{frozen=v},setSimple:v=>{simple=v},buzz,buzzing:()=>buzzes,setBuzz:v=>{buzzes=v},flush,claim:list=>{taken=list},read,clear,rumble,pads:()=>[...navigator.getGamepads?.()||[]].filter(Boolean),setPlaying:f=>{playing=f}}
})()
