const sharp=require('sharp'),fs=require('fs')
async function part(file,rect,rot,w,h){
let [x,y,a,b]=rect
let buf=await sharp(file).extract({left:x,top:y,width:a-x,height:b-y}).ensureAlpha().raw().toBuffer()
let l=a-x,t=b-y,r=0,d=0
for(let j=0;j<b-y;j++)for(let i=0;i<a-x;i++){
 let k=4*(j*(a-x)+i)+3
 if(buf[k]<55)buf[k]=0
 if(buf[k]>140){l=Math.min(i,l);t=Math.min(j,t);r=Math.max(i,r);d=Math.max(j,d)}
}
let crop=await sharp(buf,{raw:{width:a-x,height:b-y,channels:4}}).extract({left:l,top:t,width:r-l+1,height:d-t+1}).png().toBuffer()
if(rot)crop=await sharp(crop).rotate(rot,{background:'#00000000'}).trim({threshold:8}).png().toBuffer()
return sharp(crop).resize(w-4,h-4,{fit:'fill'}).extend({left:2,top:2,right:2,bottom:2,background:'#00000000'}).png().toBuffer()
}
async function ribbon(w,h,bull,bright){
 const data=Buffer.alloc(w*h*4)
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
  const t=y/h,u=x/w,a=u+.035*Math.sin(t*21),tear=.88+.07*Math.sin(20*u)+.05*Math.cos(39*u)
  if(a<.055||a>.945||t>tear&&t>.997-0.15*Math.sin(13*u)**2)continue
  const k=.74+.22*Math.sin(13*a+Math.sin(17*t))+.09*Math.sin(u*19+t*7)+.035*Math.cos(x*13+y*11)
  const c=a<.09||a>.91?[48,23,21]:bull?(a<.14||a>.86?[217,157,72]:[51,81,82]):bright?[254,47,19]:[147,34,21]
  data.set([...c.map(q=>Math.min(255,Math.round(k*q))),255],4*(y*w+x))
 }
 return sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer()
}
async function pack(id){
let bull=id==='bull',sheet=JSON.parse(fs.readFileSync(id+'.json')),items=[]
let defs={arm:[52,628,245,938],leg:[355,628,585,938],foot:[629,660,935,920],fist:[957,628,1240,928],open:[25,945,285,1253],chest:bull?[30,302,291,572]:[359,325,584,598],chestQ:[330,310,604,bull?573:603],hips:[630,320,938,bull?465:439],hipsQ:[630,320,938,bull?465:439],head_fierce:[316,4,625,300],head_hurt:[628,4,942,300]}
if(bull)Object.assign(defs,{shoulder:[952,320,1254,606],collar:[944,960,1254,1254],flapF:[632,943,940,1250],flapB:[317,943,613,1250]})
else Object.assign(defs,{collar:[944,340,1250,605],sash:[334,944,595,1253],tail:[630,946,940,1245],scarf:[944,945,1254,1254],flapF:[684,402,883,625],flapB:[634,404,757,618]})
let faces={}
for(let [n,k] of ['calm','blink','smile','talk','sad'].entries()){let x=bull?[0,263,505,733,981,1254]:[0,274,513,752,990,1254];faces['head_'+k]=[x[n],bull?580:0,x[n+1],bull?871:285]}
for(let [n,k] of ['head_awe','headQ_calm','headQ_fierce','headQ_hurt'].entries()){let x=[0,286,592,899,1254];faces[k]=[x[n],bull?878:286,x[n+1],bull?1254:575]}
for(let [name,f] of Object.entries(sheet.frames)){
let [left,top,w,h]=f.r,rect=faces[name]||defs[name]
let input=rect?await part('./'+(faces[name]?'faces':id)+'.webp',rect,({scarf:295,tail:270})[name]||0,w,h):await ribbon(w,h,bull,false)
if(!bull&&name==='scarf')input=await sharp(input).modulate({saturation:1.55,brightness:1.2}).png().toBuffer()
items.push({input,left,top})
}
let [width,height]=sheet.size
await sharp({create:{width,height,channels:4,background:'#00000000'}}).composite(items).webp({quality:96,alphaQuality:100}).toFile('fighter-'+id+'.webp')
}
Promise.all(['scarf','bull'].map(pack))
