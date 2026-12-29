// Real taps on every touch button: upright and sideways phones, all three sizes. Emulation, not a device.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium,devices}=require('playwright'),root=path.join(__dirname,'..'),shots=process.env.SHOTS
const types={html:'text/html',css:'text/css',js:'text/javascript'}
const server=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split('?')[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[q.url.split('?')[0].split('.').pop()]||'application/octet-stream'});r.end(b)}))
async function phone(browser,name,url){
 const c=await browser.newContext({locale:'pl-PL',...devices[name],serviceWorkers:'block'}),p=await c.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url)
 // Always the same flat arena, a random ledge would decide whether the fury connects.
 await p.evaluate(()=>{const real=Brawl.create;Brawl.create=o=>real({...o,arena:0})});await p.tap('#versus');await p.tap('#friend');await p.tap('#local');await p.tap('#start');await p.waitForFunction(()=>s?.phase==='intro');await p.evaluate(()=>{s.wait=1;s.drop=1e9});await p.waitForFunction(()=>s.phase==='fight')
 // The rival stands still, so nothing but the finger decides.
 await p.evaluate(()=>{Bot.think=()=>({b:0,a:null})
  // Back to the middle of the floor, so a stray jump or throw never ends in the pit.
  window.stand=gap=>s.players.forEach((q,i)=>Object.assign(q,{x:560+i*gap,y:580,vx:0,vy:0,f:i?-1:1,inv:0,hp:300,dead:false}))})
 // The fury button only exists while the bar is full, so here it always is.
 await p.evaluate(()=>{window.hot=1;const step=Brawl.step;Brawl.step=(...a)=>{step(...a);if(window.hot){s.players[0].rage=100;s.scene=null;if(s.players[0].act?.k==='fury')s.players[0].act=null}}})
 for(let size=0;size<3;size++){
  // Freeze the clock of the fight: only the wiring from finger to bits is measured here.
  await p.waitForTimeout(520)
  const list=await p.evaluate(()=>{window.seen=0;s.players[0].rage=100;document.querySelector('#furyBtn').classList.remove('low');const hold=Pads.read;if(!window.spied){window.spied=1;Pads.read=(...a)=>{const v=hold(...a);window.seen|=v.b;return v}}
   return [...document.querySelectorAll('#acts button')].map(q=>{const r=q.getBoundingClientRect();return [q.dataset.b,r.left,r.top,r.width]})})
  for(const [k,x,y,d] of list){
   assert.ok(x>=0&&y>=0&&x+d<=devices[name].viewport.width&&y+d<=devices[name].viewport.height,name+' '+size+' '+k+' off screen')
   assert.ok(d>=44,name+' '+k+' too small '+d)
   for(const [u,v] of [[.5,.5],[.15,.4],[.85,.6]]){
    await p.evaluate(()=>{window.seen=0;s.players[0].rage=100;document.querySelector('#furyBtn').classList.remove('low');stand(200)})
    await p.touchscreen.tap(x+d*u,y+d*v);
    // A busy computer may draw late, the finger still has to arrive.
    assert.ok(await p.waitForFunction(k=>window.seen&Brawl.bits[k],k,{timeout:1500}).then(()=>1,()=>0),`${name}, size ${size}: ${k} at ${u}`);await p.waitForTimeout(30)
   }
  }
  for(const a of list)for(const b of list)if(a[0]<b[0])assert.ok(Math.hypot(a[1]+a[3]/2-b[1]-b[3]/2,a[2]+a[3]/2-b[2]-b[3]/2)>=(a[3]+b[3])/2-1,name+' overlap '+a[0]+' '+b[0])
  if(shots&&!size)await p.screenshot({path:`${shots}/touch-${name.replace(/ /g,'-')}.png`})
  await p.evaluate(()=>document.querySelector('#size').onclick())
 }
 // The stick shows up under the left thumb.
 const hand=await c.newCDPSession(p),at=devices[name].viewport.height-120
 await hand.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:100,y:at}]});await hand.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:130,y:at}]})
 const knob=await p.locator('#knob').boundingBox();assert.ok(knob&&Math.abs(knob.x+knob.width/2-100)<3&&knob.width>90,name+' stick');if(shots)await p.screenshot({path:`${shots}/stick-${name.replace(/ /g,'-')}.png`})
 await hand.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 // Three buttons only: the stick jumps, a swipe up on Attack strikes hard. Then everything mirrored.
 await p.evaluate(()=>document.querySelector('#plan').onclick());await p.waitForTimeout(200)
 const hit=await p.locator('[data-b=HIT]').boundingBox(),hx=hit.x+hit.width/2,hy=hit.y+hit.height/2
 await p.evaluate(()=>{window.seen=0});await hand.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:hx,y:hy}]});await hand.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:hx,y:hy-34}]})
 await p.waitForFunction(()=>window.seen&Brawl.bits.HEAVY,null,{timeout:1500});await hand.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.evaluate(()=>{window.seen=0});await hand.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:100,y:at}]});await hand.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:100,y:at-40}]})
 await p.waitForFunction(()=>window.seen&Brawl.bits.JUMP,null,{timeout:1500});await hand.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.evaluate(()=>document.querySelector('#plan').onclick());await p.waitForTimeout(200)
 const mirror=await p.locator('[data-b=HIT]').boundingBox();assert.ok(mirror.x<devices[name].viewport.width/2,name+' left hand')
 await p.evaluate(()=>document.querySelector('#plan').onclick())
 // A full bar and a tap start the fury.
 await p.evaluate(()=>{window.hot=0;for(const q of s.players)Object.assign(q,{stun:0,down:0,act:null,inv:0});s.players[0].rage=100;stand(150)});await p.waitForFunction(()=>s.players.every(q=>q.ground>=0&&!q.act))
 const box=await p.locator('#furyBtn').boundingBox();await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 await p.waitForFunction(()=>s.scene,null,{timeout:4000});assert.deepEqual(errors,[]);await c.close()
}
// Every ending plays on a phone without an error, and shows only the buttons that do something there.
async function endings(browser,url){
 const names=['stone','bridge'].flatMap(a=>['caught','let','offered'].map(b=>a+'-'+b))
 for(const pair of [names.slice(0,3),names.slice(3)])await Promise.all(pair.map(async k=>{
  const c=await browser.newContext({...devices['iPhone 13 landscape'],locale:'pl-PL',serviceWorkers:'block'}),p=await c.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.stack))
  await p.goto(url);await p.evaluate(k=>{const real=Brawl.create;Brawl.create=o=>real(o.mode==='saga'?{...o,world:{...Saga.fresh(),at:'ch9',beat:'latarnia',done:['ch1'],f:{side:k.split('-')[0],kl9:k.split('-')[1]}}}:o);openLobby(false,'solo');$('start').click()},k)
  await p.waitForFunction(()=>s?.saga?.b?.k==='latarnia'&&s.phase==='fight'&&s.saga.b.t>20,null,{timeout:15000})
  const seen=await p.evaluate(()=>[...document.querySelectorAll('#touch [data-b]')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden').length);assert.ok(seen<2,k+' buttons '+seen)
  // The rest runs at once, drawn every few steps.
  await p.evaluate(()=>{for(let i=0;i<5000&&!s.ending;i++){Brawl.step(s,{0:{b:i<900?Brawl.bits.THROW:0}});if(i%9===0)BrawlView.draw(s,0)}});assert.equal(await p.evaluate(()=>s.ending),k)
  await p.waitForFunction(()=>screen==='end');assert.deepEqual(bad,[],k);await c.close()
 }))
}
// The playground: opens from the menu on small screens, the first ring is caught with keys alone, and leaving goes back to the menu.
async function yard(browser,url){
 // One after another: a second page would take the keyboard away.
 for(const n of ['iPhone SE landscape','iPhone SE','iPhone 13 landscape']){
  const c=await browser.newContext({...devices[n],locale:'pl-PL',serviceWorkers:'block'}),p=await c.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.stack))
  await p.goto(url+'?pvp');const box=async id=>p.evaluate(id=>{const r=$(id).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth},id)
  await p.waitForSelector('#yardBtn');for(const id of ['friend','quick','yardBtn','schoolBtn','tourBtn'])assert.ok(await box(id),n+' '+id+' on the screen')
  await p.tap('#yardBtn');await p.waitForFunction(()=>s?.phase==='fight');const first=await p.locator('#keys').innerText();assert.ok(first,'a hint')
  const ring=await p.evaluate(()=>{const [x]=Arenas.maps[s.map].hooks[0],w=innerWidth;return x-s.players[0].x<w});assert.ok(ring,n+' a ring from the very start');await p.keyboard.down('d');await p.keyboard.down('e');await p.keyboard.down('Space');await p.waitForFunction(()=>s.players[0].act?.k==='swing',null,{timeout:8000})
  await p.waitForFunction(t=>$('keys').innerText!==t,first,{timeout:6000});await p.keyboard.up('e');await p.keyboard.up('d');await p.keyboard.up('Space')
  await p.keyboard.press('Escape');await p.waitForSelector('#quit');await p.tap('#quit');await p.waitForFunction(()=>screen==='home');assert.deepEqual(bad,[],n);await c.close()
 }
}
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/index.html',browser=await chromium.launch()
 try{const part=process.argv[2];if(!part||part==='yard')await yard(browser,url);if(!part||part==='endings')await endings(browser,url);if(!part||part==='phones')await Promise.all(['iPhone SE landscape','iPhone 13 landscape','iPhone 13','Pixel 7'].map(n=>phone(browser,n,url)));console.log('Dotyk OK · 4 ekrany, 3 rozmiary, 6 przycisków, 6 zakończeń')}
 catch(e){console.error(e);process.exitCode=1}
 await browser.close();server.close()
})
