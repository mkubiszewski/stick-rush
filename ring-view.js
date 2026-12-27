const drawRing=(()=>{
 const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
 const meters=document.querySelectorAll('#meters>div'),clock=document.querySelector('strong')
 const badge=document.querySelector('#badge'),guard=document.querySelector('[data-bit="32"]')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const replyButtons=[document.querySelector('[data-bit="8"]'),document.querySelector('[data-bit="16"]')]
 const jump=document.querySelector('[data-bit="4"]')
 const rush=document.querySelector('[data-bit="64"]')
 const colors=['#ff5334','#4fe5f5']
 const skies=[['#63395a','#ff965c'],['#472548','#ea4752'],['#272047','#ad97ef'],['#571c35','#ff722b']]
 const ink='#170f21',cream='#fff0b5'
 let center=480,zoom=1
 let back=document.createElement('canvas'),cache=''
 function rect(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function ball(c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function line(c,w,...coords){
  g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath()
  for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1])
  g.stroke()
 }
 function text(t,x,y,size,c){
  g.textAlign='center';g.fillStyle=c;g.font='italic 1000 '+size+'px system-ui';g.fillText(t,x,y)
 }
 function skyline(stage,w,h,f){
  const [a,b]=skies[stage],sky=g.createLinearGradient(0,0,0,f)
  sky.addColorStop(0,a);sky.addColorStop(1,b);rect(sky,(960-w)/2,0,w,h)
  ball(cream,680,f-207,94)
  for(let j=0;j<3;j++){
   g.globalAlpha=.16+j*.17
   for(let i=0;i<30;i++){
    const x=i*43-38,y=f-45-(2-j)*45-77*Math.abs(Math.sin(i*34+j))
    rect(ink,x,y,48,f-y)
    rect(ink,x+7,y-14,4,16)
    for(let k=0;k<4;k++)rect(b,x+6+k*9,y+10,4,7)
   }
  }
  g.globalAlpha=1
  for(const x of [115,852]){
   const d=x<400?1:-1
   line('#362038',11,x,f,x,f-282,x+152*d,f-282)
   line('#362038',5,x-36*d,f-276,x,f-340,x+145*d,f-282)
   line('#362038',3,x+120*d,f-282,x+120*d,f-191)
   rect('#362038',x+120*d-14,f-191,28,21)
   line('#362038',5,x,f-201,x+85*d,f-282)
  }
  rect(ink,(960-w)/2,f,w,h-f);rect(cream,(960-w)/2,f,w,3)
  for(let i=0;i<20;i++)line('#392138',2,i*55,f+5,i*110-510,h)
  for(let i=1;i<7;i++)rect('#37213a',0,f+i*i*7,w,2)
  back.width=canvas.width;back.height=canvas.height
  back.getContext('2d').drawImage(canvas,0,0)
 }
 // Render the trajectory from simulation time so a replay never rolls new particles.
 function spatter(event,age){
  const [stamp,x,y,dir,power,kind]=event
  const t=reduced.matches?70:age+2
  const origin=kind==='slam'?40:102
  let seed=stamp+x*31+y*47
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<12*power;i++){
   const sign=dir&&i%5?dir:rnd()<.5?1:-1
   const vx=sign*(1+rnd()*power*3.4),vy=-(rnd()*11+(kind==='lift'?5:0))
   const depth=3+rnd()*21,drop=origin+y+depth
   const land=(-vy+Math.sqrt(vy*vy+1.6*drop))/.8
   const dt=Math.min(land,t)
   const px=x+vx*dt,py=vy*dt+.4*dt*dt-origin-y
   const size=1+rnd()*(power+1),red=i%3?'#ae0728':'#ed1838'
   if(dt<land){
    line(red,size,px,py,px-vx*1.6,py-(vy+.8*dt)*1.6)
    ball(red,px,py,size*.78)
   }else{
    line(i%4?'#941432':'#de2141',size*.84,px,depth,px+size*2.7,depth)
   }
  }
 }
 function traces(s,blood){
  for(const event of s.marks){
   const [stamp,x,y,dir,power,kind]=event
   const age=stamp-s.time+(s.outro?60-s.outro:0)
   if(blood)spatter(event,age)
   if(age>13||power<2||reduced.matches)continue
   g.save()
   g.globalAlpha=(14-age)/14
   if(kind==='slam'||kind==='bomb'){
    for(let i=0;i<16;i++){
     const side=i%2?1:-1,reach=side*(26+age*10+i*3)
     line(cream,3,x+reach*.4,0,x+reach,-(i%5)*9-age)
    }
   }else{
    const distance=dir*(age*8+32)
    for(let i=-2;i<=2;i++)line(cream,3,x+distance,-y-90+i*6,x+distance*2,-y-90+i*26)
   }
   g.restore()
  }
 }
 function figure(p,id,time,end,blood,finish,counter){
  const responding=counter?.owner===id
  const throwArc=counter?.action===16?1-counter.left/24:0
  const grab=responding?Math.sin(throwArc*Math.PI):0
  const riposte=responding&&counter.action===8?1-counter.left/9:0
  g.save()
  if(end&&!p.hp){
   const t=(60-end)/60,d=p.out?(p.x<480?-1:1):Math.sign(p.dx)||-p.f
   const slam=finish==='slam'||finish==='throw',lifted=finish==='lift'||finish==='bomb'
   const flight=Math.min(1,t*(slam?3.2:1.45)),after=t-(slam?.3125:.69)
   const bounce=after>0&&after<.31?Math.sin(after*10)*(slam?34:12):0
   const x=p.out?p.x+d*t*230:Math.max(58,Math.min(902,p.x+d*flight*(slam?80:finish==='rush'?190:135)))
   const lift=Math.sin(flight*Math.PI)*(slam?14:lifted?138:82)+bounce+p.y*(1-flight)
   if(flight===1&&!p.out){
    g.translate(x,-lift);g.scale(d,1)
    line(colors[id],6,28,-14,8,-4,-57,-3)
    line(ink,14,-64,-9,-35,-29,-6,-12,-61,-6)
    line(ink,21,-8,-12,34,-16)
    ball(ink,54,-17,17);line(colors[id],6,48,-30,54,-6)
    line(ink,11,26,-18,10,-7,44,-4);ball(colors[id],44,-4,7)
    if(blood)line('#bf0831',5,66,-16,72,-3,92,-2)
    g.restore();return
   }
   g.translate(x,-lift-62+flight*45+(p.out?230*t*t:0))
   g.rotate(d*flight*(p.out?5:lifted?7.84:1.55))
   g.translate(-p.x,p.y+62)
  }
  if(!responding&&throwArc&&!reduced.matches){
   g.translate(p.x,-p.y-64)
   g.rotate(-counter.dir*throwArc*2*Math.PI)
   g.translate(-p.x,p.y+64)
  }
  if(p.launch&&p.hp&&!reduced.matches){
   g.translate(p.x,-p.y-64)
   g.rotate(-p.f*(24-p.launch)*Math.PI/12)
   g.translate(-p.x,p.y+64)
  }
  if(p.move===16&&p.dive&&p.age<12){
   for(let j=0;j<4;j++)line(j%2?cream:colors[id],4,p.x+j*10,-p.y-54,p.x+j*10-p.f*50,-p.y-130-j*12)
  }
  if(p.dash){
   for(let j=1;j<=6;j++){
    g.globalAlpha=.5/j
    line(colors[id],8,p.x,-45-j*8,p.x-p.dir*(60+j*14),-45-j*8)
   }
   g.globalAlpha=1
   g.translate(p.x,-60);g.rotate(p.dir*6.28*(10-p.dash)/10);g.translate(-p.x,60)
  }
  const c=colors[id],body=p.flash>4&&(!end||end>54)&&p.hp>0?cream:ink
  if(p.kickoff){
   g.save();g.globalAlpha=p.kickoff/12
   g.beginPath();g.ellipse(p.takeoffX,-p.takeoffY,90-5*p.kickoff,10,0,0,Math.PI*2)
   g.strokeStyle=cream;g.lineWidth=4;g.stroke();g.restore()
  }
  if(p.move===64&&p.age<20){
   const x=p.x,y=-p.y-76
   for(let j=0;j<5;j++){
    const height=y+j*13-24
    line(j%2?c:cream,6,x-p.f*16,height,x-p.f*(80+(j*33+p.age*17)%90),height)
   }
   ball('#ffdb7255',x,y,72)
  }
  const bob=Math.sin(time/140+id)*3,run=p.y?11:Math.sin(time/95)*(p.running?15:Math.min(13,Math.abs(p.dx)))
  const wind=Ring.attack(p)[0],q=p.age-wind
  const stretch=riposte?riposte:p.move?Math.max(0,Math.min(1,(q+5)/5,(14-q)/9)):0
  const pull=p.move&&q<0?Math.sin(Math.PI*p.age/wind):0
  const lean=grab?grab*16:p.stun?-24:p.guard?-6:6+stretch*20-pull*20
  const y=-94+bob+(p.guard?10:pull*13)
  const kick=p.move===16||p.style===1&&p.move===8
  g.save();g.translate(p.x,0);g.scale(p.f,1)
  if(p.hp&&!p.launch&&!p.dash&&(!throwArc||responding)){
   g.globalAlpha=.4;line('#ffad75',5,-38,3,38,3);g.globalAlpha=1
  }
  g.translate(0,-p.y)
  if(!p.hp&&end)line(c,6,lean,y,lean-8,y+50)
  else for(let j=0;j<2;j++)line(c,7-j*3,lean,y,-30+lean,y+2,-65+lean,y-10+Math.sin(time/100+j)*7,-95+lean,y+Math.sin(time/150+j)*12)
  line(body,13,0,-53,-22-run,-30,-34+run,-5,-25+run,-5)
  const leg=kick?stretch:0
  line(body,14,0,-53,24+leg*20,-32-leg*46,32+leg*72-run,-6-leg*74,42+leg*70-run,-6-leg*74)
  line(body,20,0,-53,lean,y)
  ball(body,lean+3,y-21,17)
  line(c,6,lean-9,y-23,lean+18,y-23)
  line(body,11,lean,y,lean-13,y+24,lean+9,y+6)
  const hand=p.guard?34:37+(kick?0:stretch*(Ring.attack(p)[3]-42))-pull*30
  const high=p.guard?y-24:y+4-60*grab
  line(body,12,lean,y,(lean+hand)/2+6,y+21-21*stretch,hand,high)
  ball(c,hand,high,8);line(c,7,-5,-59,9,-59)
  if(blood&&p.hp<70){
   line('#bb062b',4,lean+14,y-15,lean+9,y-6)
   if(p.hp<35)line('#ec1734',5,lean,y+7,lean-4,y+22)
  }
  if(p.guard)line(p.guard<=10?cream:c,5,39,y-36,49,y-7,41,y+24)
  if(p.move&&q<0&&p.move!==8)ball(cream,hand,high,5+pull*7)
  if(stretch>.5)line(cream,3,hand-21,high-8,hand+10,high-8)
  g.restore();g.restore()
 }
 function extras(s,time){
  if(s.bomb>=0){
   const p=s.players[s.bomb],x=Math.max(54,Math.min(906,p.x)),y=-p.y-165
   const c=s.fuse<=120?'#ff4924':'#ffce57'
   const r=24+3*Math.sin(time/(s.fuse<120?48:120))
   line(ink,5,x,y-22,x+6,y-34,x+14,y-36)
   ball(cream,x+15,y-36,6);ball(c,x,y,r);ball(ink,x,y,20)
   text(Math.ceil(s.fuse/60),x,y+9,27,c)
  }
  if(s.orb){
   const {x,y,speed,delay,bounces}=s.orb
   g.save()
   if(delay)g.globalAlpha=.35
   for(let j=6;j>=1;j--)ball('#ff752f66',x-speed*j*.9,-y,22-j*2)
   ball('#ff974444',x,-y,34);ball(ink,x,-y,24)
   ball(bounces>2?'#ff5227':'#ffc442',x,-y,20);ball(cream,x,-y,12)
   g.restore()
  }
 }
 function counterPrompt(s,me){
  const c=s.counter,p=s.players[c.owner]
  const mine=c.owner===me
  g.save()
  g.strokeStyle=cream;g.lineWidth=5
  g.beginPath();g.arc(p.x,-70,82,-Math.PI/2,Math.PI*(2*c.left/40-.5));g.stroke()
  const w=384
  rect(ink,center-w/2,-288,w,70)
  rect('#ffe28a',center-w/2,-218,w*c.left/40,6)
  text(mine?'PARADA!':'RYWAL PARUJE',center,-258,28,cream)
  text(mine?'J   KONTRA     /     K   RZUT':'UWAŻAJ NA KONTRĘ',center,-230,21,'#ffffff')
  g.restore()
 }
 function hud(s,me){
  const reply=s.counter?.owner===me&&!s.counter.action
  replyButtons.forEach((b,i)=>{
   const label=reply?(i?'RZUT':'KONTRA'):(i?'MOCNY':'ATAK')
   if(b.firstChild.nodeValue!==label)b.firstChild.nodeValue=label
   b.classList.toggle('reply',reply)
  })
  clock.textContent=Math.ceil(s.time/60)
  s.players.forEach((p,i)=>{
   const m=meters[i],name=(me===i?'TY · ':'')+Ring.styles[p.style][0]+' '+('●'.repeat(s.wins[i])+'○'.repeat(3-s.wins[i]))
   if(m.firstChild.textContent!==name)m.firstChild.textContent=name
   const bars=m.querySelectorAll('span')
   bars[0].style.width=p.hp+'%';bars[1].style.width=p.bar+'%'
  })
  const live=s.bomb>=0
  badge.classList.toggle('live',live)
  const info=live?(s.bomb===me?'ODDAJ BOMBĘ':'BOMBA U RYWALA')+' · '+(s.fuse/60).toFixed(1)+' s':Ring.rules[s.rule][0].toUpperCase()
  if(badge.textContent!==info)badge.textContent=info
  const cd=s.players[me].reload
  guard.classList.toggle('cool',!!cd)
  const hint=cd?(cd/60).toFixed(1):'L'
  if(guard.lastChild.textContent!==hint)guard.lastChild.textContent=hint
  const self=s.players[me],charge=Math.floor(self.bar)
  rush.classList.toggle('charged',charge===100)
  rush.style.setProperty('--charge',charge+'%')
  const label=charge<100?charge+'%':'U ✓'
  if(rush.lastChild.textContent!==label)rush.lastChild.textContent=label
  jump.classList.toggle('air',self.jumps===1)
  const jumps=['W ×2','W ×1','—'][self.jumps]
  if(jump.lastChild.textContent!==jumps)jump.lastChild.textContent=jumps
 }
 return function(s,now,me,blood){
  const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,2)
  const z=Math.min(w/960,h/595),f=Math.min(h*(w<=600?.59:.76),h-(w<=600?.2*h:74))/z
  const key=[w,h,r,s.stage].join()
  if(key!==cache){
   cache=key;canvas.width=w*r;canvas.height=h*r
   g.setTransform(z*r,0,0,z*r,(w-960*z)*r/2,0)
   skyline(s.stage,w/z,h/z,f)
  }
  // Fit both fighters and the live ball on portrait screens.
  const xs=s.players.map(p=>p.x)
  if(s.orb)xs.push(s.orb.x)
  const lo=Math.min(...xs),hi=Math.max(...xs)
  const fit=w<h&&s.phase==='fight'&&!reduced.matches?Math.min(1.95,960/(hi-lo+220),h/(z*890)):1
  zoom=Math.max(1,Math.min(fit,zoom+.025))
  const half=480/zoom
  center=Math.max(half,hi+72-half,Math.min(960-half,lo-72+half,center*.88+(lo+hi)*.06))
  center=Math.max(half,Math.min(960-half,center))
  const dx=(w/2-center*z*zoom)*r,base=f*z*r
  g.setTransform(zoom,0,0,zoom,dx-(w-960*z)*r*zoom/2,base*(1-zoom))
  g.drawImage(back,0,0)
  g.setTransform(z*r*zoom,0,0,z*r*zoom,dx,base)
  if(s.counter||s.outro&&s.players.some(p=>!p.hp)){
   g.save()
   g.globalAlpha=.35
   rect(ink,-w/z,-f,w/z*3,h/z)
   g.restore()
  }
  if(s.freeze&&s.event?.big&&!reduced.matches&&!s.outro)g.translate(Math.sin(now*.23)*s.freeze,0)
  if(s.rule===3)for(const x of [s.edge,960-s.edge]){
   rect('#ffb83866',x-11,-226,22,226)
   rect('#ffef6d',x-2,-226,4,236)
   for(let j=0;j<4;j++)line(cream,4,x-10,-50*j-34,x,-50*j-42,x+10,-50*j-34)
  }
  for(const x of [s.edge-24,984-s.edge]){
   rect(ink,x-6,-119,12,119)
   for(let j=0;j<5;j++)rect(s.stage===3?'#ff4924':cream,x-6,-115+j*22,12,8)
  }
  for(let i=0;i<34;i++)ball('#ffd797',(i*87+now*.026)%960,-(i*41+now*.039)%330,1+i%3)
  traces(s,blood)
  const last=s.marks.at(-1)
  const style=last&&last[0]===s.time&&last[4]===3?last[5]:''
  s.players.forEach((p,i)=>figure(p,i,now,reduced.matches?0:s.outro,blood,style,s.counter))
  extras(s,now)
  if(s.counter&&!s.counter.action)counterPrompt(s,me)
  if(s.event&&!s.outro&&!s.counter){
   const {x,y,label,life}=s.event
   g.save();g.translate(x,-y-80)
   for(let i=0;i<10;i++){
    g.rotate(.628);line(cream,life/6,45-life,0,50-life+i%4*11,0)
   }
   g.restore();text(label,Math.max(95,Math.min(865,x)),-y-218+life*2,30,cream)
  }
  if(s.phase==='fight'){
   hud(s,me)
   if(s.outro&&s.outro<51){
    const tag=s.players.every(p=>!p.hp)?'PODWÓJNE KO':s.players.some(p=>p.out)?'ZA BURTĄ!':s.players.some(p=>!p.hp)?'K.O.!':'CZAS!'
    const size=reduced.matches?87:87+Math.max(0,s.outro-41)*4
    const scale=tag.length>7?size*.51:size
    text(tag,center+3,-220,scale,ink);text(tag,center,-227,scale,cream)
    const title={throw:'RZUT',counter:'KONTRA',slam:'MŁOT',rush:'RUSH',lift:'WYBICIE',bomb:'DETONACJA',orb:'RYKOSZET'}[style]
    if(title){
     rect('#ac1033',center-109,-214,218,37)
     text(title,center,-187,26,'#fff2d6')
    }
   }
   if(s.wait){
    text('RUNDA '+s.round+'  /  '+Ring.stages[s.stage][0].toUpperCase(),center,-232,26,cream)
    text(Math.ceil(s.wait/40),center,-130,98,ink)
   }
  }
 }
})()
