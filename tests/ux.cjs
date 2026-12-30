// What a hand and an eye meet: how many taps, which screens, which colours, which clock, what a phone call does. Emulation, not a device.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const root=path.join(__dirname,'..'),types={html:'text/html',css:'text/css',js:'text/javascript'},errors=[]
const server=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split(/[?#]/)[0]),(e,b)=>{r.writeHead(e?404:200,{'content-type':types[q.url.split(/[?#]/)[0].split('.').pop()]||'application/octet-stream'});r.end(b)}))
const open=async(browser,url,w,h,init)=>{const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'pl-PL'});if(init)await c.addInitScript(init);const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.waitForFunction(()=>window.booted);return p}
// The shortest way to everything, tap by tap, from a cold menu.
async function taps(browser,url){
 const roads={kampania:[1,['#tale'],()=>!!s?.saga],sparing:[2,['#versus','#quick'],()=>s&&!s.saga],zaproszenie:[3,['#versus','#friend','#online'],()=>!document.querySelector('#roomBox').hidden]},out={}
 await Promise.all(Object.entries(roads).map(async([name,[most,way,done]])=>{const p=await open(browser,url,844,390);let n=0;for(const q of way){if(await p.evaluate(done))break;if(!await p.isVisible(q))break;await p.tap(q);n++;await p.waitForTimeout(250)}
  const ok=await p.waitForFunction(done,null,{timeout:4000}).then(()=>1,()=>0);out[name]=ok?n:`${n}, i jeszcze: `+await p.evaluate(()=>screen);assert.ok(ok&&n<=most,name+' '+out[name]);await p.context().close()}))
 return out
}
// Every shape a phone or a tablet has: nothing sticks out, nothing scrolls sideways, every main button can be reached.
async function shapes(browser,url){
 const saved=`localStorage['brawl.world']=localStorage['brawl.world']||JSON.stringify({v:3,world:{v:3,at:'ch1',beat:'lot',f:{},hab:{},done:[],ends:[],hp:0,falls:0,tries:0,clock:0,back:null},cards:[[]]})`
 const all=[[568,320],[667,375],[844,390],[932,430],[1024,768],[1180,820],[320,568],[390,844],[430,932],[768,1024]],bad=[]
 await Promise.all([0,1].map(async k=>{for(const [w,h] of all.filter((_,i)=>i%2===k)){const p=await open(browser,url,w,h,saved)
  for(const name of ['front','world','home','pick','settings','road','tour','book']){const out=await p.evaluate(name=>{if(!document.getElementById(name))return ['brak '+name];name==='tour'?openTour():show(name);const el=document.getElementById(name),r=[];if(document.documentElement.scrollWidth>innerWidth+1)r.push('przewija w bok')
   for(const b of el.querySelectorAll('button')){if(!b.offsetParent)continue;const q=b.getBoundingClientRect();if(q.left<-1||q.right>innerWidth+1)r.push(b.id+' poza bokiem');let up=b.parentElement,scroll=false;for(;up;up=up.parentElement)if(up.scrollHeight>up.clientHeight+1&&/auto|scroll/.test(getComputedStyle(up).overflowY))scroll=true;if(!scroll&&(q.bottom>innerHeight+1||q.top<-1))r.push(b.id+' poza krawędzią '+Math.round(q.bottom));if(Math.min(q.width,q.height)<30)r.push(b.id+' mały '+Math.round(Math.min(q.width,q.height)))}return r},name)
   for(const o of out)bad.push(`${w}x${h} ${name}: ${o}`)}
  await p.context().close()}}))
 return bad
}
// The two sides under the three kinds of colour blindness (Viénot 1999, linear light), as a difference in CIE Lab.
function colours(list){
 const see={protan:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],deutan:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]],tritan:[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.3039]]}
 const rgb=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),turn=(m,c)=>m.map(r=>Math.max(0,Math.min(1,r[0]*c[0]+r[1]*c[1]+r[2]*c[2])))
 const lab=c=>{const f=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,[x,y,z]=[[.4124,.3576,.1805,.95047],[.2126,.7152,.0722,1],[.0193,.1192,.9505,1.08883]].map(m=>f((m[0]*c[0]+m[1]*c[1]+m[2]*c[2])/m[3]));return [116*y-16,500*(x-y),200*(y-z)]}
 const far=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i])),out={};for(const k in see){let least=1e9,two=0;list.forEach((a,i)=>list.forEach((b,j)=>{if(i<j){const d=far(turn(see[k],rgb(a)),turn(see[k],rgb(b)));least=Math.min(least,d);if(i+j===1)two=d}}));out[k]=[Math.round(two),Math.round(least)]}return out
}
// The same second of keys on a screen of 60, 120 and 90 Hz and on a stuttering one: the same number of steps, the same fight.
async function clock(browser,url){
 const run=async gaps=>{const p=await open(browser,url,844,390,()=>{window.pump=null;window.requestAnimationFrame=f=>{window.pump=f;return 1}})
  const r=await p.evaluate(gaps=>{let now=1e6;pump(now);show(null);mode='duel';s=Brawl.create({roster:[{name:'A'},{name:'B'}],mode:'duel',goal:3,seed:9,arena:0});while(s.phase!=='fight')Brawl.step(s,{});BrawlView.draw=()=>{};const from=s.tick,keys=['KeyD','KeyJ','Space','KeyK','KeyL'];let spent=0,i=0,next=0
   // A key goes down on a given tick, not on a given picture.
   const real=Brawl.step;let n=0;Brawl.step=(q,input)=>{if(q===s){const b=1<<(Math.floor(n/9)%6);n++;return real(q,{0:{b:n%9<5?b:0},1:{b:n%14<6?b:0}})}return real(q,input)}
   while(n<600&&i<20000){const g=gaps[i++%gaps.length];now+=g;spent+=g;pump(now)}Brawl.step=real
   return {steps:n,ms:Math.round(spent),world:null,tick:s.tick-from,sum:JSON.stringify(s.players.map(q=>[q.x,q.y,q.hp,q.rage]))}},gaps);await p.context().close();return r}
 const list=await Promise.all([[1000/60],[1000/120],[1000/90],[8,8,8,42,9,25]].map(run));return list
}
// A call comes in: the page is hidden in the middle of a fight. The fight waits, the music is quiet, and coming back finds everything as it was.
async function call(browser,url){
 const p=await open(browser,url,844,390,()=>{window.away=false;Object.defineProperty(document,'hidden',{get:()=>window.away});Object.defineProperty(document,'visibilityState',{get:()=>window.away?'hidden':'visible'})})
 const turn=v=>p.evaluate(v=>{window.away=v;document.dispatchEvent(new Event('visibilitychange'))},v)
 await p.tap('#versus');if(await p.isVisible('#quick'))await p.tap('#quick');await p.waitForFunction(()=>s?.phase==='fight',null,{timeout:15000});const was=await p.evaluate(()=>{const t=s.tick;window.away=true;document.dispatchEvent(new Event('visibilitychange'));return [t,s.players[0].hp]})
 await p.waitForTimeout(1500);const after=await p.evaluate(()=>[s.tick,screen,paused]);assert.ok(after[0]-was[0]<=2&&after[2],'the fight waits '+[was,after]);await turn(false);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>paused),true,'nothing starts by itself')
 await p.tap('#resume');await p.waitForFunction(t=>s.tick>t+20,was[0]);await p.context().close()
 // The same in the story, then the page is thrown out of memory altogether.
 const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,locale:'pl-PL'}),a=await c.newPage();a.on('pageerror',e=>errors.push(e.message));await a.goto(url);await a.waitForFunction(()=>window.booted);await a.tap('#tale');if(await a.isVisible('#solo'))await a.tap('#solo');await a.waitForFunction(()=>s?.saga)
 await a.evaluate(()=>{s.world.at='ch2';s.world.beat=Object.keys(Saga.tales.ch2.beats)[0];s.world.done=['ch1'];keep()});await a.close();const b=await c.newPage();await b.goto(url);await b.waitForFunction(()=>window.booted);let n=0;await b.tap('#tale');n++;if(!await b.evaluate(()=>!!s?.saga)&&await b.isVisible('#solo')){await b.tap('#solo');n++}
 await b.waitForFunction(()=>s?.world?.at==='ch2',null,{timeout:8000}).catch(async()=>{throw Error('no way back into the story: '+await b.evaluate(()=>[screen,s?.world?.at,(localStorage['brawl.world']||'').slice(0,200)].join(' | ')))});await c.close();return n
}
// Back always leads one step up and never out of a game by accident.
async function back(browser,url){
 const p=await open(browser,url,844,390),at=()=>p.evaluate(()=>screen),out=[];for(const [from,b] of [['settings','#settingsBack'],['tour','#tourBack'],['road','#roadBack'],['book','#bookBack'],['home','#homeBack'],['world','#world .back']]){await p.evaluate(()=>show('front'));await p.evaluate(f=>show(f),from);if(!await p.isVisible(b)){out.push(from+' brak wstecz');continue}await p.tap(b);await p.waitForTimeout(80);if(await at()===from)out.push(from+' stoi')}
 await p.context().close();return out
}
;(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port+'/index.html',browser=await chromium.launch()
 try{
  const n=await taps(browser,url);console.log('dotknięcia',JSON.stringify(n))
  const list=await clock(browser,url);console.log('zegar',list.map(q=>q.steps+' kroków w '+q.ms+' ms').join(' · '));assert.ok(list.every(q=>q.sum===list[0].sum),'the same fight on every screen')
  assert.ok(Math.abs(list[1].ms-list[0].ms)<40,'the same speed')
  const src=fs.readFileSync(path.join(root,'brawl-view.js'),'utf8').match(/colors=\[([^\]]+)\]/)[1].match(/#\w{6}/g),c=colours(src);console.log('kolory stron (dwie strony, najbliższe z czterech; różnica Lab)',JSON.stringify(c));assert.ok(Object.values(c).every(q=>q[0]>=25),'the two sides differ for everybody')
  const [again,b,bad]=await Promise.all([call(browser,url),back(browser,url),shapes(browser,url)]);console.log('wznowienie kampanii, dotknięć:',again);assert.equal(again,1)
  for(const q of bad)console.log(q);assert.deepEqual(b,[]);assert.deepEqual(bad,[]);assert.deepEqual(errors,[]);console.log('Wygoda OK · dotknięcia, 10 ekranów, kolory, zegar 60/90/120 Hz, przerwanie, powrót')
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
