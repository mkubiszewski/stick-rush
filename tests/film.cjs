// Contact sheet of a played run. node tests/film.cjs run.cjs out.jpg [--every 240] [--from 0] [--to 99999] [--max 24] [--w 1280 --h 720] [--cols 4] [--touch] [--lead 16: frames drawn before a picture] [--en] [--port 8123]
// run.cjs exports ({start,b})=>{...}: it starts chapters with start() from play.cjs and plays them. The page needs a local server in the repository root.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{start,B}=require('./play.cjs')
const [,,run,out,...rest]=process.argv,o={every:240,from:0,to:99999,max:24,w:1280,h:720,cols:4,port:8123};for(let i=0;i<rest.length;i++){const k=rest[i].slice(2);o[k]=/^\d+$/.test(rest[i+1])?+rest[++i]:1}
const real=B.step,shots=[];let n=0,roll=[]
B.step=(s,...a)=>{const r=real(s,...a);n++;if(n>=o.from&&n<=o.to&&shots.length<o.max){const k=(n-o.from)%o.every;if(k>=o.every-(o.lead||16)||!k&&n>o.from)roll.push(JSON.stringify(s));if(!k&&n>o.from){shots.push({n,map:require('../brawl-maps.js').maps[s.map].id,at:s.world?.at,k:s.saga?.b?.k,roll});roll=[]}}return r}
try{require(path.resolve(run))({start,b:B.bits,B})}catch(e){console.log('run stopped:',e.message)}
B.step=real;console.log(n,'ticks,',shots.length,'shots')
;(async()=>{
 const br=await chromium.launch(),c=await br.newContext({viewport:{width:o.w,height:o.h},hasTouch:!!o.touch,isMobile:!!o.touch,locale:o.en?'en-GB':'pl-PL',serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.split('\n').slice(0,3).join(' | ')))
 await c.addInitScript(()=>{let now=0,q=[];performance.now=()=>now;window.requestAnimationFrame=f=>q.push(f);window.tickMs=ms=>{now+=ms;const l=q;q=[];for(const f of l)f(now)}})
 await p.goto(`http://127.0.0.1:${o.port}/`);await p.waitForTimeout(400)
 await p.evaluate(()=>{for(let i=0;i<3;i++)tickMs(17);openLobby(false,'solo');$('start').click();for(let i=0;i<5;i++)tickMs(17);tick=()=>{}})
 const small=[]
 for(const q of shots){await p.evaluate(({roll,map})=>{for(const j of roll){s=JSON.parse(j);if(map)s.map=Arenas.maps.findIndex(m=>m.id===map);count++;BrawlView.update(smooth(s));tickMs(17)}},q);small.push([`${q.at}.${q.k} ${q.n}`,(await p.screenshot({type:'jpeg',quality:80})).toString('base64')])}
 const v=await br.newPage({viewport:{width:1920,height:400}});await v.setContent(`<body style="margin:0;background:#222;color:#fff;font:16px sans-serif;display:grid;grid-template-columns:repeat(${o.cols},1fr);gap:4px">`+small.map(([t,d])=>`<div>${t}<br><img style="width:100%" src="data:image/jpeg;base64,${d}"></div>`).join(''));await v.screenshot({path:out,type:'jpeg',quality:82,fullPage:true});await br.close()
})()
