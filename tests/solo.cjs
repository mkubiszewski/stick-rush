// The school with real keys, the tournament ladder, settings and a damaged save.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright'),root=path.join(__dirname,'..')
const types={html:'text/html',css:'text/css',js:'text/javascript'}
const server=http.createServer((q,r)=>{const f=q.url.split('?')[0];fs.readFile(path.join(root,f),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[f.split('.').pop()]||'application/octet-stream'});r.end(b)})})
const errors=[]
async function open(browser,url,seed,viewport={width:1000,height:560}){
 const c=await browser.newContext({locale:'pl-PL',viewport,serviceWorkers:'block'})
 if(seed)await c.addInitScript(seed)
 const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack));await p.goto(url);return p
}
// Waits with the game's own clock, so a slow machine does not change the rhythm.
const till=(p,n)=>p.evaluate(n=>new Promise(ok=>{const end=s.tick+n,f=()=>s.tick>=end?ok():setTimeout(f,4);f()}),n)
// A string of keys in the rhythm of the game: every press is a real key event, sent on its own tick, however busy the machine is. It begins when the feet are on the floor.
const beat=(p,list)=>p.evaluate(list=>new Promise(ok=>{let at=s.tick,i=0;const key=(type,code)=>dispatchEvent(new KeyboardEvent(type,{code,bubbles:true})),up=[]
 const f=()=>{if(!i&&s.players[0].ground<0){at=s.tick+1;return setTimeout(f,2)}
  while(up.length&&s.tick>=up[0][1])key('keyup',up.shift()[0]);if(i<list.length&&s.tick>=at){const [code,n=0]=list[i++];key('keydown',code);up.push([code,s.tick+3]);at=s.tick+n}
  i<list.length||up.length?setTimeout(f,2):ok()};f()}),list)
