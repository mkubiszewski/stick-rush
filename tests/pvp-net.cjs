// Two real pages, a slow and unordered fake network. DELAY, JITTER, LOSS and PVP_JS override the setup.
const assert=require('node:assert/strict')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const {chromium}=require('playwright')
const root=path.join(__dirname,'..')
const net={delay:+(process.env.DELAY??80),jitter:+(process.env.JITTER??30),loss:+(process.env.LOSS??.03)}
const types={'.html':'text/html','.js':'text/javascript','.wav':'audio/wav'}

function serve(req,res){
 const name=path.basename(new URL(req.url,'http://x').pathname)
 const file=name==='pvp.js'&&process.env.PVP_JS||path.join(root,name)
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 let body=fs.readFileSync(file)
 if(name==='ring-view.js'){
  // Record exactly what reaches the screen.
  body=body.toString().replace('const drawRing=','const paint=')
  assert.ok(body.includes('const paint='))
  body+=`\nfunction drawRing(state,...rest){
   drawn.push({at:performance.now(),phase:state.phase,outro:state.outro,event:state.event?.id,
    players:state.players.map(({x,y,hp})=>({x,y,hp}))})
   return paint(state,...rest)
  }`
 }
 res.writeHead(200,{'content-type':types[path.extname(name)]||'application/octet-stream'});res.end(body)
}

function install(net){
 window.drawn=[];window.plays=0;window.sent=0
 HTMLMediaElement.prototype.play=function(){window.plays++;return Promise.resolve()}
 const bus=new BroadcastChannel('net')
 const handlers=()=>{
  const map={}
  return {on:(k,f)=>(map[k]??=[]).push(f),emit:(k,v)=>(map[k]||[]).forEach(f=>f(v))}
 }
 class Conn{
  constructor(from,to,options){
   Object.assign(this,handlers(),{from,to,open:false,due:0,metadata:options.metadata,reliable:options.reliable})
   this.dataChannel={bufferedAmount:0}
  }
  // Ordered channels stall behind a lost packet. Unordered ones deliver late or never.
  post(kind,data){
   const lost=kind==='data'&&Math.random()<net.loss
   if(lost&&!this.reliable)return
   let at=performance.now()+net.delay+Math.random()*net.jitter+(lost?net.delay*3:0)
   if(this.reliable||kind!=='data')at=this.due=Math.max(at,this.due)
   setTimeout(()=>bus.postMessage({to:this.to,from:this.from,kind,data}),at-performance.now())
  }
  send(data){window.sent++;this.post('data',JSON.stringify(data))}
  close(){
   if(!this.open)return
   this.open=false;this.post('close');this.emit('close')
  }
 }
 window.Peer=class{
  constructor(id){
   Object.assign(this,handlers(),{id,conns:new Map()})
   this.listen=({data:m})=>{if(m.to===id)this.accept(m)}
   bus.addEventListener('message',this.listen)
   setTimeout(()=>this.emit('open',id),20)
  }
  connect(to,options){
   const c=new Conn(this.id,to,options)
   this.conns.set(to,c);c.post('hello',{metadata:options.metadata,reliable:options.reliable})
   return c
  }
  accept({kind,from,data}){
   if(kind==='hello'){
    const c=new Conn(this.id,from,data)
    this.conns.set(from,c);this.emit('connection',c)
    c.post('welcome');c.open=true;setTimeout(()=>c.emit('open'));return
   }
   const c=this.conns.get(from)
   if(!c)return
   if(kind==='welcome'){c.open=true;c.emit('open')}
   else if(kind==='data'){if(c.open)c.emit('data',JSON.parse(data))}
   else if(c.open){c.open=false;c.emit('close')}
  }
  destroy(){bus.removeEventListener('message',this.listen)}
 }
}

const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const key=(page,type,code)=>page.evaluate(([type,code])=>window.dispatchEvent(new KeyboardEvent(type,{code})),['key'+type,code])
const tap=(page,code)=>page.evaluate(code=>{
 for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code}))
},code)
const until=(page,f,arg)=>page.waitForFunction(f,arg,{timeout:9000})
const truth=page=>page.evaluate(()=>({phase:s.phase,winner:s.winner,wins:s.wins,sets:s.sets,round:s.round,styles:s.styles,rule:s.rule,ready:s.ready,
 players:s.players.map(({x,y,hp,hits,parries})=>({x,y,hp,hits,parries}))}))

