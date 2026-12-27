// Real taps on every touch button: upright and sideways phones, all three sizes. Emulation, not a device.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium,devices}=require('playwright'),root=path.join(__dirname,'..'),shots=process.env.SHOTS
const types={html:'text/html',js:'text/javascript'}
const server=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split('?')[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[q.url.split('?')[0].split('.').pop()]||'application/octet-stream'});r.end(b)}))
async function phone(browser,name,url){
 const c=await browser.newContext({...devices[name],serviceWorkers:'block'}),p=await c.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url);await p.tap('#local');await p.tap('#start');await p.waitForFunction(()=>s?.phase==='intro');await p.evaluate(()=>{s.wait=1;s.drop=1e9});await p.waitForFunction(()=>s.phase==='fight')
 // The rival stands still, so nothing but the finger decides.
 await p.evaluate(()=>{Bot.think=()=>({b:0,a:null})})
 for(let size=0;size<3;size++){
  // Freeze the clock of the fight: only the wiring from finger to bits is measured here.
  const list=await p.evaluate(()=>{window.seen=0;const hold=Pads.read;if(!window.spied){window.spied=1;Pads.read=(...a)=>{const v=hold(...a);window.seen|=v.b;return v}}
   return [...document.querySelectorAll('#acts button')].map(q=>{const r=q.getBoundingClientRect();return [q.dataset.b,r.left,r.top,r.width]})})
  for(const [k,x,y,d] of list){
   assert.ok(x>=0&&y>=0&&x+d<=devices[name].viewport.width&&y+d<=devices[name].viewport.height,name+' '+size+' '+k+' off screen')
   assert.ok(d>=62,name+' '+k+' too small '+d)
   for(const [u,v] of [[.5,.5],[.15,.4],[.85,.6]]){
    await p.evaluate(()=>{window.seen=0;s.players[0].rage=0;s.players[0].hp=s.players[1].hp=300;s.players[1].x=s.players[0].x+400})
    await p.touchscreen.tap(x+d*u,y+d*v);await p.waitForTimeout(45)
    assert.ok(await p.evaluate(k=>window.seen&Brawl.bits[k],k),`${name}, size ${size}: ${k} at ${u}`)
   }
  }
  for(const a of list)for(const b of list)if(a[0]<b[0])assert.ok(Math.hypot(a[1]+a[3]/2-b[1]-b[3]/2,a[2]+a[3]/2-b[2]-b[3]/2)>=(a[3]+b[3])/2-1,name+' overlap '+a[0]+' '+b[0])
  if(shots&&!size)await p.screenshot({path:`${shots}/touch-${name.replace(/ /g,'-')}.png`})
  await p.evaluate(()=>document.querySelector('#size').onclick())
 }
 // A full bar and a tap start the fury.
 await p.evaluate(()=>{for(const q of s.players)Object.assign(q,{stun:0,down:0,act:null,inv:0});s.players[0].rage=100;s.players[1].x=s.players[0].x+150})
 const box=await p.locator('#furyBtn').boundingBox();await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 await p.waitForFunction(()=>s.scene,null,{timeout:4000});assert.deepEqual(errors,[]);await c.close()
}
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/brawl.html',browser=await chromium.launch()
 try{await Promise.all(['iPhone SE landscape','iPhone 13 landscape','iPhone 13','Pixel 7'].map(n=>phone(browser,n,url)));console.log('Dotyk OK · 4 ekrany, 3 rozmiary, 6 przycisków')}
 catch(e){console.error(e);process.exitCode=1}
 await browser.close();server.close()
})
