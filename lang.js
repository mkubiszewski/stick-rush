// Languages. The game is written in Polish; another language is a dictionary laid over what gets shown.
// Keys may hold {} for a changing part, {#} for a number, and [one|two] for the solo and the two player wording.
const Lang=(()=>{
 const read=()=>{try{return localStorage.rushLang}catch{}}
 const asked=new URLSearchParams(location.search).get('lang')
 const now=[asked,read(),(navigator.language||'').startsWith('pl')?'pl':'en'].find(x=>x==='pl'||x==='en')
 const words=new Map(),loud=new Map(),shapes=[],memo=new Map(),missing=new Set()
 const variant=(t,i)=>t.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,a,b)=>i?b:a)
 function put(pl,en){
  // The same word in capitals, and the same sentence without the name it starts with, come for free.
  if(!/\{#?\}/.test(pl)){loud.set(pl.toUpperCase(),en.toUpperCase());return void words.set(pl,en)}
  if(pl.startsWith('{} ')&&!pl.includes('{}',3)&&!words.has(pl.slice(3)))words.set(pl.slice(3),en.replace('{} ',''))
  const rx=new RegExp('^'+pl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replaceAll('\\{#\\}','(\\d+)').replaceAll('\\{\\}','(.+?)')+'$')
  shapes.push({rx,en:en.split(/\{#?\}/),n:pl.length})
 }
 function add(text){
  for(const line of text.split('\n')){
   const [pl,en]=line.split('=>');if(en===undefined)continue
   put(variant(pl,0),variant(en,0));if(pl.includes('['))put(variant(pl,1),variant(en,1))
  }
  shapes.sort((a,b)=>b.n-a.n)
 }
 const shaped=t=>{for(const q of shapes){const m=q.rx.exec(t);if(m)return q.en.reduce((a,x,i)=>a+find(m[i])+x)}}
 // Interface text is often glued from known pieces.
 function pieces(t){
  if(t.includes(' · '))return t.split(' · ').map(find).join(' · ')
  if(t.endsWith('.')&&words.has(t.slice(0,-1)))return words.get(t.slice(0,-1))+'.'
  const at=t.indexOf(': ')
  if(at>0)return find(t.slice(0,at))+': '+find(t.slice(at+2))
  const list=t.split(', ');if(list.length>1&&list.every(x=>words.has(x)))return list.map(x=>words.get(x)).join(', ')
 }
 function find(raw){
  const t=raw.trim();if(!t||!/\p{L}/u.test(t))return raw
  const hit=words.get(t)??loud.get(t)??shaped(t)??pieces(t)
  if(hit===undefined){missing.add(t);return raw}
  return raw.replace(t,()=>hit)
 }
 function t(raw){
  if(now==='pl'||typeof raw!=='string')return raw
  let q=memo.get(raw);if(q!==undefined)return q
  if(memo.size>3000)memo.clear()
  memo.set(raw,q=find(raw));return q
 }
 // The page: every text and label is translated as it appears, before it is painted.
 const attrs=['aria-label','placeholder','title']
 function text(n){if(/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName))return;const q=t(n.data);if(q!==n.data)n.data=q}
 function named(e){for(const a of attrs){const v=e.getAttribute(a);if(v){const q=t(v);if(q!==v)e.setAttribute(a,q)}}}
 function sweep(n){
  if(n.nodeType===3)return text(n)
  if(n.nodeType!==1)return
  named(n);const w=document.createTreeWalker(n,5);while(w.nextNode())w.currentNode.nodeType===3?text(w.currentNode):named(w.currentNode)
 }
 function watch(){
  document.documentElement.lang=now
  if(now==='pl')return
  sweep(document.body)
  new MutationObserver(list=>{for(const m of list){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')named(m.target);else m.addedNodes.forEach(sweep)}})
   .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs})
 }
 function choose(l){try{localStorage.rushLang=l}catch{};const u=new URL(location.href);u.searchParams.delete('lang');location.replace(u)}
 return {t,add,watch,choose,now,missing}
})()
