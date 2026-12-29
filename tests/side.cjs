// Side stories played with keys only: a normal run, an idle one and two players. One story: node tests/side.cjs s4
const {start,B}=require('./play.cjs'),assert=require('node:assert/strict'),b=B.bits,only=process.argv[2]
const quiet=f=>{const log=console.log,out=[];console.log=(...a)=>out.push(a.join(' '));try{f()}finally{console.log=log}return out.join('\n')}
const old=(id,o)=>{const r=require('./bots/'+id+'.cjs')(start,b,o);assert.notEqual(r.at,id,id+' did not end')}
const env=(id,o)=>{process.env.RUN=Object.entries({quiet:1,...o}).map(e=>e.join('=')).join(' ');const out=quiet(()=>require('./bots/'+id+'.cjs')());assert.ok(/end at (?!s\d)/.test(out),id+' did not end: '+out.slice(-300))}
const run=(id,o)=>{const r=require('./bots/'+id+'.cjs').run(o);assert.ok(r,id)}
const ways={s1:old,s2:old,s3:env,s4:env,s5:run,s6:run,s7:old}
for(const [id,f] of Object.entries(ways))if(!only||only===id)for(const o of [{},id==='s3'||id==='s4'?{idle:1}:{idle:2400},{players:2}]){f(id,o);console.log(id,JSON.stringify(o),'ok')}
