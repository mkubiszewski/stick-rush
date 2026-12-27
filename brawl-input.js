// Every device ends up as {b: bits, a: aim angle or null}.
const Pads=(()=>{
 const {LEFT,RIGHT,UP,DOWN,JUMP,HIT,GUARD,THROW,TAUNT,HEAVY}=Brawl.bits
 const left={KeyA:LEFT,KeyD:RIGHT,KeyS:DOWN,KeyW:JUMP,Space:JUMP,KeyF:HIT,KeyG:HEAVY,KeyH:GUARD,KeyR:THROW,KeyT:TAUNT}
 const right={ArrowLeft:LEFT,ArrowRight:RIGHT,ArrowDown:DOWN,ArrowUp:JUMP,KeyK:HIT,KeyL:HEAVY,Semicolon:GUARD,KeyO:THROW,KeyI:TAUNT,
  Numpad1:HIT,Numpad2:HEAVY,Numpad3:GUARD,Numpad5:THROW,Numpad0:TAUNT}
 const all={KeyA:LEFT,KeyD:RIGHT,KeyS:DOWN,KeyW:JUMP,Space:JUMP,ArrowLeft:LEFT,ArrowRight:RIGHT,ArrowDown:DOWN,ArrowUp:JUMP,
  KeyJ:HIT,KeyK:HEAVY,KeyL:GUARD,ShiftLeft:GUARD,KeyE:THROW,KeyH:THROW,KeyT:TAUNT}
 const keys=new Set(),mouse={x:0,y:0,b:0,at:-9999},touch={b:0,held:new Map()}
 let playing=()=>false,taken=[]
 const typing=e=>/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)
 addEventListener('keydown',e=>{
  if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return
  if(playing()&&(left[e.code]||right[e.code]||all[e.code]))e.preventDefault()
  keys.add(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',clear)
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse')Object.assign(mouse,{x:e.clientX,y:e.clientY,at:performance.now()})})
 function clear(){keys.clear();mouse.b=0;touch.b=0;touch.held.clear();knob.hidden=true}
 const scene=document.getElementById('scene'),knob=document.getElementById('knob'),stick=document.getElementById('stick')
 scene.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse')return
  mouse.b|=e.button===2?HEAVY:e.button===1?THROW:HIT;mouse.at=performance.now()
 })
 addEventListener('pointerup',e=>{if(e.pointerType==='mouse')mouse.b&=~(e.button===2?HEAVY:e.button===1?THROW:HIT)})
 addEventListener('contextmenu',e=>{if(playing())e.preventDefault()})
 const from=(map,set=keys)=>{let b=0;for(const k of set)b|=map[k]||0;return b}
 // ---- Touch: a stick that appears under the thumb, and round buttons.
 let origin=null,stickBits=0
 stick.addEventListener('pointerdown',e=>{
  e.preventDefault();stick.setPointerCapture(e.pointerId)
  origin={id:e.pointerId,x:e.clientX,y:e.clientY};knob.hidden=false
  const r=stick.getBoundingClientRect();knob.style.left=e.clientX-r.left+'px';knob.style.top=e.clientY-r.top+'px';tilt(e)
 })
 stick.addEventListener('pointermove',tilt)
 function tilt(e){
  if(origin?.id!==e.pointerId)return
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y,d=Math.hypot(dx,dy),k=Math.min(1,46/(d||1))
  knob.style.setProperty('--x',dx*k+'px');knob.style.setProperty('--y',dy*k+'px')
  stickBits=d<13?0:(dx>10&&Math.abs(dx)>d*.36?RIGHT:dx<-10&&Math.abs(dx)>d*.36?LEFT:0)|(dy>d*.6&&d>24?DOWN:dy<-d*.6&&d>24?UP:0)
 }
 function release(e){if(origin?.id===e.pointerId){origin=null;stickBits=0;knob.hidden=true}}
 for(const t of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(t,release)
 for(const btn of document.querySelectorAll('#acts button')){
  const bit=Brawl.bits[btn.dataset.b]
  btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);touch.held.set(e.pointerId,bit);btn.classList.add('on')})
  for(const t of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(t,e=>{touch.held.delete(e.pointerId);btn.classList.remove('on')})
 }
 const touchBits=()=>[...touch.held.values()].reduce((a,b)=>a|b,stickBits)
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
  if(on(3)||on(5))b|=HEAVY
  if(on(1)||on(6)||on(4))b|=GUARD
  if(on(11)||on(10))b|=THROW
  if(on(8))b|=TAUNT
  return {b,a:Math.hypot(rx,ry)>.45?round(Math.atan2(ry,rx)):null}
 }
 const round=a=>Math.round(a*100)/100
 function mine(aim){
  const t=touchBits(),k=from(all)|mouse.b,g=taken.includes('pad0')?{b:0,a:null}:pad(0)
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
 function rumble(dev,power){
  const i=dev==='me'?0:dev.startsWith('pad')?+dev[3]:-1
  navigator.getGamepads?.()[i]?.vibrationActuator?.playEffect?.('dual-rumble',{duration:90+power*110,strongMagnitude:power,weakMagnitude:power}).catch?.(()=>{})
 }
 return {claim:list=>{taken=list},read,clear,rumble,pads:()=>[...navigator.getGamepads?.()||[]].filter(Boolean),setPlaying:f=>{playing=f}}
})()
