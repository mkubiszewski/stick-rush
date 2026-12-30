// The whole campaign on one save, with keys only. ROUTE=kind|rough|hands|explore  FROM=ch1 TO=ch9  SAVE=1 reloads the save between chapters.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{start,B,S}=require('./play.cjs'),b=B.bits
// Every remark said over the play has to stay long enough to be read: 26 letters a second is already a rush.
const words={n:0,lost:[],last:null}
{const real=B.step;B.step=(s,i)=>{
 const r=real(s,i),q=s.saga?.say,x=q&&S.lines(s,q.k)?.[q.i]?.[1],w=words.last,id=q&&q.k+q.i
 if(w&&w.id!==id){words.n++;if(w.len>12&&!w.x.endsWith(' —')&&w.len/w.t*60>26)words.lost.push(w.id+' '+(w.t/60).toFixed(1)+' s');words.last=null}
 if(x){words.last??={id,x,len:x.length,t:0};words.last.t++}
 return r}}
const E=process.env,route=E.ROUTE||'kind',from=E.FROM||'ch1',to=E.TO||'ch9',peace=route==='kind'
let g=start(from,{seed:+(E.SEED||3),text:route==='explore'?'all':'skip',players:+(E.PLAYERS||1),grade:E.GRADE,done:from==='ch1'?[]:['ch1'],f:JSON.parse(E.F||'{}')})
const shim=()=>g,say=console.log;let times={}
const bots={
 ch1:f=>f({start:shim}),ch2:f=>f({start:shim}),ch3:f=>f(shim,b,{mode:peace?'peace':'play',wed:E.WED}),
 ch4:f=>{E.RUN=[peace&&'peace=1',route==='rough'&&'nocatch=1'].filter(Boolean).join(' ');f({start:shim})},
 ch5:f=>f({start:shim,quiet:1,mode:peace?'peace':'fight'}),
 ch6:f=>f.drive(g,{mode:peace?'peace':'fight'}),
 ch7:f=>f({start:shim,b}),
 ch8:f=>f.drive(g,60000,peace?{peace:1}:{}),
 ch9:f=>{Object.assign(E,{KL:route==='rough'?'none':route==='hands'?'tap':'hold',HANDS:route==='rough'?'none':'hold',SIDE:E.SIDE||(peace?'stone':'bridge')});f({start:shim,b})}
}
function cards(){let n=0;while(g.s.phase==='cards'&&n++<3000){if(g.s.picks[0])B.choose?.(g.s,g.s.picks[0].id,0);g.step()}}
function reload(){const w=JSON.parse(JSON.stringify(g.s.world)),c=g.s.roster[0].cards;assert.ok(S.sound({v:3,world:w,cards:g.s.roster.map(r=>r.cards)}),'save');g=start(w.at,{...w,text:'skip',cards:c,seed:g.ticks,players:g.s.roster.length});Object.assign(g.s.world,w)}
for(const id of Object.keys(bots)){
 if(+id[2]<+from[2]||+id[2]>+to[2]||!fs.existsSync(path.join(__dirname,'bots',id+'.cjs')))continue
 assert.equal(g.s.world.at,id,'expected '+id);const t0=g.ticks,log=[];console.log=(...a)=>log.push(a.join(' '))
 try{bots[id](require('./bots/'+id+'.cjs'))}catch(e){log.push(e.message+' phase '+g.s.phase+' x '+g.p?.x+' y '+g.p?.y+' veil '+JSON.stringify(g.s.saga.veil)+' picks '+g.s.picks.length+' '+JSON.stringify(g.s.talk||0).slice(0,200))}
 console.log=say;if(E.V)say(id)
 for(let i=0;i<900&&g.s.world.at===id&&g.s.phase!=='end';i++)g.step()
 cards();times[id]=((g.ticks-t0)/3600).toFixed(1)
 const ok=g.s.world.done.includes(id)||g.s.phase==='end';if(!ok||E.V)say(log.join('\n').slice(-1800))
 assert.ok(ok,id+' not finished, stands at '+g.beat);g.sane();if(E.SAVE&&g.s.phase!=='end')reload()
}
say('route',route,'ok',JSON.stringify(times),'ending',g.s.ending||'-','falls',g.s.world.falls,JSON.stringify(g.s.world.f),'cards',g.s.roster[0].cards.length)
say('remarks',words.n,'gone before read',words.lost.length);if(E.V)say(words.lost.join('\n'));if(from==='ch1'&&to==='ch9')assert.ok(words.lost.length<words.n*.05,'remarks vanish before they can be read: '+words.lost.slice(0,9).join(', '))
