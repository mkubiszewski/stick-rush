// Two real pages in one browser. By default a fake Peer with delay, jitter and reordering.
// PEER_DIR=<folder with node_modules/peerjs and node_modules/peer> uses real PeerJS and WebRTC.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const root=path.join(__dirname,'..'),real=process.env.PEER_DIR,shots=process.env.SHOTS
const types={html:'text/html',css:'text/css',js:'text/javascript',wav:'audio/wav',mp3:'audio/mpeg',png:'image/png'}
const server=http.createServer((q,r)=>{
 const f=path.join(root,q.url.split(/[?#]/)[0])
 fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':types[f.split('.').pop()]||'text/plain'});r.end(b)})
})
// Half of the round trip in each direction, a third of it more at worst. window.mute loses everything this page sends.
function fakePeer(rtt=175){
 const bus=new BroadcastChannel('peers'),lag=()=>rtt*.4+Math.random()*rtt*.2,all={}
 bus.onmessage=({data:m})=>setTimeout(()=>all[m.to]?.(m),lag())
 class Emitter{on(k,f){(this.h??={})[k]=[...(this.h[k]||[]),f]}emit(k,v){for(const f of this.h?.[k]||[])f(v)}}
 class Conn extends Emitter{
  constructor(me,to,id){super();Object.assign(this,{me,to,id,open:false,dataChannel:{bufferedAmount:0}})}
  send(d){if(window.mute)return;bus.postMessage({t:'data',to:this.to,from:this.me,id:this.id,d})}
  close(){if(!this.open)return;this.open=false;bus.postMessage({t:'close',to:this.to,from:this.me,id:this.id});this.emit('close')}
 }
 window.Peer=class extends Emitter{
  constructor(id){
   super();this.id=id;this.c={}
   all[id]=m=>{
    if(m.t==='ask'){const c=this.c[m.id]=new Conn(id,m.from,m.id);this.emit('connection',c);c.open=true;bus.postMessage({t:'ok',to:m.from,from:id,id:m.id});c.emit('open')}
    const c=this.c[m.id]
    if(!c)return
    if(m.t==='ok'){c.open=true;c.emit('open')}
    if(m.t==='data'&&c.open)c.emit('data',m.d)
    if(m.t==='close'&&c.open){c.open=false;c.emit('close')}
   }
   setTimeout(()=>this.emit('open'),20)
  }
  connect(to){const id=Math.random()+'',c=this.c[id]=new Conn(this.id,to,id);bus.postMessage({t:'ask',to,from:this.id,id});return c}
  destroy(){this.destroyed=true;delete all[this.id]}
  reconnect(){}
 }
}
async function realPeer(context){
 const {PeerServer}=require(path.join(real,'node_modules/peer'))
 PeerServer({port:9123,path:'/',host:'127.0.0.1'})
 await context.addInitScript(()=>{window.brawlPeer={host:'127.0.0.1',port:9123,path:'/',secure:false,config:{iceServers:[]}}})
}
// Four independent parts: screen, online, saga, rtt. Name one to run it alone.
const part=process.argv[2],want=p=>!part||part===p
// The same duel at four distances: how fast the guest's own body answers, how far a picture may jump, when a hit is seen, and a second of silence.
async function distance(browser,url,rtt){
 const context=await browser.newContext({locale:'pl-PL',viewport:{width:900,height:500}}),bad=[]
 await context.addInitScript(fakePeer,rtt)
 await context.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16)})
 const open=async(name,hash='')=>{const p=await context.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>bad.push(e.stack));await p.goto(url+hash);if(!hash){await p.click('#versus');await p.click('#friend')}await p.fill('#myName',name);return p}
 const host=await open('Host');await host.click('#online');await host.waitForFunction(()=>document.querySelector('#roomCode').textContent.length===6)
 const guest=await open('Gość','#'+await host.textContent('#roomCode'));await guest.click('#join button');await host.waitForFunction(()=>seats.length===2)
 await host.click('#start');await guest.waitForFunction(()=>s?.players.length===2)
 await host.evaluate(()=>{s.map=0;s.blocks=Arenas.maps[0].solids.map((_,i)=>i?0:1);s.twist=s.gift='';s.kind='ko';s.drop=1e9;s.wait=1;s.players.forEach((p,i)=>Object.assign(p,{x:300+i*600,y:580,vx:0,vy:0}))})
 await guest.waitForFunction(()=>s.phase==='fight'&&s.map===0);await guest.waitForTimeout(500)
 // The host walks to and fro, the guest as well; every picture on the guest's screen is compared with the one before.
 await host.evaluate(()=>{let on=false;window.walker=setInterval(()=>{on=!on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:'KeyD'}));dispatchEvent(new KeyboardEvent(on?'keyup':'keydown',{code:'KeyA'}))},330)})
 const look=await guest.evaluate(async()=>{
  const react=[],jump=[];let last=null,at=count;const eye=setInterval(()=>{const n=count-at;if(!n)return;at=count;const q=smooth(s).players.map(p=>p.x);if(last)jump.push(...q.map((x,i)=>Math.abs(x-last[i])/n));last=q},16)
  for(const k of ['KeyA','KeyD','KeyA','KeyD','KeyA']){for(let a=NaN,b=0;Math.abs((b=smooth(s).players[1].x)-a)!==0&&b!==a;)a=b,await new Promise(r=>setTimeout(r,60));const x=smooth(s).players[1].x,t=performance.now();dispatchEvent(new KeyboardEvent('keydown',{code:k}));while(Math.abs(smooth(s).players[1].x-x)<.8&&performance.now()-t<900)await new Promise(r=>setTimeout(r,2));react.push(performance.now()-t);await new Promise(r=>setTimeout(r,160));dispatchEvent(new KeyboardEvent('keyup',{code:k}));await new Promise(r=>setTimeout(r,320))}
  clearInterval(eye);jump.sort((a,b)=>a-b);return {react:react.sort((a,b)=>a-b)[2],jump:jump[jump.length*.99|0]}
 })
 await host.evaluate(()=>{clearInterval(walker);for(const code of ['KeyA','KeyD'])dispatchEvent(new KeyboardEvent('keyup',{code}));s.players[0].x=600;s.players[1].x=645;s.players[0].vx=s.players[1].vx=0});await guest.waitForTimeout(500+rtt)
 // From the key to the blow on the guest's own screen.
 const hit=await guest.evaluate(async()=>{const hp=s.players[0].hp,t=performance.now();s.players[1].f=-1;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA'}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'})),40);while(s.players[0].hp>=hp&&performance.now()-t<2000)await new Promise(r=>setTimeout(r,4));for(const code of ['KeyA','KeyJ'])dispatchEvent(new KeyboardEvent('keyup',{code}));return performance.now()-t-40})
 // A lift, a tunnel: a second without a word in either direction, then on as if nothing happened.
 for(const p of [host,guest])await p.evaluate(()=>{window.mute=true;setTimeout(()=>window.mute=false,1000)})
 await guest.waitForTimeout(1500+rtt*2)
 const [h,g]=await Promise.all([host,guest].map(p=>p.evaluate(()=>smooth(s).players.map(q=>[q.x,q.y]))))
 const off=Math.max(...h.map((q,i)=>Math.hypot(q[0]-g[i][0],q[1]-g[i][1]))),still=await host.evaluate(()=>seats.length===2&&!seats[1].gone)
 await context.close();console.log(`RTT ${rtt} ms: reakcja ${look.react|0} ms, skok obrazu p99 ${look.jump.toFixed(1)} px na krok, trafienie widoczne po ${hit|0} ms, po sekundzie ciszy różnica ${off.toFixed(1)} px`)
 assert.deepEqual(bad,[]);assert.ok(look.react<65,'own body answers at once');assert.ok(look.jump<16,'no teleports '+look.jump);assert.ok(hit<rtt*1.5+330,'a hit is seen '+hit);assert.ok(off<8&&still,'both see the same after a second of silence '+off)
}
async function main(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port+'/index.html',errors=[]
 const browser=await chromium.launch(real?{args:['--disable-features=WebRtcHideLocalIpsWithMdns']}:{})
 const context=await browser.newContext({locale:'pl-PL',viewport:{width:900,height:500}})
 if(real)await realPeer(context)
 else await context.addInitScript(fakePeer)
 // Both pages must keep running although only one can be in front.
 await context.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16)})
 const open=async(name,hash='')=>{
  const p=await context.newPage()
  p.on('pageerror',e=>errors.push(name+': '+e.stack))
  await p.goto(url+hash);if(!hash){await p.click('#versus');await p.click('#friend')}await p.fill('#myName',name);return p
 }
 const shot=(p,n)=>shots&&p.screenshot({path:path.join(shots,n+'.png')})
 if(want('rtt')&&!real)await Promise.all([distance(browser,url,50).then(()=>distance(browser,url,150)),distance(browser,url,100).then(()=>distance(browser,url,200))])
 if(want('screen')){
 // ---- Same screen, both keyboards
 const solo=await open('Ala')
 await solo.click('#local');await solo.click('#start')
 await solo.evaluate(()=>{s.wait=1;s.drop=9999})
 await solo.waitForFunction(()=>s.phase==='fight')
 const x0=await solo.evaluate(()=>s.players.map(p=>p.x))
 await solo.keyboard.down('KeyD');await solo.keyboard.down('ArrowLeft');await solo.waitForTimeout(250)
 await solo.keyboard.up('KeyD');await solo.keyboard.up('ArrowLeft')
 const x1=await solo.evaluate(()=>s.players.map(p=>p.x))
 assert.ok(x1[0]>x0[0]+15&&x1[1]<x0[1]-15,'both players move')
 await solo.keyboard.press('KeyP');await solo.waitForSelector('#pause:not([hidden])')
 const clock=await solo.evaluate(()=>s.time);await solo.waitForTimeout(150);assert.equal(await solo.evaluate(()=>s.time),clock)
 await solo.click('#resume');await solo.waitForSelector('#pause',{state:'hidden'})
 await solo.evaluate(()=>{s.kind='ko';s.players[1].dead=true;s.freeze=0})
 await solo.waitForSelector('#cards:not([hidden])');await solo.waitForTimeout(1000)
 await shot(solo,'cards');await solo.locator('.card').nth(1).click()
 await solo.waitForFunction(()=>s.round===2);assert.equal(await solo.evaluate(()=>s.roster[1].cards.length),1)
 await solo.evaluate(()=>{s.roster[0].wins=4;s.phase='fight';s.kind='ko';s.players[1].dead=true;s.freeze=0})
 await solo.waitForSelector('#end:not([hidden])');await shot(solo,'end')
 await solo.click('#again');await solo.waitForFunction(()=>s.round===1&&s.roster[0].wins===0);await solo.close()
 }
 if(want('online')){
 // ---- Online
 const host=await open('Host')
 await host.click('#online');await host.waitForFunction(()=>document.querySelector('#roomCode').textContent.length===6)
 const code=await host.textContent('#roomCode')
 let guest=await open('Gość','#'+code)
 await guest.click('#join button')
 await guest.waitForSelector('#lobby:not([hidden])');await host.waitForFunction(()=>seats.length===2)
 // The guest picks a fighter and both screens agree on it.
 await guest.click('.look:not([disabled])');await guest.click('.fighter:nth-child(3)');await host.waitForFunction(()=>seats[1].fighter===2)
 await host.click('#start');await guest.waitForFunction(()=>s?.players.length===2)
 assert.deepEqual(await guest.evaluate(()=>[s.roster[1].fighter,s.players[1].st.jumps]),[2,3])
 // Flat stage, so the measurement does not depend on the drawn map.
 await host.evaluate(()=>{s.map=0;s.blocks=Arenas.maps[0].solids.map((_,i)=>i?0:1);s.twist=s.gift='';s.kind='ko';s.drop=1e9;s.wait=1;s.players.forEach((p,i)=>Object.assign(p,{x:400+i*400,y:580,vx:0,vy:0}))})
 await guest.waitForFunction(()=>s.phase==='fight'&&s.map===0)
 await guest.waitForTimeout(700)
 const react=[]
 for(const key of ['KeyD','KeyA','KeyD','KeyA'])react.push(await guest.evaluate(async k=>{
  const x=s.players[1].x,t=performance.now()
  dispatchEvent(new KeyboardEvent('keydown',{code:k}))
  while(Math.abs(smooth(s).players[1].x-x)<.8&&performance.now()-t<1500)await new Promise(r=>setTimeout(r,2))
  const d=performance.now()-t
  await new Promise(r=>setTimeout(r,140));dispatchEvent(new KeyboardEvent('keyup',{code:k}));await new Promise(r=>setTimeout(r,500))
  return Math.round(d)
 },key))
 const both=()=>Promise.all([host,guest].map(p=>p.evaluate(()=>smooth(s).players.map(q=>[Math.round(q.x),Math.round(q.y),Math.round(q.hp)]))))
 await guest.waitForTimeout(500)
 let [h,g]=await both()
 h.forEach((p,i)=>assert.ok(Math.hypot(p[0]-g[i][0],p[1]-g[i][1])<6,'same place '+h+' / '+g))
 console.log('Reakcja gościa na klawisz [ms]',react.join(' '))
 assert.ok(react.sort((a,b)=>a-b)[1]<60,'guest reacts at once')
 // Guest hits the host.
 await host.evaluate(()=>{s.players[0].x=s.players[1].x-45})
 await guest.waitForTimeout(400);await guest.keyboard.press('KeyJ',{delay:40});await guest.waitForTimeout(500)
 ;[h,g]=await both();assert.ok(h[0][2]<Math.round(300),'guest hit counts');assert.equal(h[0][2],g[0][2])
 // Dropped connection: pause, automatic return, same seat.
 await guest.evaluate(()=>BrawlNet.links()[0].drop())
 await host.waitForFunction(()=>paused)
 await host.waitForFunction(()=>!paused&&!seats[1].gone&&seats.length===2,null,{timeout:15000})
 await guest.waitForTimeout(400)
 // A reload keeps the seat: same person, same place, nobody else needed.
 await guest.reload();await guest.click('#join button');await guest.waitForFunction(()=>s?.players.length===2&&me===1)
 await host.waitForFunction(()=>!paused&&!seats[1].gone&&seats.length===2,null,{timeout:15000})
 // Round end and card picked by the guest.
 await host.evaluate(()=>{s.players[1].dead=true;s.freeze=0})
 await guest.waitForSelector('#cards:not([hidden])');await guest.waitForTimeout(1200);await guest.locator('.card').first().click()
 await guest.waitForFunction(()=>s.round===2&&s.roster[1].cards.length===1)
 await shot(guest,'guest');await host.click('#menuBtn');await guest.waitForSelector('#pause:not([hidden])')
 await guest.click('#resume');await host.waitForSelector('#pause',{state:'hidden'})
 // End of a match: replay on both screens, points and tasks for both, one shared record, the loser names the next arena.
 await host.evaluate(()=>{s.roster[0].wins=4;s.roster[1].wins=0;s.phase='fight';s.freeze=0;s.players.forEach(p=>{p.dead=false;p.hp=p.max})})
 await guest.waitForTimeout(1300);await host.evaluate(()=>{s.players[1].dead=true;s.players[1].hp=0})
 await Promise.all([host,guest].map(p=>p.waitForSelector('#film:not([hidden])',{timeout:15000})));await shot(guest,'replay')
 await guest.waitForTimeout(800);await guest.mouse.click(400,300);await guest.waitForSelector('#end:not([hidden])',{timeout:3000})
 await host.waitForSelector('#end:not([hidden])',{timeout:15000})
 // Both pages share one browser store here, so the second one adds to the record of the first.
 for(const p of [host,guest]){assert.match(await p.textContent('#feud'),/Host [12] : 0 Gość/);assert.match(await p.textContent('#gain'),/punkt/);assert.equal(await p.evaluate(()=>JSON.parse(localStorage['brawl.road']).matches)>0,true)}
 assert.equal(await host.locator('#askMaps button').count(),0)
 await guest.waitForTimeout(1100);await shot(guest,'gain')
 // A level-up can hide rematch controls on either client.
 for(const page of [guest,host]){
  for(let i=0;i<8&&await page.isVisible('#giftSkip');i++)await page.click('#giftSkip')
 }
 await guest.locator('#askMaps button').nth(4).click();await host.waitForFunction(()=>s.ask>=0)
 // Naming the arena with the mouse already agrees to the rematch, then the button is off and there is nothing left to click.
 const place=await host.evaluate(()=>s.ask);await host.click('#again');if(await guest.locator('#again').isEnabled())await guest.click('#again')
 await guest.waitForFunction(n=>s.phase!=='end'&&s.round===1&&s.map===n,place);await guest.waitForTimeout(500);await shot(guest,'record')
 await host.close();await guest.close()
 }
 if(want('saga')){
 // ---- Open world for two over the net, then the save picked up alone.
 const lead=await context.newPage(),mate=await context.newPage()
 for(const p of [lead,mate])p.on('pageerror',e=>errors.push('saga: '+e.stack))
 await lead.goto(url+'?swiat');await lead.click('#duoNet');await lead.waitForFunction(()=>document.querySelector('#roomCode').textContent.length===6)
 await mate.goto(url+'#'+await lead.textContent('#roomCode'));await mate.fill('#myName','Gość');await mate.click('#join button')
 await lead.waitForFunction(()=>seats.length===2);await lead.click('#start')
 for(const p of [lead,mate])await p.waitForFunction(()=>s?.saga&&s.phase==='fight'&&s.players.length>1,null,{timeout:15000})
 // The guest walks, and a chapter change of the host arrives on both screens.
 const go=(at,beat)=>lead.evaluate(([at,beat])=>{Object.assign(s.world,{at,beat,done:['ch1']});s.saga.veil={t:12,to:beat}},[at,beat])
 await go('ch1','wieczor');await mate.waitForFunction(()=>s.world.at==='ch1'&&s.saga.b?.k==='budka'&&s.phase==='fight',null,{timeout:15000});await mate.waitForTimeout(400)
 const from=await lead.evaluate(()=>s.players[1].x);await mate.keyboard.down('KeyD');await mate.waitForTimeout(700);await mate.keyboard.up('KeyD')
 assert.ok(await lead.evaluate(()=>s.players[1].x)>from+40,'guest walks the world')
 // The guest opens a conversation and moves it on.
 // The released key has to reach the host first, otherwise the guest walks away from the table again.
 await lead.waitForFunction(()=>!s.pads[1].b&&Math.abs(s.players[1].vx)<.1)
 await lead.evaluate(()=>{const p=s.players[1];Object.assign(p,{x:1130,vx:0})});await mate.waitForSelector('#badge:not([hidden])')
 await mate.keyboard.press('KeyJ',{delay:160});await mate.waitForSelector('#talkbox:not([hidden])');await shot(mate,'saga-guest')
 const line=await lead.evaluate(()=>s.talk.i);await mate.waitForTimeout(400);await mate.click('#talkbox');await lead.waitForFunction(i=>s.talk?.i!==i,line)
 if(await lead.evaluate(()=>s.phase==='talk'))await mate.click('#skip');await lead.waitForFunction(()=>s.phase==='fight')
 await mate.close();await lead.goto(url+'?swiat');await lead.reload()
 await lead.click('#solo');await lead.waitForFunction(()=>s?.world.beat==='wieczor'&&s.phase==='fight',null,{timeout:8000})
 }
 assert.deepEqual(errors,[])
 console.log('Rozróba w przeglądarce OK ·',real?'prawdziwy PeerJS':'sieć symulowana, ok. 175 ms w obie strony')
 await browser.close();process.exit()
}
main().catch(e=>{console.error(e);process.exit(1)})
