'use strict'
// The picture of the dream, shared by the chapters that dream it (dream.js). over(spec) puts it in front of a chapter's own drawing.
const DreamView=(()=>{
const {sin,min,max,abs,floor}=Math
const on=s=>Arenas.maps[s.map].id.endsWith('.dream')
const since=(s,at)=>at===undefined?1e9:s.saga.time-at
// A round moon, stars, a floor of clouds.
function sky(v,s){
 const w=v.r-v.l,home=s.saga.homes
 if(!v.calm||home)for(let i=0;i<(home?110:46);i++){const x=v.l+((v.hash(i)*2000-v.cam.x*.12)%2000+2000)%2000*w/2000;v.disc('#fff3cf',x,v.top+v.hash(i+50)*(v.low-v.top)*.6,(home?1.1:.8)+1.4*v.hash(i+9)*(.6+.4*sin(v.t/20+i)))}
 const mx=v.l+w*.68,my=v.top+(v.low-v.top)*.27,k=min(1,since(s,s.saga.flare?.[0]===0?s.saga.flare[1]:undefined)/90)
 // The long throw goes right across the moon.
 const R=58+(k<1?sin(k*3.14)*44:0);v.soft('#ffe9b8',mx,my,R*4.5,R*4.5,.35);v.disc('#fff3d4',mx,my,R);v.disc('#f4dfae',mx-R*.28,my-R*.2,R*.2);v.disc('#f4dfae',mx+R*.3,my+R*.24,R*.14)
}
function lamps(v,s){
 for(const [x,y] of Arenas.maps[s.map].hooks){
  if(x<v.l-260||x>v.r+260)continue
  const lit=s.saga.lit?.includes(x),f=s.saga.flare,n=since(s,f&&(f[0]===x||f[0]===0)?f[1]:undefined)
  if(s.saga.homes)home(v,x,lit)
  if(lit)v.soft('#ffc96a',x,y+38,170,170,.6)
  if(lit&&n<50)v.soft('#fff2c4',x,y+38,120+n*9,120+n*9,.8*(1-n/50))
  v.rect('#7a2a22',x-13,y+20,26,5);v.rect(lit?'#fff0b4':'#5f5a72',x-11,y+25,22,26);v.rect('#7a2a22',x-13,y+51,26,5)
 }
}
// Under every lamp there has always been a doorstep.
function home(v,x,lit){
 v.rect('#3a3f55',x-46,600,92,240);for(let i=0;i<5;i++)v.rect(i%2?'#4b5068':'#444961',x-44+(i%2)*6,604+i*26,80,22)
 v.rect('#2c2f42',x-34,548,62,54);v.poly('#23263a',x-44,550,x-3,516,x+38,550);v.rect(lit?'#ffdf94':'#1d2033',x-20,564,20,20)
 if(!lit)return
 v.soft('#ffcf7a',x-10,574,90,70,.55);const w=sin(v.t/11+x)*4
 v.line('#1b1a26',5,x+30,598,x+30,578);v.disc('#1b1a26',x+30,570,6);v.line('#1b1a26',3,x+30,584,x+40,570+w)
}
function behind(v,s){
 sky(v,s);lamps(v,s)
 const b=since(s,s.saga.below);if(b<1e8){const k=min(1,b/50);v.soft('#ffc46a',Dream.MAN+20,780,340*k,220*k,.9*k);v.rect('#4b5068',Dream.MAN-90,800,420,90);v.rect('#2c2f42',Dream.MAN+70,730,80,72);v.poly('#23263a',Dream.MAN+58,732,Dream.MAN+110,692,Dream.MAN+162,732);v.rect('#ffe3a0',Dream.MAN+94,752,26,28)}
 for(let j=0;j<2;j++)for(let i=floor(v.l/150)-1;i<v.r/150+1;i++){const k=v.hash(i*3+j);v.soft(j?'#cfd6ec':'#8d98c0',i*150+k*80+sin(v.t/70+i)*14,640+j*50-k*36,160,70,.9*part(s,i*150))}
}
// The clouds open where there is something to be seen.
const part=(s,x)=>{const b=since(s,s.saga.below);return b>1e8||abs(x-Dream.MAN-40)>330?1:max(.12,1-b/60)}
function front(v,s){
 for(const [x,at] of s.saga.puff||[]){const k=since(s,at)/40;if(k<1)for(let i=-2;i<3;i++)v.soft('#ffffff',x+i*46*(1+k),650-k*50+abs(i)*12,60+k*50,34+k*20,.8*(1-k))}
 for(let i=floor(v.l/190)-1;i<v.r/190+1;i++){const k=v.hash(i*7);v.soft('#e9edf8',i*190+k*90-sin(v.t/60+i)*18,735-k*34,200,80,.92*part(s,i*190))}
}
const props={
 sendrabina(v,q){for(const d of [-13,13])v.line('#8a6a4a',6,q.x+d,q.y-34,q.x+d,q.y+200);for(let y=q.y-22;y<q.y+200;y+=24)v.line('#b08a5c',4,q.x-13,y,q.x+13,y)},
 swiatlo(v,q){v.soft('#ffc46a',q.x,q.y+10,90,90,.8);v.rect('#7a2a22',q.x-8,q.y,16,4);v.rect('#ffe6a8',q.x-7,q.y+4,14,15);v.rect('#7a2a22',q.x-8,q.y+19,16,4)}
}
const val=(f,...a)=>typeof f==='function'?f(...a):f
function over(c){
 return {...c,props:{...c.props,...props},
  sky:(s,b)=>on(s)?{k:'tail',night:true}:val(c.sky,s,b),
  bare:s=>on(s)||val(c.bare,s),still:(s,b)=>on(s)||val(c.still,s,b),
  far(v,s,b){if(!on(s))c.far?.(v,s,b)},behind(v,s,b){on(s)?behind(v,s):c.behind?.(v,s,b)},front(v,s,b){on(s)?front(v,s):c.front?.(v,s,b)},screen(v,s,b){if(!on(s))c.screen?.(v,s,b)},
  ...c.solid&&{solid:(v,q,s)=>on(s)?false:c.solid(v,q,s)}}
}
return {over}
})()