async function school(browser,url){
 // A small window: without a graphics card a big one drops frames and the key rhythm with them.
 const p=await open(browser,url+'?szkola',null,{width:640,height:360}),tap=async(k,n=0)=>{await p.keyboard.press(k);if(n)await till(p,n)}
 await p.waitForFunction(()=>s?.phase==='fight')
 const near=gap=>p.evaluate(gap=>{const [a,b]=s.players;for(const q of [a,b])Object.assign(q,{stun:0,down:0,act:null,inv:0,vx:0,vy:0,y:599,hp:q.max,str:'',held:-1,kd:0,grab:0,silk:0});a.x=500;b.x=500+gap;a.f=1;b.f=-1},gap)
 const hold=async(n,...k)=>{for(const q of k)await p.keyboard.down(q);await till(p,n);for(const q of k.reverse())await p.keyboard.up(q)}
 const steps=[
  async()=>{await tap('KeyE')},async()=>{await tap('KeyE');await p.waitForFunction(()=>s.players[1].stun>6&&s.players[1].x-s.players[0].x<80);await tap('KeyJ',6);await tap('KeyJ')},async()=>hold(52,'KeyE'),async()=>hold(70,'KeyW','KeyE'),
  ()=>beat(p,[['KeyJ',12],['KeyJ',12],['KeyJ']]),()=>beat(p,[['KeyJ',12],['KeyJ',12],['KeyK']]),
  ()=>beat(p,[['KeyK',26],['KeyL',12],['KeyJ',8],['KeyJ']]),()=>beat(p,[['Space',12],['KeyK']]),async()=>{await tap('KeyE')},
  async()=>{await p.waitForFunction(()=>s.players[1].warn>0);await p.waitForFunction(()=>s.players[1].act?.k==='launch'&&s.players[1].act.age>=1&&s.players[1].act.age<7);await tap('KeyL')},async()=>{await p.waitForFunction(()=>s.players[1].warn>0);await p.waitForFunction(()=>s.players[1].act?.k==='launch'&&s.players[1].act.age>=1&&s.players[1].act.age<7);await tap('KeyL');await p.waitForFunction(()=>s.players[0].ripe>0&&!s.freeze);await tap('KeyJ')},
  async()=>{await p.waitForFunction(()=>s.players[0].stun>0&&Brawl.escape(s.players[0])===Brawl.bits.JUMP);await tap('Space')},async()=>{await tap('KeyU')},
  async()=>{await p.waitForFunction(()=>s.players[0].stun>4&&!s.freeze);await tap('KeyU')}
 ]
 for(let i=0;i<steps.length;i++){
  // The lesson about pulling and hitting is not passed by hitting alone.
  if(i===1){await till(p,115);await near(52);for(let n=0;n<3;n++)await tap('KeyJ',14);assert.deepEqual(await p.evaluate(()=>[Solo.at(),Solo.passed()]),[1,false],'a bare hit does not pass lesson 2')}
  let ok=false
  for(let n=0;n<6&&!ok;n++){await near(i===7?20:i<3?190:i===3?380:52);await steps[i]();ok=await p.waitForFunction(i=>Solo.at()>i||Solo.passed()||Solo.at()<0,i,{timeout:2600}).then(()=>true,()=>false)}
  assert.ok(ok,'lesson '+(i+1));if(i<steps.length-1)await p.waitForFunction(i=>Solo.at()>i,i)
 }
 await p.waitForSelector('#home:not([hidden])');assert.equal(await p.evaluate(()=>store.get('school',0)),1);await p.context().close()
}
async function tour(browser,url){
 const p=await open(browser,url+'?turniej')
 assert.equal(await p.locator('.rival:not([disabled])').count(),1)
 await p.click('#tourWho');await p.click('.fighter:nth-child(2)');await p.click('.rival')
 assert.deepEqual(await p.evaluate(()=>[s.roster[0].fighter,Arenas.maps[s.map].name,s.goal]),[1,'Dojo',2])
 const end=who=>p.evaluate(w=>{s.phase='fight';s.kind='ko';s.roster[w].wins=1;s.players[1-w].dead=true;s.freeze=0},who)
 await end(1);await p.waitForSelector('#end:not([hidden])');assert.ok(!await p.isVisible('#nextRival'));assert.equal((await p.evaluate(()=>store.get('tour',[]))).length,0)
 await p.click('#again');await p.waitForFunction(()=>s.round===1);await end(0);await p.waitForSelector('#nextRival:not([hidden])')
 assert.deepEqual(await p.evaluate(()=>store.get('tour',[])),[2])
 await p.click('#nextRival');await p.waitForFunction(()=>s.roster[1].name==='Kaptur');await p.keyboard.press('KeyP');await p.click('#pause [data-go=settings]')
 await p.fill('#volMusic','35');await p.click('#settingsBack');await p.waitForSelector('#pause:not([hidden])')
 assert.equal(await p.evaluate(()=>store.get('volume').music),.35)
 await p.click('#quit');await p.waitForSelector('#tour:not([hidden])');assert.equal(await p.locator('.rival:not([disabled])').count(),2)
 await p.click('#tourBack');await p.click('#friend');await p.click('#local');assert.equal(await p.evaluate(()=>[climb,mode].join()),'-1,duel');await p.context().close()
}
// A broken save falls back to the spare copy, and a broken pair to a new story. Nothing crashes.
async function saves(browser,url){
 const Saga=require('../saga.js'),good={v:3,world:{...Saga.fresh(),at:'ch2',done:['ch1'],f:{door:1}},cards:[[1]]},old={v:2,world:{at:'miasto',f:{prolog:1},coins:5,xp:1,lvl:4,hp:20,lit:[],clock:9,trips:2},cards:[[1]]}
 for(const bad of ['{"v":3,"world":{"at":"nigdzie"}}','"x"']){
  const p=await open(browser,url+'?swiat',`localStorage['brawl.world']=${JSON.stringify(bad)};localStorage['brawl.world.spare']=${JSON.stringify(JSON.stringify(good))}`)
  assert.equal(await p.textContent('#solo'),'Graj dalej');await p.click('#solo');await p.waitForFunction(()=>s?.world?.at==='ch2');assert.deepEqual(await p.evaluate(()=>[s.world.f.door,s.roster[0].cards.length]),[1,1]);await p.context().close()
 }
 // A save of the campaign that used to be here is kept aside, and the new story starts.
 const o=await open(browser,url+'?swiat',`localStorage['brawl.world']??=${JSON.stringify(JSON.stringify(old))}`)
 assert.equal(await o.textContent('#solo'),'Zacznij historię');assert.equal(await o.evaluate(()=>store.get('world.old',{}).world.at),'miasto');await o.context().close()
 const p=await open(browser,url+'?swiat',`localStorage['brawl.world']='{{'`);assert.equal(await p.textContent('#solo'),'Zacznij historię');await p.click('#solo');await p.waitForFunction(()=>s?.saga);await p.context().close()
}
server.listen(0,'127.0.0.1',async()=>{
 const url='http://127.0.0.1:'+server.address().port+'/index.html',browser=await chromium.launch()
 try{const parts={school,tour,saves},pick=process.argv[2];await Promise.all(Object.keys(parts).filter(k=>!pick||k===pick).map(k=>parts[k](browser,url)));assert.deepEqual(errors,[]);console.log('Solo OK · 14 lekcji, turniej, ustawienia, uszkodzony zapis')}
 catch(e){console.error(e,errors);process.exitCode=1}
 await browser.close();server.close()
})
