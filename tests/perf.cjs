// Measured, not promised: frame cost, cold start, rematch, touch, a long evening. One part: frames | start | touch | soak.
// A desktop browser with a slowed processor and a software canvas. It compares versions with each other; a phone has to be measured by hand.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),http=require('http')
const root=path.join(__dirname,'..'),types={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',mp3:'audio/mpeg',wav:'audio/wav',png:'image/png',webmanifest:'application/json'},part=process.argv[2],want=k=>!part||part===k
let sent=0,asked=0
const zip=require('zlib'),packed=new Map()
const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/,'/index.html')),k=f.split('.').at(-1);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.writeHead(404).end()
 let b=packed.get(f);if(!b)packed.set(f,b=/html|js|css/.test(k)?zip.gzipSync(fs.readFileSync(f)):fs.readFileSync(f));sent+=b.length;asked++;r.writeHead(200,{'cache-control':'max-age=600','content-type':types[k]||'application/octet-stream',...(/html|js|css/.test(k)?{'content-encoding':'gzip'}:{})}).end(b)})
const phone={viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:'pl-PL'},cut=(l,q)=>l.length?l[Math.min(l.length-1,Math.floor(l.length*q))]:NaN
const slow=async(c,p,rate=4)=>{const d=await c.newCDPSession(p);await d.send('Emulation.setCPUThrottlingRate',{rate});return d}
// The picture is painted by the processor here, so it is asked for at single density: what is measured is the game, not the missing graphics chip.
async function frames(b,url){
 for(const [at,beat] of [['ch1','deski'],['ch3','gonitwa'],['ch7','bieg'],['pvp','']]){
  const c=await b.newContext({...phone,deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage()
  await c.addInitScript(()=>{window.cost=[];const r=requestAnimationFrame;window.requestAnimationFrame=f=>r(t=>{const a=performance.now();f(t);cost.push(performance.now()-a)})})
  await p.goto(url+'?pvp');await p.waitForTimeout(300)
  await p.evaluate(([at,beat])=>{if(at==='pvp')return $('quick').click();store.set('world',{v:3,world:{...Saga.fresh(),at,beat,done:['ch1']},cards:[[]]});openLobby(false,'solo')},[at,beat]);await p.waitForTimeout(100);await p.evaluate(()=>{if(!s)$('start').click()});await p.waitForTimeout(3000);await p.evaluate(()=>{cost.length=0});await p.waitForTimeout(8000)
  const l=(await p.evaluate(()=>cost)).sort((a,b)=>a-b);console.log('frame',at,'n',l.length,'med',cut(l,.5).toFixed(1),'p95',cut(l,.95).toFixed(1),'p99',cut(l,.99).toFixed(1),'max',l.at(-1).toFixed(1));await c.close()
 }
}
async function start(b,url){for(const rate of [1,4]){
 const c=await b.newContext(phone),p=await c.newPage(),d=await slow(c,p,rate);await d.send('Network.enable');await d.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:9e6/8,uploadThroughput:3e6/8})
 for(const k of ['first visit','again']){sent=asked=0;const t=Date.now();await p.goto(url,{waitUntil:'commit'});await p.waitForSelector('#tale',{state:'visible'});await p.waitForFunction(()=>typeof loop==='function'&&count>2);const menu=Date.now()-t;await p.click('#tale');if(k==='again')await p.click('#solo');await p.waitForFunction(()=>s?.saga&&s.time>=0&&!screen);console.log('start · processor 1/'+rate,k,'menu',menu,'ms · in the game',Date.now()-t,'ms · files',asked,'· kB',Math.round(sent/1024));if(k==='first visit')await p.waitForTimeout(1500)}
 await c.close()}
}
async function touch(b,url){
 const c=await b.newContext({...phone,deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();await p.goto(url+'?pvp');await p.waitForTimeout(300);await p.evaluate(()=>$('yardBtn').click());await p.waitForFunction(()=>s?.phase==='fight')
 // A real touch from outside; the page notes when the finger came and which painted frame first shows the body leaving the ground.
 await p.evaluate(()=>{window.felt=[];let t=0;addEventListener('pointerdown',()=>{t=performance.now()},true);const draw=BrawlView.draw;BrawlView.draw=(...a)=>{draw(...a);if(t&&s?.players[0]?.vy<-4){felt.push(performance.now()-t);t=0}}})
 const d=await c.newCDPSession(p),q=await p.locator('[data-b=JUMP]').boundingBox(),at=[{x:q.x+q.width/2,y:q.y+q.height/2}]
 for(let i=0;i<14;i++){await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at});await p.waitForTimeout(60);await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(1100+i*7)}
 const l=(await p.evaluate(()=>felt)).sort((a,b)=>a-b)
 console.log('touch n',l.length,'med',cut(l,.5).toFixed(0),'p95',cut(l,.95).toFixed(0),'ms from the finger to the body on the screen');assert.ok(l.length>9)
 await p.evaluate(()=>{goHome();$('quick').click()});await p.waitForFunction(()=>s?.phase==='fight');await p.evaluate(()=>{s.roster[0].wins=1;s.players[1].hp=0;Brawl.perish?.(s,s.players[1])});await p.evaluate(()=>{s.phase='end';s.time=0});await p.waitForSelector('#again:visible',{timeout:9000});await p.waitForTimeout(400);const re=await p.evaluate(async()=>{const t=performance.now();$('again').click();while(!(s.phase==='intro'||s.phase==='fight'))await new Promise(requestAnimationFrame);const a=performance.now()-t;while(s.phase!=='fight')await new Promise(requestAnimationFrame);return [a,performance.now()-t]});console.log('rematch on the screen',re[0].toFixed(0),'ms · hands free',re[1].toFixed(0),'ms');await c.close()
}
// 45 minutes of bouts and story in fast motion, one frame in sixty drawn.
async function soak(b,url){
 const run=async(name,go,mins)=>{const c=await b.newContext({...phone,deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));const d=await c.newCDPSession(p)
  await p.addInitScript(()=>{let now=0,q=[];performance.now=()=>now;const real=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>q.push(f);window.realFrame=real;window.tickMs=ms=>{now+=ms;const l=q;q=[];for(const f of l)f(now)}})
  await p.goto(url+'?pvp');await p.waitForTimeout(300);await p.evaluate(go);const out=[],steps=6
  for(let i=0;i<=steps;i++){if(i)await p.evaluate(k=>{const draw=BrawlView.draw;let n=0;BrawlView.draw=(...a)=>n++%60||draw(...a);for(let j=0;j<k;j++){tickMs(1000/60);if(s?.phase==='end'&&j%60===0){if(!$('gift').hidden)$('giftSkip').click();s.roster.forEach((_,i)=>Brawl.again(s,i))}if(s?.phase==='cards'&&j%60===0)s.picks?.length&&Brawl.card(s,0,s.picks[0]?.[0]??0);if(s?.phase==='talk')Saga.skip?.(s)}BrawlView.draw=draw},Math.round(mins*3600/steps))
   await d.send('HeapProfiler.collectGarbage');const m=await d.send('Performance.enable').then(()=>d.send('Performance.getMetrics'));const heap=m.metrics.find(q=>q.name==='JSHeapUsedSize').value/1048576,nodes=m.metrics.find(q=>q.name==='Nodes').value
   const ms=await p.evaluate(()=>{const t=Date.now();for(let i=0;i<40;i++)tickMs(1000/60);return (Date.now()-t)/40});out.push([heap,nodes,ms])}
  console.log('soak',name,mins,'min · heap MB',out.map(q=>q[0].toFixed(0)).join(' '),'· nodes',out[0][1],'→',out.at(-1)[1],'· ms per tick',out.map(q=>q[2].toFixed(1)).join(' '),'· at the end',await p.evaluate(()=>[screen,s?.phase,s?.round,...(s?.roster||[]).map(r=>r.wins)].join(' ')));assert.deepEqual(errors,[],name);assert.ok(out.at(-1)[0]<out[1][0]*1.35+4,name+' memory grows');await c.close()}
 const fight=()=>{$('quick').click();seats[0].dev='bot2';for(let i=0;i<30;i++)tickMs(17)}
 await run('fights',fight,+process.argv[3]||6)
}
;(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/index.html`,b=await chromium.launch();try{for(const [k,f] of Object.entries({frames,start,touch,soak}))if(want(k))await f(b,url);console.log('Wydajność zmierzona')}finally{await b.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)})
