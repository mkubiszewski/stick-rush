// What reaches the speakers, rendered without speakers: sides, materials, overtones for a small speaker, no clipping.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright')
const root=path.join(__dirname,'..'),code=fs.readFileSync(path.join(root,'brawl-sound.js'),'utf8')
// One fresh page of sound per question. `what` gets the module and may call it several times.
async function render(page,what,secs=1){
 return page.evaluate(async([code,what,secs])=>{
  const off=new OfflineAudioContext(2,48000*secs,48000);Object.defineProperty(off,'state',{value:'running'});off.resume=()=>{};off.createMediaElementSource=()=>off.createGain()
  window.AudioContext=function(){return off};window.Audio=function(){return {play:()=>Promise.resolve(),pause(){}}};window.fetch=()=>Promise.reject();localStorage.clear()
  const B=new Function(code.replace('const BrawlSound=','return ')+'')();B.unlock();new Function('B',what)(B)
  const b=await off.startRendering(),[l,r]=[0,1].map(i=>b.getChannelData(i)),sum=a=>Math.sqrt(a.reduce((v,x)=>v+x*x,0)/a.length)
  // Share of the energy above a frequency, from a plain first order filter.
  const above=hz=>{let y=0,p=0,e=0,all=0;const k=1/(1+2*Math.PI*hz/48000);for(const x of l){y=k*(y+x-p);p=x;e+=y*y;all+=x*x}return e/(all||1)}
  let cross=0,n=0;for(let i=1;i<l.length;i++){if(Math.abs(l[i])>1e-4)n++;if(l[i]*l[i-1]<0&&Math.abs(l[i])>1e-4)cross++}
  return {l:sum(l),r:sum(r),peak:Math.max(...[l,r].map(a=>a.reduce((m,x)=>Math.max(m,Math.abs(x)),0))),bright:cross/(n||1),high:above(200),small:sum(l)*Math.sqrt(above(400))}
 },[code,what,secs])
}
(async()=>{
 const browser=await chromium.launch(),page=await browser.newPage();await page.route('http://sound.test/',r=>r.fulfill({contentType:'text/html',body:'<p>'}));await page.goto('http://sound.test/')
 const S=(floor,more='')=>`B.frame({phase:'fight',roster:[{}],players:[]},0,640,'${floor}');${more}`
 const left=await render(page,S('wood',"B.event({t:'thud',x:100})")),right=await render(page,S('wood',"B.event({t:'thud',x:1180})"))
 assert.ok(left.l>left.r*1.5&&right.r>right.l*1.5,'a blow is heard where it fell')
 const land={};for(const f of ['wood','stone','metal','grass','snow'])land[f]=await render(page,S(f,"B.event({t:'land',a:0,x:640})"),.5)
 for(const f in land)assert.ok(land[f].l>.0005,f+' is heard');assert.ok(land.grass.bright>land.wood.bright*1.2,'grass is brighter than wood '+land.grass.bright+' '+land.wood.bright)
 assert.ok(new Set(Object.values(land).map(q=>q.bright.toFixed(3))).size>=4,'materials differ')
 const bass=await render(page,S('wood',"B.event({t:'fall',x:0})"));assert.ok(bass.high>.08,'a small speaker still has something to play '+bass.high)
 const loud=await render(page,S('wood',"for(const t of ['hit','splat','clash','boom','slam'])B.event({t,w:3,k:'hook',x:0,a:0,b:0,r:200})"));assert.ok(loud.peak<=1.02,'no clipping '+loud.peak)
 // The scarf sings while it carries somebody and is silent when it hangs.
 const rope=k=>`const s={phase:'fight',roster:[{}],players:[{id:0,hp:9,max:9,ground:-1,vx:0,vy:0,act:${k}}]};for(let i=0;i<9;i++)B.frame(s,0,640,'wood')`
 const slack=await render(page,rope('null')),taut=await render(page,rope("{k:'swing',spin:.1,len:140}"));assert.ok(taut.l>slack.l*4+.001,'the scarf under tension '+taut.l+' '+slack.l)
 // A win has the voice of the winner; the six do not share it.
 const own=[];for(let i=0;i<6;i++)own.push(await render(page,`window.setTimeout=f=>f();B.cast([${i}]);const s={phase:'fight',roster:[{}],players:[]};B.frame(s,0,640,'wood');s.phase='outro';s.won=[0];B.frame(s,0,640,'wood')`))
 assert.ok(own.every(q=>q.l>.002)&&new Set(own.map(q=>q.bright.toFixed(4))).size===6,'six themes '+own.map(q=>q.bright))
 // A hit, a block and a parry are told apart without looking, also through a speaker that plays nothing below 400 Hz.
 const kinds={};for(const [k,e] of Object.entries({trafienie:"{t:'hit',w:2,n:9,k:'hook',x:640,a:0,b:0}",mocne:"{t:'hit',w:3,n:18,k:'axe',big:1,x:640,a:0,b:0}",blok:"{t:'block',x:640,a:0}",parada:"{t:'parry',x:640,a:0}"}))kinds[k]=await render(page,S('wood',`B.event(${e})`),.6)
 const gap=(a,b)=>Math.abs(Math.log2((kinds[a].bright+.001)/(kinds[b].bright+.001)))+Math.abs(Math.log2(kinds[a].l/kinds[b].l))
 const gaps=[['trafienie','blok'],['trafienie','parada'],['blok','parada'],['trafienie','mocne']].map(([a,b])=>[a+'/'+b,+gap(a,b).toFixed(2)]);assert.ok(gaps.every(q=>q[1]>.3),'told apart '+JSON.stringify(gaps))
 for(const k in kinds)assert.ok(kinds[k].small>.0008,k+' survives a phone speaker '+kinds[k].small)
 // The same event ten times is never ten copies.
 for(const t of ['block','parry','land','dash','lash']){const r=[];for(let i=0;i<5;i++)r.push((await render(page,S('stone',`B.event({t:'${t}',a:0,x:640})`),.4)).bright);assert.ok(new Set(r.map(v=>v.toFixed(4))).size>=4,t+' varies '+r)}
 // A second of the thickest fight there is: many events on every tenth of a second.
 const storm=await render(page,S('stone',"const O=window.AudioContext;for(const t of ['hit','block','parry','clash','splat','slam','ko','finish','counter','burst','fury','boom','crack','lash'])B.event({t,w:3,n:1,k:'hook',x:640,a:0,b:0,r:200})"));assert.ok(storm.peak<=1.02,'no clipping in a storm '+storm.peak)
 console.log('odróżnialność',JSON.stringify(gaps),'szczyt w nawale',storm.peak.toFixed(2),'mały głośnik',Object.entries(kinds).map(([k,q])=>k+' '+(q.small/q.l*100).toFixed(0)+'%').join(' '))
 await browser.close();console.log('Dźwięk OK · strony, 5 podłoży, przestery, napięcie szarfy, 6 motywów')
})().catch(e=>{console.error(e);process.exit(1)})
