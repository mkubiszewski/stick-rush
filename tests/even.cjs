// Is the match the same for both ends of the line? Two real pages, a simulated distance.
// warn: how long a heavy kick can be seen before it lands. race: both press at the same moment, who gets there first.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright'),{fakePeer}=require('./peer.cjs')
const root=process.env.GAME_ROOT||path.join(__dirname,'..'),types={html:'text/html',css:'text/css',js:'text/javascript'}
const server=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split(/[?#]/)[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[q.url.split(/[?#]/)[0].split('.').pop()]||'application/octet-stream'});r.end(b)}))
// What a page shows: the host looks ahead over his own wait, the guest over the line.
const eyes=()=>{window.seenNow=()=>typeof front!=='undefined'&&front||s}
const mid=a=>a.slice().sort((x,y)=>x-y)[a.length>>1]
const place=()=>{const [p,o]=s.players;for(const [q,x,f] of [[p,600,1],[o,656,-1]])Object.assign(q,{x,y:580,vx:0,vy:0,f,stun:0,down:0,kd:0,act:null,inv:0,hp:q.max,guard:0,str:'',link:0,chain:{n:0,fam:[],ttl:0,to:-1},rage:0,shut:0,ripe:0,stick:0,held:-1,want:0});s.freeze=0;s.time=100;s.clash=-999}
const press=([code,at])=>{setTimeout(()=>{dispatchEvent(new KeyboardEvent('keydown',{code}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keyup',{code})),70)},at-Date.now())}
// Watches the picture of one page: when the kick of `by` appears and when the other one loses health.
const watch=([by,ms])=>new Promise(ok=>{let seen=0;const from=performance.now(),q=1-by,hp=seenNow().players[q].hp,eye=setInterval(()=>{const now=performance.now(),a=seenNow().players[by].act;if(!seen&&a?.k==='launch')seen=now;if(seenNow().players[q].hp<hp-1||now-from>ms){clearInterval(eye);ok(seen&&seenNow().players[q].hp<hp-1?now-seen:0)}},2)})
// From the key to the own body starting the blow.
const answer=me=>new Promise(ok=>{const from=performance.now();dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'}));const eye=setInterval(()=>{if(seenNow().players[me].act||performance.now()-from>600){clearInterval(eye);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyJ'}));ok(performance.now()-from)}},2)})
async function line(browser,url,rtt){
 const context=await browser.newContext({locale:'pl-PL',viewport:{width:640,height:360}});await context.addInitScript(fakePeer,rtt)
 await context.addInitScript(()=>{Object.defineProperty(document,'hidden',{get:()=>false});window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16)})
 const open=async(name,hash='')=>{const p=await context.newPage();p.on('pageerror',e=>{throw e});await p.goto(url+hash);if(!hash){await p.click('#versus');await p.click('#friend')}await p.fill('#myName',name);return p}
 const host=await open('A');await host.click('#online');await host.waitForFunction(()=>document.querySelector('#roomCode').textContent.length===6)
 const guest=await open('B','#'+await host.textContent('#roomCode'));await guest.click('#join button');await host.waitForFunction(()=>seats.length===2);await host.click('#start');await guest.waitForFunction(()=>s?.players.length===2)
 await host.evaluate(()=>{s.map=0;s.blocks=Arenas.maps[0].solids.map((_,i)=>i?0:1);s.twist=s.gift='';s.kind='ko';s.drop=1e9;s.wait=1});await guest.waitForFunction(()=>s.phase==='fight'&&s.map===0)
 for(const p of [host,guest])await p.evaluate(eyes)
 await guest.waitForTimeout(3000)
 const warn={host:[],guest:[]},race=[],own=[],ownGuest=[]
 for(let i=0;i<5;i++){
  await host.evaluate(place);await guest.waitForTimeout(rtt+260)
  let w=guest.evaluate(watch,[0,1200]);await host.evaluate(press,['KeyK',Date.now()+20]);warn.guest.push(await w)
  await guest.waitForTimeout(500);await host.evaluate(place);await guest.waitForTimeout(rtt+260)
  w=host.evaluate(watch,[1,1200]);await guest.evaluate(press,['KeyK',Date.now()+20]);warn.host.push(await w)
  await guest.waitForTimeout(500)
  // Body blows do not clash with a kick, so somebody always wins: how many ticks earlier did the host's start?
  await host.evaluate(place);await guest.waitForTimeout(rtt+260);const at=Date.now()+90
  const lead=host.evaluate(()=>new Promise(ok=>{const t={};const eye=setInterval(()=>{for(const p of s.players)if(p.act&&t[p.id]===undefined)t[p.id]=count;if(t[0]!==undefined&&t[1]!==undefined||performance.now()>window.stopAt){clearInterval(eye);ok(t)}},2);window.stopAt=performance.now()+700;s.players[0].x=300}))
  for(const p of [host,guest])await p.evaluate(press,['KeyK',at])
  const t=await lead;race.push((t[1]??t[0]+40)-(t[0]??t[1]+40));await guest.waitForTimeout(500)
  await host.evaluate(place);await guest.waitForTimeout(rtt+400)
  for(const [p,list,me] of [[host,own,0],[guest,ownGuest,1]]){list.push(await p.evaluate(answer,me));await guest.waitForTimeout(700)}
 }
 await context.close();const r={rtt,warnHost:Math.round(mid(warn.host)),warnGuest:Math.round(mid(warn.guest)),race:mid(race),own:Math.round(mid(own)),ownGuest:Math.round(mid(ownGuest))};r.left=r.warnHost-r.own-r.warnGuest+r.ownGuest
 console.log(`RTT ${rtt} ms: zamach widać u gospodarza ${r.warnHost} ms, u gościa ${r.warnGuest} ms · przy równym naciśnięciu gospodarz szybszy o ${r.race} klatek · własny cios po ${r.own} i ${r.ownGuest} ms · gospodarz ma na reakcję ${r.left} ms więcej`);return r
}
async function main(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port+'/index.html',browser=await chromium.launch(),out=[]
 const list=(process.env.RTT||'50,100,150').split(',').map(Number);out.push(...await Promise.all(list.map(r=>line(browser,url,r))));await browser.close();server.close()
 if(process.env.GAME_ROOT)return
 for(const r of out){
  // Seen over several runs: 0-2 ticks at 50 and 100 ms, 2-4 at 150. Before the change it was 5, 6 and 8.
  assert.ok(Math.abs(r.race)<=(r.rtt>100?5:3),'nobody starts ahead at '+r.rtt+': '+r.race)
  assert.ok(r.left<=r.rtt*.5+20,'both have about the same time to answer at '+r.rtt+': '+r.left)
  assert.ok(r.own<=125,'the host still feels his own blow: '+r.own)
 }
 console.log('Równe szanse OK')
}
main().then(()=>process.exit(),e=>{console.error(e);process.exit(1)})
