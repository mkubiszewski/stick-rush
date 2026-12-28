// Every place of the campaign can be painted by day and by night, upright and sideways, and painting never touches the state.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright'),root=path.join(__dirname,'..')
const types={html:'text/html',css:'text/css',js:'text/javascript'},errors=[]
const server=http.createServer((q,r)=>{const f=q.url.split('?')[0];fs.readFile(path.join(root,f),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[f.split('.').pop()]||'application/octet-stream'});r.end(b)})})
async function paint(browser,url,width,height){
 const c=await browser.newContext({locale:'pl-PL',viewport:{width,height},hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.stack));await p.goto(url)
 const seen=await p.evaluate(()=>{
  const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;const g=cv.getContext('2d',{willReadFrequently:true}),out=[]
  Object.values(SagaData.places).forEach(ch=>{for(const night of [false,true]){
   const map=Arenas.maps.findIndex(m=>m.name===ch.name),cam={x:Math.min(900,ch.w/2),y:470,z:1},solids=JSON.stringify(Arenas.maps[map])
   g.setTransform(1,0,0,1,0,0);World.backdrop(g,innerWidth,innerHeight,cam,ch.sky,night,40,1,false,innerHeight>innerWidth)
   g.translate(innerWidth/2-cam.x,innerHeight/2-cam.y);World.behind(g,cam.x-900,cam.x+900,()=>600,()=>false);let drawn=0
   for(const [x,y,w,h,t] of Arenas.maps[map].solids)if(World.solid(g,{x,y,w,h,t},0,false))drawn++
   g.setTransform(1,0,0,1,0,0);World.front(g,cam,false)
   const d=g.getImageData(0,0,cv.width,cv.height).data,tones=new Set();for(let i=0;i<d.length;i+=4*97)tones.add(d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4)
   out.push({id:ch.id,night,tones:tones.size,drawn,same:solids===JSON.stringify(Arenas.maps[map]),left:g.globalAlpha===1&&g.globalCompositeOperation==='source-over'})
  }});return out})
 assert.equal(seen.length,26)
 for(const q of seen){assert.ok(q.tones>40,`${q.id} looks flat: ${q.tones}`);assert.ok(q.drawn>1,q.id+' has no ground');assert.ok(q.same,q.id+' changed');assert.ok(q.left,q.id+' leaves the brush dirty')}
 await c.close()
}
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),url=`http://127.0.0.1:${server.address().port}/index.html`
 try{await Promise.all([paint(browser,url,844,390),paint(browser,url,390,664)]);assert.deepEqual(errors,[]);console.log('PASS world: 13 places by day and night, upright and sideways')}
 catch(e){console.error(e);process.exitCode=1}finally{await browser.close();server.close()}
})
// Every ring over a gap can be caught from the ground on its left side and thrown off again.
const swings=[]
for(const [k,p] of Object.entries(require('../saga-data.js').places))for(const [hx,hy] of p.hooks||[]){
 const B=require('../brawl.js'),S=require('../saga.js'),{RIGHT,UP,THROW}=B.bits,s=B.create({mode:'saga',roster:[{name:'a'}],world:{...S.fresh(),at:k,x:100,f:{prolog:1,...Object.fromEntries((p.zones||[]).map((_,i)=>[k+'.'+i,1]))}}})
 s.phase='fight';s.saga.zone=99;const q=s.players[0];s.players=[q];q.x=hx-190;q.y=hy+150;let far=0,hung=0
 for(let t=0;t<90;t++){const a=q.act,on=a?.k==='swing';if(on)hung=1;B.step(s,{0:{b:hung&&(!on||a.ang>.6)?RIGHT:RIGHT|UP|THROW}});far=Math.max(far,q.x)}
 if(!hung||far<hx+150)swings.push(`${k} ${hx}: ${hung} ${Math.round(far-hx)}`)
}
require('node:assert/strict').deepEqual(swings,[]);console.log('Zaczepy OK')
