// Own places for the buttons, calm settings, clear corners, and screens that do not jump. Emulation, not a device.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium,devices}=require('playwright'),root=path.join(__dirname,'..'),shots=process.env.SHOTS
const types={html:'text/html',css:'text/css',js:'text/javascript'}
const server=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split('?')[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[q.url.split('?')[0].split('.').pop()]||'application/octet-stream'});r.end(b)}))
async function page(browser,name,url,init){
 const c=await browser.newContext({locale:'pl-PL',...devices[name],serviceWorkers:'block'}),p=await c.newPage(),bad=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>bad.push(e.message))
 if(init)await c.addInitScript(init);await p.goto(url);return {c,p,bad,hand:await c.newCDPSession(p)}
}
async function drag(hand,a,b){
 const go=(type,x,y)=>hand.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 await go('touchStart',...a);for(let i=1;i<6;i++)await go('touchMove',a[0]+(b[0]-a[0])*i/5,a[1]+(b[1]-a[1])*i/5);await go('touchEnd')
}
const at=async(p,k)=>{const r=await p.locator(`#acts [data-b=${k}]`).boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
async function places(browser,name,url){
 const {c,p,bad,hand}=await page(browser,name,url),v=devices[name].viewport,open=()=>p.evaluate(()=>{show('settings');$('spread').click()})
 await open();const from=await at(p,'JUMP'),other=await at(p,'HIT')
 // Onto another button: it goes back. Into free space: it stays.
 await drag(hand,from,other);assert.ok(Math.hypot(...(await at(p,'JUMP')).map((q,i)=>q-from[i]))<2,name+' covering is refused')
 const goal=[from[0]-(v.width>v.height?150:40),v.height>v.width?from[1]-330:from[1]-60];await drag(hand,from,goal)
 const now=await at(p,'JUMP');assert.ok(Math.hypot(now[0]-goal[0],now[1]-goal[1])<14,name+' follows the finger '+now+' / '+goal)
 if(shots)await p.screenshot({path:`${shots}/spread-${name.replace(/ /g,'-')}.png`})
 await p.tap('#spreadDone');await p.reload()
 // After a reload, in a real fight, the finger finds it at the new place and the stick keeps its room.
 await p.evaluate(()=>{$('quick').click()});await p.waitForFunction(()=>s?.players?.length);await p.evaluate(()=>{const f=Pads.read;window.seen=0;Pads.read=(...a)=>{const v=f(...a);window.seen|=v.b;return v}});await p.waitForFunction(()=>!$('touch').hidden)
 const later=await at(p,'JUMP');assert.ok(Math.hypot(later[0]-now[0],later[1]-now[1])<2,name+' kept after a reload')
 await p.touchscreen.tap(...later);assert.ok(await p.waitForFunction(()=>window.seen&Brawl.bits.JUMP,null,{timeout:2000}).then(()=>1,()=>0),name+' works there')
 const stick=await p.locator('#stick').boundingBox();assert.ok(stick.width>=v.width*.3||v.width<560,name+' room for the stick '+stick.width)
 await p.evaluate(()=>{$('spreadReset').click()});assert.ok(Math.hypot(...(await at(p,'JUMP')).map((q,i)=>q-from[i]))<2,name+' reset')
 assert.deepEqual(bad,[]);await c.close()
}
// Nothing on a screen may move by itself once it is shown.
async function stillness(browser,name,url){
 const {c,p,bad}=await page(browser,name,url,()=>{window.moved={};new PerformanceObserver(l=>{for(const e of l.getEntries()){const k=typeof screen==='string'?screen:'?';window.moved[k]=(window.moved[k]||0)+e.value}}).observe({type:'layout-shift',buffered:true})})
 for(const k of ['front','home','settings','road','tour','book','pick'])await p.evaluate(k=>({road:openRoad,tour:openTour,book:openBook}[k]?.()??(k==='pick'?0:show(k))),k).then(()=>p.waitForTimeout(450))
 const m=await p.evaluate(()=>window.moved);for(const k in m)assert.ok(m[k]<.02,`${name}: ${k} moves ${m[k]}`)
 // Shake and camera are separate, and the calm switch hides both.
 const text=()=>p.evaluate(()=>['sway','dive'].map(k=>$(k).textContent+($(k).hidden?'!':'')).join())
 await p.evaluate(()=>{show('settings');BrawlView.setCalm(false);labels()});assert.equal(await text(),'Wstrząsy: pełne,Kamera: żywa')
 await p.evaluate(()=>{$('sway').click();$('dive').click()});assert.equal(await text(),'Wstrząsy: łagodne,Kamera: spokojna')
 await p.evaluate(()=>{$('sway').click();$('calm').click()});assert.equal(await text(),'Wstrząsy: brak!,Kamera: spokojna!')
 if(shots)await p.screenshot({path:`${shots}/settings-${name.replace(/ /g,'-')}.png`});assert.deepEqual(bad,[]);await c.close()
}
server.listen(0,'127.0.0.1',async()=>{
 const url=`http://127.0.0.1:${server.address().port}/index.html`,b=await chromium.launch();let code=0
 try{
  await Promise.all([places(b,'iPhone 13',url),places(b,'iPhone 13 landscape',url),places(b,'iPhone SE landscape',url),stillness(b,'iPhone 13',url),stillness(b,'iPhone 13 landscape',url)])
  console.log('Interfejs OK · własne miejsca przycisków, wstrząsy i kamera, ekrany bez skoków')
 }catch(e){console.error(e.message);code=1}
 await b.close();process.exit(code)
})
