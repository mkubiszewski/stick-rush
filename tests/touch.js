;(()=>{
 const output=parent.document.querySelector('output')
 let fingers=0
 const steps=['obrót','pauza']
 let trial=0,phase='hold',portrait,started,finished=false,tapped=false
 function show(text){output.textContent=`A03 · ${steps[trial]} · ${text}`}
 function fail(text){
  finished=true
  show(`BŁĄD: ${text}. Odśwież, by powtórzyć.`)
 }
 function idle(){
  return joy===null&&!keys.a&&!keys.d&&!keys.j&&!charging&&!force&&!heldTime&&
   !activeGestures.size&&!document.querySelector('#pad .down')
 }
 function hold(now){
  if(queue.length)return fail('nieoczekiwana akcja przed próbą')
  if(mode!=='play')return show('Wybierz WRÓĆ.')
  if(!(charging&&joy!==null&&(keys.a||keys.d)&&fingers>=2)){
   started=null
   return show('Przytrzymaj prawą stronę drążka i ATAK. Poczekaj na sygnał.')
  }
  started??=now
  if(now-started<350)return
  drive(.35)
  if(!force)return fail('brak ładowania')
  portrait=innerHeight>innerWidth
  phase='interrupt'
  show(trial?'Trzymaj oba palce do automatycznej pauzy.':'Trzymaj oba palce i obróć telefon o 90°.')
 }
 function interrupt(now){
  if(queue.length)return fail('atak przed przerwaniem')
  if(trial&&mode==='play'&&now-started>=1000&&joy!==null&&charging)pause.click()
  if(trial?mode==='pause':portrait!==(innerHeight>innerWidth)&&mode==='play'){
   phase='release'
   return
  }
  if(!fingers){phase='hold';started=null}
 }
 function release(){
  if(!idle()||queue.length)return fail('aktywny gest lub akcja po przerwaniu')
  if(fingers)return show('Puść wszystkie palce.')
  if(mode==='pause')return show('Wybierz WRÓĆ.')
  tapped=false
  phase='tap'
  show('Teraz krótko stuknij ATAK jeden raz.')
 }
 function tap(){
  if(fingers||!tapped)return
  if(!idle()||queue.length!==1||queue[0].k!=='j')return fail('oczekiwano jednego ciosu')
  queue.length=0
  if(trial===0){trial++;phase='hold';started=null;return}
  finished=true
  output.textContent=`A03 OK · obrót i pauza · wibracje: ${tactile?'włączone':'wyłączone'}. Odśwież, by powtórzyć.`
 }
 function inspect(now){
  if(finished)return
  if(phase==='hold')hold(now)
  else if(phase==='interrupt')interrupt(now)
  else if(phase==='release')release()
  else tap()
  parent.requestAnimationFrame(inspect)
 }
 if(!touch)return show('Otwórz na urządzeniu dotykowym.')
 mute=true
 start();$('pathA').click();$('pathA').click();draw()
 addEventListener('resize',()=>draw())
 $('attackZone').addEventListener('pointerup',()=>{if(phase==='tap')tapped=true},true)
 for(const type of ['touchstart','touchend','touchcancel']){
  addEventListener(type,event=>{fingers=event.touches.length},{capture:true,passive:true})
 }
 parent.requestAnimationFrame(inspect)
})()
