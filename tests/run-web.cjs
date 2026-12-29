// The run through the yard on a phone screen: a friend's link, the ghost, the result, one press back to the start, the record kept.
const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),os=require('os'),http=require('http')
const root=path.join(__dirname,'..'),types={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2'},C=require('../brawl-course.js')
const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root))return r.writeHead(403).end();fs.readFile(f,(e,b)=>e?r.writeHead(404).end():r.writeHead(200,{'content-type':types[f.split('.').at(-1)]||'application/octet-stream'}).end(b))})
// A plain rival: straight from flag to flag in thirteen seconds.
const n=Math.round(13*6),log=[];for(let i=0;i<=n;i++)log.push(Math.round(332+(4902-332)*i/n),600)
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/index.html`,b=await chromium.launch(),out=process.env.SHOTS||fs.mkdtempSync(path.join(os.tmpdir(),'run-'))
 try{
  const p=await (await b.newContext({...devices['iPhone 13 landscape'],locale:'pl-PL',serviceWorkers:'block'})).newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack))
  await p.goto(url+'#'+C.pack({t:13,log},'Ola'));await p.waitForFunction(()=>s?.phase==='fight'&&!$('run').hidden)
  assert.match(await p.locator('#run').innerText(),/Ola: 13,00 s/);assert.equal(await p.evaluate(()=>location.hash),'','the link is used once')
  // The hands of the test: rings all the way.
  await p.evaluate(()=>{const {RIGHT,THROW,JUMP}=Brawl.bits,read=Pads.read;let far=0,still=0,n=0;window.auto=1;Pads.read=(...a)=>{const p=s?.players[0];if(!window.auto||!p||a[0]!=='me')return read(...a);n++;if(p.x<250)far=0;still=p.x>far+1?0:still+1;far=Math.max(far,p.x);return p.act?.k==='swing'?{b:p.act.spin>0&&p.act.ang>.9?RIGHT:THROW|RIGHT,a:null}:{b:RIGHT|THROW|(still>10&&n%12<6||p.ground>=0&&n%20<5?JUMP:0),a:null}}})
  await p.waitForFunction(()=>Course.on()&&Course.time()>3,null,{timeout:20000});await p.screenshot({path:path.join(out,'run-mid.png'),scale:'css'})
  assert.match(await p.locator('#run span').innerText(),/^[−+]\d+,\d\d s$/)
  await p.waitForSelector('#run nav:not([hidden])',{timeout:40000});await p.evaluate(()=>{window.auto=0});await p.screenshot({path:path.join(out,'run-end.png'),scale:'css'})
  const text=await p.locator('#run').innerText();assert.match(text,/Ola/);const kept=await p.evaluate(()=>store.get('run',null));assert.ok(kept.t>5&&kept.log.length>60)
  assert.ok((await p.evaluate(()=>store.get('tricks',[]))).includes('rings'))
  for(const id of ['#runAgain','#runSend']){const q=await p.locator(id).boundingBox();assert.ok(q.height>=44&&q.x>=0&&q.y>=0,id)}
  await p.tap('#runAgain');await p.waitForFunction(()=>s.players[0].x<330&&document.querySelector('#run nav').hidden,null,{timeout:1000})
  // Sending makes a link the game itself accepts.
  await p.evaluate(()=>{navigator.share=async o=>{window.sent=o}});await p.evaluate(()=>$('runSend').onclick());const sent=await p.evaluate(()=>window.sent);assert.equal(C.unpack(new URL(sent.url).hash).t,kept.t)
  // A spoiled link opens the ordinary menu.
  await p.goto('about:blank');await p.goto(url+'#bieg=1300.Ola.AAAA');await p.waitForSelector('#tale');assert.equal(await p.evaluate(()=>!!s),false)
  assert.deepEqual(errors,[]);console.log('Bieg w przeglądarce OK',text.replace(/\n/g,' | '))
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
