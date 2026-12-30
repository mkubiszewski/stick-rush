// Half of the round trip in each direction, a third of it more at worst. window.mute loses everything this page sends.
// With a line {rtt,jitter,loss}: up to `jitter` ms more each way, and a lost packet comes again a round trip and 100 ms later,
// because the channel of the game is unordered but repeats what was lost.
function fakePeer(rtt=175){
 const line=typeof rtt==='object'?rtt:null
 const bus=new BroadcastChannel('peers'),lag=()=>line?line.rtt/2+Math.random()*line.jitter+(Math.random()*100<line.loss?line.rtt+100:0):rtt*.4+Math.random()*rtt*.2,all={}
 bus.onmessage=({data:m})=>setTimeout(()=>all[m.to]?.(m),lag())
 class Emitter{on(k,f){(this.h??={})[k]=[...(this.h[k]||[]),f]}emit(k,v){for(const f of this.h?.[k]||[])f(v)}}
 class Conn extends Emitter{
  constructor(me,to,id){super();Object.assign(this,{me,to,id,open:false,dataChannel:{bufferedAmount:0}})}
  send(d){if(window.mute)return;bus.postMessage({t:'data',to:this.to,from:this.me,id:this.id,d})}
  close(){if(!this.open)return;this.open=false;bus.postMessage({t:'close',to:this.to,from:this.me,id:this.id});this.emit('close')}
 }
 window.Peer=class extends Emitter{
  constructor(id){
   super();this.id=id;this.c={}
   all[id]=m=>{
    if(m.t==='ask'){const c=this.c[m.id]=new Conn(id,m.from,m.id);this.emit('connection',c);c.open=true;bus.postMessage({t:'ok',to:m.from,from:id,id:m.id});c.emit('open')}
    const c=this.c[m.id]
    if(!c)return
    if(m.t==='ok'){c.open=true;c.emit('open')}
    if(m.t==='data'&&c.open)c.emit('data',m.d)
    if(m.t==='close'&&c.open){c.open=false;c.emit('close')}
   }
   setTimeout(()=>this.emit('open'),20)
  }
  connect(to){const id=Math.random()+'',c=this.c[id]=new Conn(this.id,to,id);bus.postMessage({t:'ask',to,from:this.id,id});return c}
  destroy(){this.destroyed=true;delete all[this.id]}
  reconnect(){}
 }
}
module.exports={fakePeer}
