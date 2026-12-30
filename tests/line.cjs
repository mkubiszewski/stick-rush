// The whole table of lines: RTT x jitter x loss. Two real pages per cell, everything but the drawing.
// race: both press a kick at the same moment, by how many ticks the host's starts earlier (mean and median).
// jump: how far the picture of a body moves in one tick beyond its own speed. seen: how often a blow was shown that never happened.
// node tests/line.cjs            six typical lines        FULL=1 node tests/line.cjs   all 96, about ten minutes
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright'),{fakePeer}=require('./peer.cjs')
const root=process.env.GAME_ROOT||path.join(__dirname,'..'),types={html:'text/html',css:'text/css',js:'text/javascript'}
const server=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split(/[?#]/)[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[q.url.split(/[?#]/)[0].split('.').pop()]||'application/octet-stream'});r.end(b)}))
const mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),part=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*q)]??0
const place=()=>{const [p,o]=s.players;for(const [q,x,f] of [[p,300,1],[o,900,-1]])Object.assign(q,{x,y:580,vx:0,vy:0,f,stun:0,down:0,kd:0,act:null,inv:0,hp:q.max,guard:0,link:0,rage:0});s.freeze=0;s.time=100}
const press=([code,at])=>{setTimeout(()=>{dispatchEvent(new KeyboardEvent('keydown',{code}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keyup',{code})),70)},at-Date.now())}
const starts=()=>new Promise(ok=>{const t={},from=performance.now(),eye=setInterval(()=>{for(const p of s.players)if(p.act&&t[p.id]===undefined)t[p.id]=count;if(t[0]!==undefined&&t[1]!==undefined||performance.now()-from>1500){clearInterval(eye);ok(t)}},2)})
// Nobody has to look at it: the drawing is left out, the rest of the page runs as always.
const blind=()=>{BrawlView.draw=()=>{};window.jumps=[];window.backs=0;let was=null;const tell=BrawlView.update;BrawlView.update=q=>{
 for(const p of was&&q.phase==='fight'&&was.round===q.round?q.players:[]){const o=was.at.get(p.id);if(!o||p.held>=0||p.act?.at)continue;// Whoever fell out is put back at the start: a rule of the game, the same on both screens.
  if(Math.hypot(p.x-o[0],p.y-o[1])>200&&q.fx.some(e=>e.t==='back'&&e.a===p.id&&q.tick-e.at<30)){window.backs++;continue}
  window.jumps.push(Math.max(0,Math.hypot(p.x-o[0],p.y-o[1])-Math.hypot(p.vx,p.vy)-6))}
 was={round:q.round,at:new Map(q.players.map(p=>[p.id,[p.x,p.y]]))};tell(q)}}
const brawl=seed=>{const keys=['KeyA','KeyD','KeyJ','KeyK','KeyL','Space'];let z=seed;const down=new Set();return new Promise(ok=>{const from=performance.now(),eye=setInterval(()=>{z=z*16807%2147483647;const k=keys[z%6];dispatchEvent(new KeyboardEvent(down.has(k)?'keyup':'keydown',{code:k}));down.has(k)?down.delete(k):down.add(k)
 if(performance.now()-from>7000){clearInterval(eye);for(const k of down)dispatchEvent(new KeyboardEvent('keyup',{code:k}));ok(window.jumps)}},90)})}
async function cell(browser,url,line){
 const context=await browser.newContext({locale:'pl-PL',viewport:{width:480,height:270}});await context.addInitScript(fakePeer,line)
 await context.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16)})
 const open=async(name,hash='')=>{const p=await context.newPage();p.on('pageerror',e=>{throw e});await p.goto(url+hash);if(!hash){await p.click('#versus');await p.click('#friend')}await p.fill('#myName',name);return p}
 const host=await open('A');await host.click('#online');await host.waitForFunction(()=>document.querySelector('#roomCode').textContent.length===6)
 const guest=await open('B','#'+await host.textContent('#roomCode'));await guest.click('#join button');await host.waitForFunction(()=>seats.length===2);await host.click('#start');await guest.waitForFunction(()=>s?.players.length===2)
 await host.evaluate(()=>{s.map=0;s.blocks=Arenas.maps[0].solids.map((_,i)=>i?0:1);s.twist=s.gift='';s.kind='ko';s.drop=1e9;s.wait=1});await guest.waitForFunction(()=>s.phase==='fight'&&s.map===0)
 for(const p of [host,guest])await p.evaluate(blind)
 await guest.waitForTimeout(2500);const race=[]
 for(let i=0;i<11;i++){
  await host.evaluate(place);await guest.waitForTimeout(line.rtt+line.jitter*2+150+i*7)
  const lead=host.evaluate(starts),at=Date.now()+60;for(const p of [host,guest])await p.evaluate(press,['KeyK',at])
  const t=await lead;if(t[0]!==undefined&&t[1]!==undefined)race.push(t[1]-t[0]);await guest.waitForTimeout(300)
 }
 for(const p of [host,guest])await p.evaluate(()=>{window.jumps=[];window.backs=0})
 await host.evaluate(()=>{for(const p of s.players)p.hp=p.max=1e5})
 const [h,g]=await Promise.all([host.evaluate(brawl,11),guest.evaluate(brawl,77)]),held=await host.evaluate(()=>held),backs=[await host.evaluate(()=>backs),await guest.evaluate(()=>backs)]
 await context.close();const far=a=>a.filter(x=>x>40).length
 return {...line,n:race.length,mean:mean(race),mid:part(race,.5),worst:Math.max(...race.map(Math.abs)),held,p99:[part(h,.99),part(g,.99)],top:[Math.max(...h),Math.max(...g)],far:[far(h),far(g)],backs}
}
const limit=r=>r<=100?1:r<=150?2:3
async function main(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port+'/index.html',browser=await chromium.launch(),todo=[],out=[]
 if(process.env.FULL)for(const rtt of (process.env.RTT||'20,50,80,100,150,200').split(',').map(Number))for(const jitter of [0,10,30,50])for(const loss of [0,1,3,5])todo.push({rtt,jitter,loss})
 else for(const [rtt,jitter,loss] of [[20,0,0],[50,10,1],[100,10,1],[100,50,5],[150,30,3],[200,10,1]])todo.push({rtt,jitter,loss})
 const show=r=>console.log(`RTT ${r.rtt} ±${r.jitter} strata ${r.loss}%: gospodarz wcześniej o ${r.mean.toFixed(1)} (mediana ${r.mid}, skrajnie ${r.worst}, prób ${r.n}) · czeka ${r.held} · korekta p99 ${r.p99.map(v=>v.toFixed(0))} px, max ${r.top.map(v=>v.toFixed(0))}, skoków >40 px ${r.far}, powrotów na arenę ${r.backs}`)
 await Promise.all(Array.from({length:+process.env.WIDE||3},async()=>{while(todo.length){const r=await cell(browser,url,todo.shift());out.push(r);show(r)}}))
 await browser.close();server.close()
 const bad=out.filter(r=>Math.abs(r.mid)>limit(r.rtt));console.log(`${out.length-bad.length} z ${out.length} łączy w granicy dokumentu`)
 if(process.env.GAME_ROOT)return
 assert.ok(out.every(r=>r.far[0]+r.far[1]===0),'nobody jumps because of the line')
 assert.ok(!bad.length,'the host is not first: '+bad.map(r=>`${r.rtt}/${r.jitter}/${r.loss}: ${r.mid}`).join(', '))
 console.log('Łącza OK')
}
main().then(()=>process.exit(),e=>{console.error(e);process.exit(1)})
