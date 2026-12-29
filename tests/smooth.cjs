// A device that cannot keep up gets a softer picture. That change must not itself stop the fight: the place painted once is never painted again for it.
// GAME_ROOT=<another checkout> measures that version instead.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),http=require('http')
const root=process.env.GAME_ROOT||path.join(__dirname,'..'),types={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2'}
const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.writeHead(404).end();r.writeHead(200,{'content-type':types[f.split('.').at(-1)]||'application/octet-stream'}).end(fs.readFileSync(f))})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true,locale:'pl-PL',serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto(`http://127.0.0.1:${server.address().port}/index.html?pvp`);await p.waitForTimeout(500);await p.evaluate(()=>$('quick').click());await p.waitForFunction(()=>s?.phase==='fight')
  const m=await p.evaluate(()=>{
   s.map=Arenas.maps.findIndex(m=>m.name==='Dojo');s.blocks=Arenas.maps[s.map].solids.map(()=>1);paused=true
   // Every frame seems 30 ms late. The real clock is kept aside to see what each one costs.
   const real=performance.now.bind(performance),make=document.createElement.bind(document);let t=real(),sheets=0;performance.now=()=>t;document.createElement=k=>{if(k==='canvas')sheets++;return make(k)}
   const cv=document.getElementById('scene'),at=()=>cv.width/innerWidth;for(let i=0;i<5;i++){t+=10;BrawlView.draw(s,0)}
   const cost=[],drops=[];sheets=0;let was=at();const from=was
   for(let i=0;i<460;i++){t+=30;const a=real();BrawlView.draw(s,0);const ms=real()-a;cost.push(ms);if(at()!==was){drops.push({at:i,phase:s.phase,ms:Math.round(ms),sheets});sheets=0;was=at()}}
   document.createElement=make;performance.now=real;paused=false;cost.sort((a,b)=>a-b)
   return {from,to:was,drops,median:Math.round(cost[cost.length>>1])}})
  console.log(JSON.stringify(m));assert.deepEqual(errors,[])
  assert.ok(m.to<m.from,'a slow device must get a softer picture')
  for(const d of m.drops)assert.equal(d.sheets,0,`the place is painted again in the middle of a fight (${d.ms} ms)`)
  console.log('OK a softer picture costs no stop')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
