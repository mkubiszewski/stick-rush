const drawRing=(()=>{
 const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
 const meters=document.querySelectorAll('#meters>div'),clock=document.querySelector('strong')
 const rush=document.querySelector('[data-bit="64"]')
 const colors=['#ff5334','#4fe5f5']
 const skies=[['#63395a','#ff965c'],['#472548','#ea4752'],['#272047','#ad97ef'],['#571c35','#ff722b']]
 const ink='#170f21',cream='#fff0b5'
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
 function figure(p,id,time){
  const c=colors[id],body=p.flash>4?cream:ink
  const bob=Math.sin(time/140+id)*3,run=p.y?11:Math.sin(time/95)*(p.running?15:Math.min(13,Math.abs(p.dx)))
  const wind=Ring.attack(p)[0],q=p.age-wind
  const stretch=p.move?Math.max(0,Math.min(1,(q+5)/5,(14-q)/9)):0
  const pull=p.move&&q<0?Math.sin(Math.PI*p.age/wind):0
  const lean=p.stun?-24:p.guard?-6:6+stretch*20-pull*20
  const y=-94+bob+(p.guard?10:pull*13)
  const kick=p.move===16||p.style===1&&p.move===8
  g.save();g.translate(p.x,0);g.scale(p.f,1)
  g.globalAlpha=.4;line('#ffad75',5,-38,3,38,3);g.globalAlpha=1
  g.translate(0,-p.y)
  for(let j=0;j<2;j++)line(c,7-j*3,lean,y,-30+lean,y+2,-65+lean,y-10+Math.sin(time/100+j)*7,-95+lean,y+Math.sin(time/150+j)*12)
  line(body,13,0,-53,-22-run,-30,-34+run,-5,-25+run,-5)
  const leg=kick?stretch:0
  line(body,14,0,-53,24+leg*20,-32-leg*46,32+leg*72-run,-6-leg*74,42+leg*70-run,-6-leg*74)
  line(body,20,0,-53,lean,y)
  ball(body,lean+3,y-21,17)
  line(c,6,lean-9,y-23,lean+18,y-23)
  line(body,11,lean,y,lean-13,y+24,lean+9,y+6)
  const hand=p.guard?34:37+(kick?0:stretch*(Ring.attack(p)[3]-42))-pull*30
  const high=p.guard?y-24:y+4
  line(body,12,lean,y,(lean+hand)/2+6,y+21-21*stretch,hand,high)
  ball(c,hand,high,8);line(c,7,-5,-59,9,-59)
  if(p.guard)line(p.guard<=10?cream:c,5,39,y-36,49,y-7,41,y+24)
  if(p.move&&q<0&&p.move!==8)ball(cream,hand,high,5+pull*7)
  if(stretch>.5)line(cream,3,hand-21,high-8,hand+10,high-8)
  g.restore()
 }
 function hud(s,me){
  clock.textContent=Math.ceil(s.time/60)
  s.players.forEach((p,i)=>{
   const m=meters[i],name=(me===i?'TY · ':'')+Ring.styles[p.style][0]+' '+('●'.repeat(s.wins[i])+'○'.repeat(3-s.wins[i]))
   if(m.firstChild.textContent!==name)m.firstChild.textContent=name
   const bars=m.querySelectorAll('span')
   bars[0].style.width=p.hp+'%';bars[1].style.width=p.bar+'%'
  })
  rush.classList.toggle('charged',s.players[me].bar>=100)
 }
 return function(s,now,me){
  const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,2)
  const z=Math.min(w/960,h/515),f=Math.min(h*(w<=600?.59:.73),h-(w<=600?.2*h:68))/z
  const key=[w,h,r,s.stage].join()
  if(key!==cache){
   cache=key;canvas.width=w*r;canvas.height=h*r
   g.setTransform(z*r,0,0,z*r,(w-960*z)*r/2,0)
   skyline(s.stage,w/z,h/z,f)
  }
  g.setTransform(1,0,0,1,0,0);g.drawImage(back,0,0)
  g.setTransform(z*r,0,0,z*r,(w-960*z)*r/2,f*z*r)
  for(const x of [s.edge-24,984-s.edge]){
   rect(ink,x-6,-119,12,119)
   for(let j=0;j<5;j++)rect(s.stage===3?'#ff4924':cream,x-6,-115+j*22,12,8)
  }
  for(let i=0;i<34;i++)ball('#ffd797',(i*87+now*.026)%960,-(i*41+now*.039)%330,1+i%3)
  s.players.forEach((p,i)=>figure(p,i,now))
  if(s.event){
   const {x,y,label,life}=s.event
   g.save();g.translate(x,-y-80)
   for(let i=0;i<10;i++){
    g.rotate(.628);line(cream,life/6,45-life,0,50-life+i%4*11,0)
   }
   g.restore();text(label,Math.max(95,Math.min(865,x)),-y-218+life*2,30,cream)
  }
  if(s.phase==='fight'){
   hud(s,me)
   if(s.wait){
    text('RUNDA '+s.round+'  /  '+Ring.stages[s.stage][0].toUpperCase(),480,-232,28,cream)
    text(Math.ceil(s.wait/50),480,-130,98,ink)
   }
  }
 }
})()
