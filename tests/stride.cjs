// Fixed-step checks for the same ground controls used in campaign and duels.
const assert=require('node:assert/strict')
const B=require('../brawl.js'),A=require('../brawl-maps.js'),G=require('../brawl-gear.js')
const {RIGHT,LEFT,JUMP}=B.bits
function lane(fighter,dir){
 const s=B.create({roster:[{fighter},{}],mode:'ko',seed:5})
 s.map=A.maps.findIndex(m=>m.name==='Dojo')
 s.twist=s.gift='';s.phase='fight';s.drop=1e9
 s.blocks=A.maps[s.map].solids.map(()=>1)
 const [p,o]=s.players
 Object.assign(p,{x:640,y:600,gun:null})
 Object.assign(o,{x:640+dir*550,y:600,gun:null})
 const step=b=>{B.step(s,{0:{b}});return dir*p.vx}
 for(let i=0;i<15;i++)step(0)
 const go=dir>0?RIGHT:LEFT,back=dir>0?LEFT:RIGHT
 for(let i=0;i<14;i++)step(go)
 return {p,step,go,back}
}
for(const dir of [1,-1])for(let f=0;f<G.fighters.length;f++){
 const {p,step,go,back}=lane(f,dir)
 const speeds=Array.from({length:18},()=>step(go))
 let frames=0
 do{frames++}while(step(back)>=0&&frames<20)
 console.log(f,dir,Math.min(...speeds),Math.max(...speeds),frames)
 assert.ok(speeds.every(v=>Math.abs(v-4.982*p.st.speed)<1e-8))
 assert.ok(frames<=Math.ceil(4.982*p.st.speed/1.5))
}
const ice=lane(0,1)
ice.p.st.slip=1
assert.ok(Math.abs(ice.step(LEFT)-4.822)<1e-8)
const air=lane(0,1)
air.step(RIGHT|JUMP)
const v=air.p.vx
assert.ok(Math.abs(air.step(LEFT|JUMP)-v+.45)<1e-8)