// Press a direction and count frames until the page paints its own fighter moving.
function latency(page,id,code){
 return page.evaluate(([id,code])=>new Promise(ok=>{
  const from=drawn.length,start=drawn.at(-1).players[id].x,at=performance.now()
  window.dispatchEvent(new KeyboardEvent('keydown',{code}))
  const timer=setInterval(()=>{
   const i=drawn.findIndex((d,i)=>i>=from&&Math.abs(d.players[id].x-start)>1)
   if(i<0&&performance.now()-at<2000)return
   clearInterval(timer);window.dispatchEvent(new KeyboardEvent('keyup',{code}))
   ok({frames:i<0?Infinity:i-from+1,ms:i<0?Infinity:drawn[i].at-at})
  },5)
 }),[id,code])
}
async function median(page,id){
 const list=[]
 for(let i=0;i<5;i++){list.push(await latency(page,id,i%2?'KeyA':'KeyD'));await wait(450)}
 list.sort((a,b)=>a.frames-b.frames)
 return {median:list[2],worst:list[4]}
}
async function settled(host,guest){
 await wait(net.delay*4+net.jitter*2+900)
 const [a,b]=[await truth(host),await truth(guest)]
 const screen=await guest.evaluate(()=>drawn.at(-1).players)
 // The pages are read a moment apart, so a dying knockback may differ by a hair.
 a.players.forEach((p,i)=>{
  for(const other of [b.players[i],screen[i]])
   for(const axis of ['x','y']){
    assert.ok(Math.abs(other[axis]-p[axis])<.01,axis+i+' '+other[axis]+' / '+p[axis])
    other[axis]=p[axis]
   }
 })
 assert.deepEqual(b,a)
 return a
}
const setup=(host,change)=>host.evaluate(change=>{
 change.players?.forEach((p,i)=>Object.assign(s.players[i],p))
 if(change.time)s.time=change.time
},change)
async function ready(host,guest){
 await guest.click('#ready');await host.click('#ready')
 for(const page of [host,guest])await until(page,()=>s.phase==='fight'&&!s.wait)
 await wait(net.delay+100)
}
async function brawl(host,guest){
 const codes=['KeyA','KeyD','KeyW','KeyJ','KeyK','KeyL']
 for(let i=0;i<45;i++){
  const page=i%2?host:guest,code=codes[(i*7+(i>>2))%6]
  await key(page,'down',code);await wait(45);await key(page,'up',code)
 }
}
async function rivalry(host,guest){
 await setup(host,{players:[{x:440,hp:100},{x:520,hp:100}]})
 await wait(net.delay*2+net.jitter+150)
 const before=(await truth(host)).players[1].hits
 await tap(guest,'KeyJ')
 const after=await settled(host,guest)
 assert.equal(after.players[1].hits,before+1,'a tap shorter than a frame must land')
}
async function pausing(host,guest){
 await guest.click('#pause')
 for(const page of [host,guest])await until(page,()=>paused[1]&&!$('rest').hidden)
 const at=await host.evaluate(()=>s.time)
 await wait(200)
 assert.equal(await host.evaluate(()=>s.time),at)
 await guest.click('#resume')
 for(const page of [host,guest])await until(page,()=>!paused[1]&&$('rest').hidden)
}
async function knockout(host,guest){
 await setup(host,{players:[{x:440,hp:5},{x:520,hp:100}]})
 await wait(net.delay*2+net.jitter+150)
 // Remember when the guest first learns the result and when it first shows it.
 await guest.evaluate(()=>{drawn.length=0})
 await tap(guest,'KeyJ')
 for(const page of [host,guest])await until(page,()=>s.phase!=='fight')
 const early=await guest.evaluate(()=>drawn.some(d=>!d.outro&&d.phase==='fight'&&d.players.some(p=>p.hp<=0)))
 assert.equal(early,false,'only the host may show a knockout')
 const end=await settled(host,guest)
 assert.equal(end.winner,1)
 return end
}

async function main(){
 const server=http.createServer(serve)
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const browser=await chromium.launch()
 try{
  const context=await browser.newContext({viewport:{width:960,height:600}})
  await context.addInitScript(install,net)
  const errors=[],url='http://127.0.0.1:'+server.address().port+'/pvp.html'
  const open=async hash=>{
   const page=await context.newPage()
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(url+hash);return page
  }
  const host=await open('')
  await host.click('#host')
  await until(host,()=>!$('invite').hidden)
  const code=(await host.inputValue('#link')).split('#')[1]
  const guest=await open('#'+code)
  await guest.click('#join button')
  for(const page of [host,guest])await until(page,()=>online&&!$('pick').hidden)

  await host.click('#rules button:nth-child(1)')
  // Style and ready travel in separate packets. The order must survive.
  await guest.evaluate(()=>{$('styles').children[2].click();$('ready').click()})
  await until(host,()=>s.ready[1])
  assert.deepEqual((await truth(host)).styles,[0,2])
  await host.click('#ready')
  for(const page of [host,guest])await until(page,()=>s.phase==='fight'&&!s.wait)
  await wait(net.delay*2+100)

  const lag={guest:await median(guest,1),host:await median(host,0)}
  console.log(JSON.stringify({net,lag}))
  if(process.env.PVP_JS)return
  assert.ok(lag.guest.median.frames<=3,'guest input must be visible at once')
  assert.ok(lag.guest.worst.frames<=5)
  await settled(host,guest)

  await brawl(host,guest)
  await settled(host,guest)
  await pausing(host,guest)
  await rivalry(host,guest)

  // The clock decides the first round.
  await setup(host,{time:20,players:[{hp:50},{hp:60}]})
  for(const page of [host,guest])await until(page,()=>s.phase==='break')
  assert.equal((await settled(host,guest)).winner,1)
  const ids=await host.evaluate(()=>new Set(drawn.map(d=>d.event).filter(Boolean)).size)
  assert.ok(ids>2)
  assert.equal(await guest.evaluate(()=>plays),ids,'one sound per confirmed event')
  const clips=await guest.evaluate(()=>({n:clip.length,gap:(clip.at(-1).now-clip[0].now)/(clip.length-1)}))
  assert.ok(clips.n>20&&clips.gap>=45,JSON.stringify(clips))

  for(let i=0;i<2;i++){
   await ready(host,guest)
   const {phase,wins}=await knockout(host,guest)
   assert.equal(phase,i?'end':'break');assert.deepEqual(wins,[0,2+i])
  }
  await ready(host,guest)
  const rematch=await truth(guest)
  assert.deepEqual([rematch.wins,rematch.sets,rematch.round],[[0,0],[0,1],1])
  await guest.close({runBeforeUnload:false})
  assert.deepEqual(errors,[])
  console.log('PvP net OK')
 }finally{await browser.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
