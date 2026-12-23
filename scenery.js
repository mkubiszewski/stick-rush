// Low scenery sits alongside the lane. Only committed movement crosses into it.
var parkour=(()=>{
 const layouts=['wm','mg','ww','wm','mm','gw','mw','gg','ww','wm','gg','mg','gm','mw','gg']
 const names={w:'SKRZYNIA',m:'ODBOJNIK',g:'SZKŁO'}
 let props=[]
 function reset(){
  p.springUntil=0
  props=road===44||lab||duel?[]:[...layouts[wave-1]].map((kind,i)=>({
   kind,at:i ? .74 : .26,get x(){return W*this.at},broken:false,dir:1
  }))
 }
 function active(){return !lab&&!duel&&road!==44}
 function ahead(x,dir,range,back=0){
  if(!active())return
  let nearest
  for(const item of props){
   let gap=(item.x-x)*dir
   if(!item.broken&&gap>=-back&&gap<=range&&(!nearest||gap<(nearest.x-x)*dir))nearest=item
  }
  return nearest
 }
 function smash(o,a,dir,ram=false){
  o.broken=true;o.dir=dir
  const metal=o.kind==='m',glass=o.kind==='g',x=o.x
  const colors=metal?['#637282','#fbd25a']:glass?['#86d8e6','#e8ffff']:['#7c3e28','#ffb96a']
  for(let i=0;i<22;i++)chips.push({x:x+random()*54-27,y:F-random()*64,
   dx:dir*(random()*490-140),v:80+random()*395,s:4+random()*(glass?9:16),start:clock,col:colors[i%2]})
  impact(x,F-45,metal?3:2,dir,0,o.kind)
  soundstage.material(o.kind)
  groundPuff(x,10)
  if(ram){
   a.wind=a.flight=0;a.stun=1.38;a.cd=1.8;a.dx=-dir*345;a.v=175
   announce('OGŁUSZENIE',.5)
   return
  }
  const face=metal?-dir:dir,vx=metal?685:max(480,abs(a.dx)*.84)
  if(a.hp>0){
   knock(a,metal?17:glass?10:13,face,vx,metal?455:208)
   combatTrace?.contact(combatTrace.nextAttack(),a,'body',[x,F-45],Math.hypot(a.dx,a.v),o.kind)
  }
  else {a.dx=face*vx;a.v=metal?455:208}
  a.flight=metal?0:max(.27,a.flight);a.tumble=.33
  if(metal&&a.hp>0){lock=a;follow=.72}
  if(glass)for(const b of E){
   if(b===a||b.hp<=0||b.offer>0||b===grab||b.y>94||b.type===3||abs(b.x-x)>155)continue
   b.wind=0;b.stun=max(b.stun,.72);burst(b.x,F-74,'#b3faff',6)
  }
  announce(metal?'RYKOSZET':glass?'DESZCZ SZKŁA':'ROZBICIE',.48)
 }
 function flight(a,dir){
  if(a.y>105||abs(a.dx)<300)return
  const o=ahead(a.x,dir,36,14)
  if(o)smash(o,a,dir)
 }
 function charge(a,oldX){
  const o=ahead(oldX,a.f,abs(a.x-oldX)+40)
  if(!o)return false
  smash(o,a,a.f,true)
  return true
 }
 function route(dir){
  if(!active()||!dir||p.y>14||p.v>0)return false
  const side=dir<0?0:1
  const wall=walls[side]&&(side?W-p.x:p.x)<78
  const o=wall?null:ahead(p.x,dir,128)
  if(!wall&&!o)return false
  return {wall,o}
 }
 function vault(dir){
  const path=route(dir)
  if(!path)return false
  const {wall,o}=path
  const f=wall?-dir:dir
  const to=wall?p.x+f*214:o.x+f*87
  beginDash(to,0)
  Object.assign(p.travelDash,{arc:wall?122:91,duration:wall ? .216 : .185})
  p.f=f;p.v=0;p.inv=.255;p.cd=.055;p.dash=.43;p.springUntil=clock+.46
  strike(p,'dash',p.travelDash.duration)
  burst(wall?p.x:o.x,F-63,gold,9);boom(420,.13)
  return true
 }
 function draw(parryReady){
  if(!active())return
  const dir=grab?throwDirection(grab):0
  const aim=grab&&dir&&ahead(p.x,dir,472)
  const path=!grab&&!storm&&p.dash<=0&&!p.travelDash&&p.stun<=0&&route(+!!keys.d-!!keys.a)
  if(path&&!parryReady){
   const x=path.wall?(p.x<W/2?86:W-86):path.o.x
   const y=F-172
   line(g,ink,23,x-61,y,x+61,y)
   label((touch?'»':'L')+(path.wall?'  ODBICIE':'  PRZESKOK'),x,y+5,15,gold)
  }
  for(const o of props){
   const metal=o.kind==='m',glass=o.kind==='g',lit=aim===o
   const c=glass?'#9df4fa':metal?'#ffd965':'#ffb566'
   g.save();g.translate(o.x,F)
   const box=(x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,y,w,h)}
   oval(0,2,57,6,'#160d2080')
   if(o.broken){
    g.scale(o.dir,1)
    for(let i=0;i<9;i++){
     let x=i*12-36,h=4+(i*19%13)
     poly(g,i%3?'#462d36':c,[x,1,x+6,-h,x+15,0])
    }
    line(g,ink,6,-34,-2,-19,-19,16,-7)
   }else{
    box(-39,-64,78,64,'#211926')
    if(glass){
     box(-34,-60,68,54,'#478697')
     poly(g,'#78bac7',[-33,-60,21,-60,-31,-6])
     line(g,c,3,-25,-30,0,-55);line(g,c,2,-15,-31,10,-56)
     line(g,'#d7faff',2,27,-58,10,-34,17,-28,3,-9)
    }else if(metal){
     box(-31,-55,62,47,'#4d5264')
     for(let i=-1;i<=1;i++)poly(g,c,[i*17-11,-46,i*17,-46,i*17+10,-25,i*17-1,-25])
     box(-44,-11,88,10,'#282434')
     for(let i of [-26,26])dot(g,i,-15,3,'#b8ced5')
    }else{
     for(let j=0;j<4;j++)box(-34,-59+j*14,68,12,j%2?'#965433':'#ae623d')
     for(let i of [-1,1])line(g,'#492537',8,i*29,-54,-i*29,-9)
     line(g,'#e09154',5,-29,-54,29,-9)
    }
    box(-39,-65,78,4,c)
    for(let i of [-1,1])line(g,c,3,i*37,-49,i*37,-62,i*24,-62)
    if(lit){
     let y=-178+4*sin(clock*11)
     line(g,gold,5,-12,y,0,y+11,12,y)
     line(g,ink,25,-49,y-22,49,y-22);label(names[o.kind],0,y-16,16,gold)
    }
   }
   g.restore()
  }
 }
 return {reset,flight,charge,vault,draw,ahead}
})()
