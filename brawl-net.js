// Rooms over PeerJS. Carries strings only; the app decides what they mean.
const BrawlNet=(()=>{
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',prefix='sr-brawl-v17-'
 const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>alphabet[x%32]).join('')
 const valid=c=>c.length===6&&[...c].every(x=>alphabet.includes(x))
 let peer,epoch=0,links=[]
 function library(){
  if(window.Peer)return Promise.resolve()
  return new Promise((ok,fail)=>{
   const el=document.createElement('script')
   el.src='peerjs.min.js'
   el.onload=ok;el.onerror=fail
   document.head.append(el)
  })
 }
 function close(){
  epoch++
  for(const l of links)l.conn.close()
  links=[];peer?.destroy();peer=null
 }
 function wrap(conn,on,id){
  const link={conn,seen:performance.now(),
   send(m){if(conn.open)conn.send(typeof m==='string'?m:JSON.stringify(m))},
   busy:()=>(conn.dataChannel?.bufferedAmount||0)>30000}
  const lost=()=>{
   if(!links.includes(link))return
   links=links.filter(l=>l!==link);conn.close()
   if(id===epoch)on.lost(link)
  }
  link.drop=lost
  conn.on('open',()=>{if(id!==epoch)return conn.close();links.push(link);link.seen=performance.now();on.open(link)})
  conn.on('data',text=>{
   if(id!==epoch||typeof text!=='string')return
   link.seen=performance.now()
   let m
   try{m=JSON.parse(text)}catch{return}
   if(m)on.data(link,m)
  })
  conn.on('close',lost);conn.on('error',lost)
  return link
 }
 async function start(name,id){
  await library()
  if(id!==epoch)return null
  const p=new Peer(name,{secure:true,...window.brawlPeer})
  peer=p
  return p
 }
 async function host(code,on){
  close()
  const id=epoch
  try{
   const p=await start(prefix+code,id)
   if(!p)return
   p.on('open',()=>id===epoch&&on.ready())
   p.on('connection',c=>{if(id===epoch)wrap(c,on,id)})
   // Losing the broker does not end a running game, but new guests need it.
   p.on('disconnected',()=>setTimeout(()=>{if(id===epoch&&!p.destroyed)p.reconnect()},2500))
   p.on('error',e=>{if(id===epoch&&!links.length&&e.type!=='peer-unavailable')on.fail(e.type)})
  }catch{if(id===epoch)on.fail('library')}
 }
 async function join(code,on){
  close()
  const id=epoch,timer=setTimeout(()=>{if(id===epoch&&!links.length)on.fail('timeout')},15000)
  try{
   const p=await start(prefix+random(10),id)
   if(!p)return
   // Unordered: one lost packet must not hold back every newer state.
   p.on('open',()=>{if(id===epoch&&!links.length)wrap(p.connect(prefix+code,{reliable:false,serialization:'raw'}),on,id)})
   p.on('error',e=>{if(id===epoch&&!links.length){clearTimeout(timer);on.fail(e.type)}})
  }catch{if(id===epoch){clearTimeout(timer);on.fail('library')}}
 }
 // Back from another app: the broker is called at once, and silence while asleep is not held against anybody.
 function wake(){
  if(peer&&!peer.destroyed&&peer.disconnected)try{peer.reconnect()}catch{}
  for(const l of links)l.seen=Math.max(l.seen,performance.now()-6000)
 }
 setInterval(()=>{
  for(const l of [...links]){
   if(performance.now()-l.seen>9000)l.drop()
   else l.send({k:'ping'})
  }
 },1500)
 return {host,join,close,wake,random,valid,links:()=>links}
})()
