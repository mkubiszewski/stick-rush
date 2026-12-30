// Bodies of a graphic novel: an ink outline, two flat tones, a face that says what the person feels, clothes that say who it is.
// Presentation only. Points q: 0 head 1 neck 2 hip 3 elbow 4 hand 5 far elbow 6 far hand 7 knee 8 foot 9 far knee 10 far foot 11 shoulder 12 far shoulder (the last two may be missing)
const Figure=(()=>{
 const {sin,cos,PI,min,max,abs,hypot,atan2}=Math,TAU=PI*2,ink='#15101b',line0='#1a1220',cache=new Map()
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
 const mix=(a,b,k)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('')}

 // cut: how the clothes hang · back: what follows the body · bulk: width of the shoulders · limb: thickness of arms and legs · folk: people who do not fight
 const styles={
  '':{cut:'gi',back:'scarf'},mask:{cut:'short'},hood:{cut:'gi',back:'cape'},helm:{cut:'plate',bulk:1.2,limb:1.12},straw:{cut:'robe',bulk:.9,limb:.88},horns:{cut:'short',bulk:1.42,limb:1.26},
  ninja:{cut:'gi',back:'scarf',bulk:.92,limb:.92},cap:{cut:'coat'},plume:{cut:'gi',back:'feathers',bulk:.92,limb:.94},crow:{cut:'coat',back:'feathers'},crown:{cut:'plate',back:'cape',bulk:1.2},
  bun:{cut:'robe',folk:1,bulk:.92},kid:{cut:'gi',folk:1},beard:{cut:'coat',folk:1},scarf:{cut:'gi',back:'scarf'}
 }
 const skins=['#f0c29c','#e2a87c','#c98a5e','#9c6440','#f6d3b6'],hairs=['#2a1c20','#4a2c22','#7a4a2a','#b5763a','#191722','#8a3a26']
 // h hair · hc its colour · s skin · b beard · old wrinkles · g glasses · f softer face · top, legs, boot colours · ap apron · cut
 // mark: what a life of fighting left on the face · e: colour of the eyes. Names that start with x are the six fighters of the arena.
 const folk={
  x:{h:'hero',hc:'#211822',s:0,legs:'#28233a',shirt:'#eadcc2',e:'#b5622c',boot:'#3a2a30'},
  xhorns:{h:'mane',hc:'#8e3d1f',s:1,b:'mane',top:'#8d5e3c',legs:'#4a3840',mark:'scar',e:'#d9a23a',boot:'#2f2226'},
  xninja:{h:'crest',hc:'#cdd6e6',s:4,mask:1,top:'#42558a',legs:'#2d375c',e:'#54c4e6',boot:'#1b1d2c'},
  xstraw:{h:'sage',hc:'#e6e1e4',s:1,b:'goatee',top:'#cfc1a4',legs:'#4b5263',shirt:'#6c7f86',e:'#7ba262',boot:'#4a3a34'},
  xplume:{h:'flare',hc:'#b32250',s:3,f:1,top:'#efe0c4',legs:'#5b3152',shirt:'#5b3152',mark:'paint',e:'#ffc24a',boot:'#4a2742'},
  xhelm:{h:'crop',hc:'#22222c',s:3,b:'square',top:'#64778f',legs:'#2d3548',mark:'brow',e:'#a9c4d6',boot:'#23283a'},
  ja:{h:'hero',hc:'#211822',s:0,f:1,legs:'#2b263b',e:'#b5622c'},ty:{h:'short',hc:'#7a4526',s:1,legs:'#3a3040'},olek:{h:'short',hc:'#7a4526',s:1,legs:'#3a3040'},iga:{h:'hero',hc:'#211822',s:0,f:1,legs:'#2b263b',e:'#b5622c'},
  kluska:{h:'side',hc:'#6a4a34',s:4,b:'tache',old:.5,top:'#7f9470',legs:'#5c4a3c',ap:'#efe3c8',plump:1},
  bec:{h:'braids',hc:'#a5482c',s:1,f:1,old:.4,top:'#a8432e',legs:'#4b3038'},
  rownia:{h:'bob',hc:'#23222e',s:4,f:1,g:1,top:'#39435c',legs:'#2a2f3f',cut:'coat'},
  pipa:{h:'pigtails',hc:'#8a4a24',s:0,f:1,kid:1,top:'#c9822f',legs:'#43506b'},
  bronia:{h:'bun',hc:'#dcd6d2',s:4,f:1,old:1,top:'#46586a',legs:'#33303c',cut:'coat'},
  dorota:{h:'kerchief',hc:'#dcd6d2',s:1,f:1,old:1,top:'#8a5f52',legs:'#4c3c3c',ap:'#efe6d2'},
  zofia:{h:'bun',hc:'#c9c0c4',s:4,f:1,old:1,top:'#8c5f7a',legs:'#4c3a48',ap:'#f2e8dc'},
  lina:{h:'short',hc:'#5c6078',s:2,f:1,old:.5,top:'#3f4c7a',legs:'#2a2c40'},
  dyszel:{h:'short',hc:'#3a2620',s:2,b:'full',top:'#a35a2e',legs:'#3e3430'},
  hipolit:{h:'wild',hc:'#e6e0d8',s:4,b:'goatee',g:1,old:.8,top:'#4f7a6c',legs:'#3d3a4a',cut:'coat'},
  lena:{h:'long',hc:'#c98a3e',s:0,f:1,top:'#efdfe2',legs:'#b9a4ae'},
  wit:{h:'side',hc:'#5a3826',s:1,top:'#4f6690',legs:'#33384c'},
  wiesiek:{h:'bald',hc:'#d8d0c6',s:1,b:'big',old:.7,top:'#a8503c',legs:'#4a3a3c',plump:1},
  marek:{h:'short',hc:'#8a5a30',s:1,b:'stubble',top:'#8c7440',legs:'#463c38'},
  halina:{h:'bun',hc:'#a06a48',s:0,f:1,old:.5,top:'#a8443c'},teodor:{h:'side',hc:'#cfc6b8',s:4,b:'full',old:.8,g:1,top:'#4a7a6a'},
  sasiadka:{h:'bun',hc:'#6a3a2a',s:0,f:1,ap:'#f0e2d2'},sasiad:{h:'side',hc:'#8a8078',s:1,b:'tache',old:.6},monterka:{h:'bob',hc:'#8a3a26',s:0,f:1},budowniczka:{h:'braids',hc:'#c08a44',s:4,f:1},drzwiarz:{h:'short',hc:'#3a2a26',s:2},latarnik:{h:'bald',hc:'#d8d0c6',s:4,old:1,b:'tache'},graczka:{h:'bob',hc:'#3a2438',s:2,f:1},florek:{h:'wild',hc:'#c47a34',s:0},zenka:{h:'long',hc:'#3c2a2a',s:2,f:1},dziadek:{h:'bald',hc:'#dcd6d2',s:4,b:'full',old:1}
 }
 // Whole outfits from the road. The colour of the player stays on the scarf, the belt and the wrists.
 const suits=[null,{cut:'coat',top:'#7b4a2c',legs:'#3d4356',shirt:'#f3e4c6',boot:'#2e2430'},{cut:'gi',top:'#27497c',legs:'#1d2b4c',pat:'waves',pc:'#a9d4ee'},{cut:'gi',top:'#efe4cf',legs:'#5a4034',pat:'check',pc:'#b8463a',ap:'#fff8ea'},
  {cut:'gi',top:'#2a1a22',legs:'#1e141c',pat:'flames',pc:'#ff8a2e'},{cut:'coat',top:'#221d50',legs:'#17153a',pat:'stars',pc:'#ffe9a0',shirt:'#6a5fb8'},{cut:'coat',top:'#e6edf6',legs:'#8b9dba',pat:'fur',pc:'#ffffff',shirt:'#a9c0dc',boot:'#5b6a86'},
  {cut:'plate',top:'#d9a63c',legs:'#6a3a2a',pat:'scales',pc:'#fff0b0',boot:'#8a5a24',bulk:1.08},{cut:'gi',top:'#17151d',legs:'#121018',pat:'line',pc:'#e8c46a',boot:'#e8c46a'},{cut:'coat',top:'#9a2f2c',legs:'#29304a',pat:'braid',pc:'#f0cf7a',shirt:'#f7ecd4'}]
 // Whoever has no name yet gets a face from the number, and always the same one.
 const byHat={bun:{h:'bun',f:1},kid:{h:'kid',kid:1},beard:{h:'side',hc:'#d8d0c6',b:'big',old:.7},straw:{h:'side'},cap:{h:'short'},helm:{h:'short'},horns:{h:'short',b:'full'},plume:{h:'wild',f:1},ninja:{h:'short',mask:1},hood:{h:'short'},crow:{h:'wild'},crown:{h:'side',b:'goatee'},'':{h:'tail'}}
 const stranger=(hat,id)=>{const n=abs(id*7+(hat||'').length*3)|0,q=byHat[hat]||byHat[''];return {s:n%5,hc:hairs[n%6],...n%4===1&&hat==='cap'?{b:'stubble'}:n%4===3&&hat==='straw'?{b:'tache'}:{},...q}}
 // The place lends its light to everybody who stands in it.
 let air={tint:'#1c2a4a',k:0},fine=1
 function light(tint,k,zoom){const old=[air.tint,air.k,fine];air={tint,k:Math.round(k*20)/20};fine=zoom;return old}
 function outfit(hat,col,boss,calm,who,id=0,suit=0){
  const w=folk[who],u=suits[suit],key=hat+col+(u?'s'+suit:'')+(boss?1:0)+(calm?2:0)+(w?who:'#'+id%12)+air.tint+air.k;let o=cache.get(key);if(o)return o
  if(cache.size>400)cache.clear()
  const s=styles[hat]||styles[''],p={...w||stranger(hat,id),...u},T=c=>mix(c,air.tint,air.k),cloth=p.top?(who?.[0]==='x'&&!u?mix(p.top,col,.14):p.top):mix(col,'#2b2434',s.folk||calm?.22:.4),legs=p.legs||mix(mix(col,'#2b2434',.72),'#3a3444',.35),skin=skins[p.s||0]
  o={bulk:1,limb:1,back:'',...s,...p.cut?{cut:p.cut}:{},boss,p,line:T(line0),col:mix(col,air.tint,air.k*.45)}
  if(p.pat)o.pat=T(p.pc);if(p.bulk)o.bulk=max(o.bulk,p.bulk);if(p.kid)o.limb*=.92;if(p.plump)o.bulk*=1.14
  const three=(n,c)=>{o[n]=T(c);o[n+'2']=T(mix(mix(c,'#2a1c3c',.42),'#000000',.05));o[n+'3']=T(mix(c,'#fff2d0',.26))}
  three('top',cloth);three('legs',legs);three('skin',skin);three('hair',p.hc||hairs[0]);three('boot',p.boot||(boss?mix(col,'#1b1522',.7):'#4a3230'));three('ap',p.ap||'#efe3c8');three('shirt',p.shirt?p.shirt:s.folk?'#efe3cc':mix(col,'#f4e8d0',.72))
  o.skin2=T(mix(skin,'#a03a3a',.32));o.body=o.top;o.deep=o.top2;o.rim=T(mix(col,'#fff4e0',.6));o.shade=mix(o.col,ink,.42);o.lip=T(mix(skin,'#a8323c',p.f?.6:.42));o.white=T('#fffaf0');o.blush=T(mix(skin,'#e0605a',.5));o.bare=o.cut==='short'
  if(boss&&!o.back)o.back='cape'
  o.iris=p.e||'#6a4630'
  cache.set(key,o);return o
 }

 let g,k,q,o,f,e,flat,t,r0
 const on=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
 // A limb that swells at the muscle and thins at the joint.
 function limb([a,b,r,s,m],add,dx,dy){
  const x=a[0]+dx,y=a[1]+dy,u=b[0]+dx,v=b[1]+dy,n=atan2(v-y,u-x),c=cos(n+PI/2),z=sin(n+PI/2),R=(r+add)*k,Q=(s+add)*k,M=((m||(r+s)/2)+add)*k*1.06,mx=x+(u-x)*.38,my=y+(v-y)*.38
  g.beginPath();g.moveTo(x+c*R,y+z*R);g.arc(x,y,R,n+PI/2,n+PI*1.5);g.quadraticCurveTo(mx-c*M,my-z*M,u-c*Q,v-z*Q);g.arc(u,v,Q,n-PI/2,n+PI/2);g.quadraticCurveTo(mx+c*M,my+z*M,x+c*R,y+z*R);g.fill()
 }
 function cloth(p,add,dx,dy){g.beginPath();g.moveTo(p[0][0]+dx,p[0][1]+dy);for(let i=1;i<p.length;i++){const a=p[i];a.length>2?g.quadraticCurveTo(a[0]+dx,a[1]+dy,a[2]+dx,a[3]+dy):g.lineTo(a[0]+dx,a[1]+dy)}g.closePath();g.fill();if(add){g.lineWidth=add*2*k;g.lineJoin='round';g.stroke()}}

 const draw=(parts,add,dx,dy)=>{for(const a of parts)(a.length===5||typeof a[2]==='number'?limb:cloth)(a,add,dx,dy)}
 // Ink first, then the shaded tone, then the lit one pushed towards the light. Three passes make a body round.
 function group(tone,parts,dark,edge=1){
  if(flat){g.fillStyle=g.strokeStyle=flat;draw(parts,0,0,0);return}
  if(edge){g.fillStyle=g.strokeStyle=o.line;draw(parts,1.15,0,0)}
  g.fillStyle=g.strokeStyle=dark||tone;draw(parts,0,0,0)
  if(dark&&fine>.5){g.fillStyle=g.strokeStyle=tone;for(const a of parts)if(typeof a[2]==='number')limb(a,-1.05,f*.75*k,-.7*k)}
 }
 function band(c,w,...p){g.strokeStyle=flat||c;g.lineWidth=w*k;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
 const area=(c,...p)=>{g.fillStyle=flat||c;g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++){const a=p[i];a.length>2?g.quadraticCurveTo(...a):g.lineTo(...a)}g.closePath();g.fill()}
 // A strip of silk: narrow at the knot, wider in the wind, pointed at the end.
 function silk(c,w,x,y,...p){
  const a=[[x,y]];for(let i=0;i<p.length;i+=2)a.push([p[i],p[i+1]]);const n=a.length-1,L=[],R=[]
  a.forEach((m,i)=>{const b=a[min(n,i+1)],d=a[max(0,i-1)],v=atan2(b[1]-d[1],b[0]-d[0])+PI/2,z=w*k*(i===n?.12:.45+.55*sin(i/n*PI*.8));L.push([m[0]+cos(v)*z,m[1]+sin(v)*z]);R.unshift([m[0]-cos(v)*z,m[1]-sin(v)*z])})
  g.fillStyle=flat||c;g.beginPath();smooth([...L]);smooth([...R],1);g.closePath();g.fill()
 }
 function smooth(p,more){more?g.lineTo(...p[0]):g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p[p.length-1])}

 // The sole lies flat while the foot stands (r.sole: 0 free, 1 standing), otherwise it follows the shin.
 function toes(a,b){const lean=min(1,abs(b[0]-a[0])/(18*k)),ux=(b[0]-a[0])/(18*k),uy=(b[1]-a[1])/(18*k),d=f*(e||.01);const x=b[0]+(uy*d*8+ux*2)*k,y=b[1]-1.2*k-(lean>.2?ux*d*8*k:0),w=r0.sole?.[b===q[8]?0:1]||0,z=min(y,r0.sole&&r0.floor!==undefined?max(r0.floor-1.6*k,b[1]-9*k):y);return w?[x+(b[0]+d*8.6*k-x)*w,z+(b[1]-1.1*k-z)*w]:[x,z]}

 // ---- What a fight and a long road leave on somebody. r.worn: cut and dirt 0-3 from this fight, miles 0-1 from the whole story, blood allowed or not.
 const rag=()=>o.bare?o.skin2:o.skin
 // A smear along a limb, always narrower than the limb, so it never leaves it.
 function smear(a,b,u,v,w,c){band(c,w,...on(a,b,u),...on(a,b,v))}
 function legMarks(i,j,far,h,a,b){
  const w=r0.worn;if(!w||flat||fine<=.4)return
  const mud=mix(o.legs,'#8a6a48',.55)
  if(w.dirt>0&&!far)smear(h,a,.72,.94,3.4,mud);if(w.dirt>1)smear(a,b,.06,.3,3,mud);if(w.dirt>2&&!far)smear(h,a,.2,.42,2.6,mud)
  // A patch on the knee, sewn by hand.
  if(w.miles>.25&&!far){const p=on(h,a,.86);g.save();g.translate(...p);g.rotate(atan2(a[1]-h[1],a[0]-h[0])-1.45);g.fillStyle=o.line;g.fillRect(-2.9*k,-2.8*k,5.8*k,5.6*k);g.fillStyle=mix(o.legs3,o.ap2,.5);g.fillRect(-2.2*k,-2.1*k,4.4*k,4.2*k);band(o.line,.5,-1.4*k,0,1.4*k,0);g.restore()}
 }
 function armMarks(s,a,b,far){
  const w=r0.worn;if(!w||flat||fine<=.4)return
  if(w.cut>1&&far||w.cut>2){const p=on(s,a,.62),z=on(s,a,.86);band(o.line,4.4,...p,...z);band(rag(),3.2,...p,...z);band(o.bare?o.skin3:o.top3,.8,p[0]-1.6*k,p[1],p[0]+1.8*k,p[1]+1.4*k)}
  if(w.miles>.5&&!far){for(const u of [.3,.44,.58])band(u===.44?'#e9dfcc':'#f6eedd',2.5,...on(a,b,u),...on(a,b,u+.1))}
 }
 function bodyMarks(F){
  const w=r0.worn;if(!w||fine<=.4)return
  if(w.dirt>1)for(const [u,x,z] of [[.3,-5,1.8],[.52,-4,2.4],[.74,-3.4,1.6]]){g.globalAlpha*=.5;g.fillStyle=mix(o.top,'#8a6a48',.7);g.beginPath();g.ellipse(...F(u,x),z*k,z*.7*k,.4,0,TAU);g.fill();g.globalAlpha/=.5}
  if(w.cut>0){area(o.line,F(.5,-3.4),F(.56,1.2),F(.66,3.4),F(.62,-.6));area(rag(),F(.53,-2.2),F(.57,1),F(.63,2.2),F(.6,-.6))}
  if(w.cut>2){area(o.line,F(.16,3.2),F(.3,5.8),F(.42,5),F(.27,3.6));area(rag(),F(.2,3.8),F(.3,5.2),F(.38,4.7),F(.27,4))}
 }
 function faceMarks(){
  const w=r0.worn;if(!w||o.p.mask&&w.cut<3)return
  if(w.cut>1){g.globalAlpha*=.5;g.fillStyle='#7a3f78';g.beginPath();g.ellipse(.6,2.9,2.7,1.5,-.2,0,TAU);g.fill();g.globalAlpha/=.5}
  if(w.cut>0){g.strokeStyle=w.blood?'#b3243a':o.skin2;g.lineCap='round';g.lineWidth=1.1;g.beginPath();g.moveTo(-2.4,.6);g.lineTo(-.4,1.7);g.stroke()}
  if(w.cut>2){g.fillStyle='#f3e6cf';g.save();g.translate(3.2,-7);g.rotate(-.25);g.fillRect(-2.6,-.9,5.2,1.8);g.strokeStyle=o.line;g.lineWidth=.5;g.strokeRect(-2.6,-.9,5.2,1.8);g.restore();if(w.blood){g.strokeStyle='#b3243a';g.lineWidth=.9;g.beginPath();g.moveTo(6.4,8.2);g.lineTo(6.2,10);g.stroke()}}
  // Sweat runs only down a face that works hard.
  if(w.heat>.5){g.fillStyle='#d9f2ff';const v=(t/52+(r0.id||0)*.3)%1;g.globalAlpha*=.85;g.beginPath();g.ellipse(-1.6,-4+v*8,.75,1.25*(1-v*.5),0,0,TAU);g.fill();g.globalAlpha/=.85}
 }
 // Trousers end in boots: loose at the thigh, gathered at the shin.
 function leg(i,j,far){
  const h=q[2],a=q[i],b=q[j],w=o.limb,full=o.cut==='plate'?.95:1.16,cuff=on(a,b,.56),ankle=on(a,b,.9),toe=toes(a,b)
  group(o.legs2&&far?o.legs2:o.legs,[[[h[0]+max(-1,min(1,(a[0]-h[0])/(15*k)))*2.6*k,h[1]],a,5.7*w,4.3*w*full,6.1*w*full],[a,cuff,4.3*w*full,3.2*w*full,4.7*w*full]],far?o.legs2:o.legs2)
  if(o.cut==='short'&&!o.boss)band(o.legs3,1,...on(h,a,.86),...on(h,a,.98))
  legMarks(i,j,far,h,a,b)
  group(far?o.boot2:o.boot,[[cuff,ankle,3.5*w,2.4*w,3.3*w],[ankle,toe,2.7*w,1.5*w,2.7*w]],o.boot2)
  if(!flat&&fine>.5){const n=hypot(a[0]-b[0],a[1]-b[1])||1,x=(b[1]-a[1])/n*3.7*w*k,y=-(b[0]-a[0])/n*3.7*w*k;band(o.boot3,1.7,cuff[0]-x,cuff[1]-y,cuff[0]+x,cuff[1]+y)}
 }
 // The shoulder travels with its arm. Wide people have wide shoulders.
 function shoulder(i,far){const n=q[1],s=q[i===3?11:12];return s?[n[0]+(s[0]-n[0])*o.bulk,s[1]]:[n[0]+(far?2.4:-2.4)*f*e*k*o.bulk,n[1]+3.6*k]}
 function arm(i,j,far){
  const w=o.limb,s=shoulder(i,far),a=q[i],b=q[j],c=o.bare?'skin':'top',wrist=on(a,b,.86),up=[s,a,4.7*w,3.5*w,4.6*w],low=[a,wrist,3.5*w,2.4*w,3.8*w]
  group(far?o[c+'2']:o[c],[up,low],o[c+'2'])
  if(o.bare)group(far?o.top2:o.top,[[s,on(s,a,.3),5*w,4.6*w,5*w]],o.top2)
  armMarks(s,a,wrist,far)
  // A fist with a thumb while fighting, loose fingers otherwise.
  const d=atan2(b[1]-a[1],b[0]-a[0]),h=on(a,b,1.07),R=(r0.big||1)*3.7*w,F=(x,y)=>[h[0]+(cos(d)*x-sin(d)*y*f)*k*w,h[1]+(sin(d)*x+cos(d)*y*f)*k*w],tone=far?o.skin2:o.skin
  if(flat){g.fillStyle=flat;g.beginPath();g.arc(h[0],h[1],R*k,0,TAU);g.fill();return}
  if(fine<=.5){g.fillStyle=tone;g.beginPath();g.arc(h[0],h[1],R*k,0,TAU);g.fill();return}
  if(r0.calm&&!r0.grit){
   // Open hand: a palm and three fingers that hang after it.
   const m=sin(t/17+i)*.5;for(const [c,z] of [[o.line,1.1],[tone,0]]){band(c,2.1+z*2,...F(0,-1.3),...F(4.6,-1.5+m));band(c,2.1+z*2,...F(0,.8),...F(5,.9+m));band(c,1.9+z*2,...F(-1,-1),...F(2.2,-3.7))
    g.fillStyle=c;g.beginPath();g.arc(...F(-.4,0),(2.9+z)*k*w,0,TAU);g.fill()}
  }else{
   for(const [c,z] of [[o.line,1.15],[tone,0]]){g.fillStyle=c;g.beginPath();g.ellipse(h[0],h[1],(R+z)*k,(R*.92+z)*k,d,0,TAU);g.fill()}
   band(far?o.line:o.skin2,.9,...F(2.1,-2),...F(1.9,1.7));band(far?o.line:o.skin2,1.1,...F(-1,-1.9),...F(1.5,-.4))
  }
  if(!o.p.kid&&!styles[o.hat]?.folk&&!r0.calm)band(far?o.shade:o.col,2.5,...on(a,b,.74),...on(a,b,.9));else if(!o.bare)band(far?o.top2:o.top3,1.5,...F(-4.6,-2.5),...F(-4.6,2.5))
 }
 function trunk(){
  const n=q[1],h=q[2],l=hypot(h[0]-n[0],h[1]-n[1])||1,ux=(h[0]-n[0])/l,uy=(h[1]-n[1])/l,z=(.7+.3*abs(e))*o.bulk
  const m0=q[13],bx=m0?2*m0[0]-(n[0]+h[0])/2:0,by=m0?2*m0[1]-(n[1]+h[1])/2:0
  // Along the bow of the back: every width stands across the spine at its own height.
  const P=!m0?(u,w)=>[n[0]+(h[0]-n[0])*u-uy*w*k*z,n[1]+(h[1]-n[1])*u+ux*w*k*z]:(u,w)=>{
   const c=max(0,min(1,u)),r=1-c,dx=r*(bx-n[0])+c*(h[0]-bx),dy=r*(by-n[1])+c*(h[1]-by),d=hypot(dx,dy)||1,o=(u-c)*l
   return [r*r*n[0]+2*r*c*bx+c*c*h[0]+dx/d*o-dy/d*w*k*z,r*r*n[1]+2*r*c*by+c*c*h[1]+dy/d*o+dx/d*w*k*z]
  },fr=(P(.5,1)[0]>P(.5,-1)[0]?1:-1)*f*(e>=0?1:-1),F=(u,w)=>P(u,w*fr),m=o.p.plump?4.4:0,hug=o.p.f&&!o.p.kid?-.7:0
  wide=o.p.kid||o.p.plump?7.8:8.7,waist=o.p.kid||o.p.plump?5:4.5
  const shape=[P(-.06,-3),[...P(-.03,-7.4),...P(.12,-wide)],[...P(.42,-7.7-m*(fr<0?1:.2)),...P(.82,-waist-hug-m*(fr<0?1:.2))],P(1.06,-5.7),P(1.06,5.7),P(.82,waist+hug+m*(fr>0?1:.2)),[...P(.42,7.7+m*(fr>0?1:.2)),...P(.12,wide)],[...P(-.03,7.4),...P(-.06,3)]]
  let hem=null
  if(o.cut!=='short'){
   // Hems follow the knees, so the clothes tell the direction of every move.
   const u=({gi:.34,plate:.4,coat:1.02,robe:1.34})[o.cut],[A,B]=q[7][0]<q[9][0]?[7,9]:[9,7],reach=(i)=>u<=1?on(h,q[i],u):on(q[i],q[i+1],u-1),a=reach(A),b=reach(B),[L,R]=P(.8,-5)[0]<P(.8,5)[0]?[P(.8,-5),P(.8,5)]:[P(.8,5),P(.8,-5)],s=(3.6+u*2.6)*k,w=sin(t/13)*(q.vx?1.4:.5)*k-(r0.sway||0)*f*.075*k*(.4+u*.6)
   hem={L,R,a:[a[0]-s+w,a[1]+1.5*k],b:[b[0]+s+w*.6,b[1]+1.5*k],low:max(a[1],b[1])+3*k,p:[L,[L[0]-1.5*k,(L[1]+a[1])/2,a[0]-s+w,a[1]+1.5*k],[(a[0]+b[0])/2,max(a[1],b[1])+3*k,b[0]+s+w*.6,b[1]+1.5*k],[R[0]+1.5*k,(R[1]+b[1])/2,...R]]}
  }
  return {shape,hem,F,P}
 }
 // The back of the trunk lies in shade, the chest takes the light. Then what the cut asks for: lapels, buttons, an apron.
 function torso({shape,hem,F}){
  if(hem&&o.cut!=='gi'||hem&&o.cut==='gi')group(o.top,[hem.p]),flat||hems(hem)
  group(o.top,[shape]);if(flat)return
  area(o.top2,F(-.05,-3),[...F(-.02,-7),...F(.12,-7.6)],[...F(.42,-7.6),...F(.82,-4.8)],F(1.04,-5.7),F(1.04,-1.6),[...F(.5,-4),...F(.04,-1.4)])
  if(fine<=.4)return
  if(o.cut==='gi'){
   area(o.shirt,F(-.06,-.6),F(-.04,4.6),F(.4,3.4));band(o.top3,1.7,...F(-.05,-1.4),...F(.42,3.6),...F(.8,4.4));band(o.line,.7,...F(-.02,5.6),...F(.42,3),...F(.82,.6))
  }else if(o.cut==='coat'){
   area(o.shirt,F(-.06,1),F(-.03,5.4),F(.5,5.6),F(.52,4));band(o.line,.8,...F(.02,4.6),...F(.5,4.9),...F(1.04,4.4));area(o.top3,F(-.08,0),F(.02,5),F(.3,3.6),F(.12,.6));for(const u of [.6,.8])g.fillStyle=o.shirt3,g.beginPath(),g.arc(...F(u,3),.9*k,0,TAU),g.fill()
  }else if(o.cut==='robe'){
   if(!o.p.ap){area(o.shirt,F(-.06,1),F(-.03,5.2),F(.22,3.8));band(o.top3,1.4,...F(-.04,0),...F(.24,4),...F(.02,6.2))}
  }else if(o.cut==='short'){
   area(o.skin,F(-.05,1.2),F(0,5.6),F(.52,5.8),F(.56,4));band(o.top3,1.3,...F(-.04,1),...F(.56,3.8),...F(1,4.4));band(o.col,2.2,...F(.02,-5.8),...F(.86,4.6))
  }else if(o.cut==='plate'){
   area(o.top3,F(.06,.4),[...F(.1,6),...F(.36,6.4)],[...F(.5,4),...F(.4,1.4)]);band(o.col,1.2,...F(.5,-6.4),...F(.62,.6),...F(.5,6.8));band(o.line,.8,...F(.74,-5),...F(.82,.6),...F(.74,5.2))
  }
  if(o.pat)pattern(F)
  bodyMarks(F)
  if(o.p.ap){band(o.ap2,1.4,...F(-.04,0),...F(.36,2.4));area(o.ap,F(.32,.4),F(.3,6.4),F(.84,5.6),F(.86,-1))}
 }
 // What is woven or sewn on. F(u,w): u down the body, w across it.
 const patterns={
  waves:F=>{for(let i=0;i<4;i++){const u=.2+i*.23;for(let j=0;j<3;j++){const w=-5.4+j*3.9+(i%2)*1.6;g.beginPath();g.arc(...F(u,w),1.9*k,0,TAU);g.stroke()}}},
  check:F=>{for(let i=0;i<3;i++)band(o.pat,1.1,...F(.18+i*.27,-6.4),...F(.18+i*.27,5.8));for(let j=0;j<4;j++)band(o.pat,1.1,...F(.02,-5+j*3.3),...F(1,-4.2+j*2.8))},
  flames:F=>area(o.pat,F(1.02,-5.6),F(.6,-5.4),F(.8,-3.4),F(.38,-1.8),F(.74,-.2),F(.3,2),F(.72,3.2),F(.5,5.6),F(1.02,5.6)),
  stars:F=>{for(const [u,w,r] of [[.2,-4.6,1],[.38,-1.4,.7],[.3,2.6,.7],[.62,-4,.7],[.7,1,1.1],[.88,-2,.7],[.9,4,.7]]){g.fillStyle=o.pat;g.beginPath();g.arc(...F(u,w),r*k,0,TAU);g.fill()}},
  fur:F=>{band(o.line,5.4,...F(-.04,-5.4),...F(.06,0),...F(-.02,5.4));band(o.pat,3.8,...F(-.04,-5.4),...F(.06,0),...F(-.02,5.4));band(o.pat,2.4,...F(.08,4.6),...F(1,4.4))},
  scales:F=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const [x,y]=F(.2+i*.2,-4.8+j*3+(i%2)*1.4);g.beginPath();g.arc(x,y,1.7*k,0,PI);g.stroke()}},
  line:F=>{band(o.pat,1.6,...F(-.02,-6.4),...F(.5,-1),...F(1,-4.4));band(o.pat,1.6,...F(-.05,-1.4),...F(.42,3.6),...F(.8,4.4))},
  braid:F=>{for(let i=0;i<4;i++){const u=.16+i*.2;band(o.pat,1.3,...F(u,.4),...F(u+.03,5));g.fillStyle=o.pat;g.beginPath();g.arc(...F(u,.4),1.2*k,0,TAU);g.fill()}band(o.pat,1.8,...F(0,-6.6),...F(.04,-2.4))}
 }
 function pattern(F){g.strokeStyle=o.pat;g.lineWidth=.9*k;g.lineCap='round';patterns[o.p.pat](F)}
 function hems(h){
  const back=f*(e>=0?1:-1)>0?[h.L,h.a]:[h.R,h.b],front=f*(e>=0?1:-1)>0?[h.R,h.b]:[h.L,h.a],c=[(h.a[0]+h.b[0])/2,h.low-1.6*k],w=on(h.L,h.R,.5)
  area(o.top2,back[0],back[1],c,w);if(fine<=.5)return
  if(o.p.ap)area(o.ap,on(h.L,h.R,.5),front[0],on(front[0],front[1],.9),on(c,front[1],.25)),band(o.ap2,.8,...on(w,c,.2),...on(c,front[1],.3))
  else band(o.top3,1.5,...on(front[0],front[1],.96),...on(c,front[1],.35));band(o.line,.7,...on(w,c,.25),...on(w,c,.92))
 }
 function plates(i,far){
  if(o.cut!=='plate')return;const s=shoulder(i,far),a=q[i],v=atan2(a[1]-s[1],a[0]-s[0])-PI/2,M=(x,y)=>[s[0]+(cos(v)*x-sin(v)*y)*k,s[1]+(sin(v)*x+cos(v)*y)*k]
  group(far?o.top2:o.top3,[[M(-7.4,7),[...M(-8.4,-6),...M(0,-6.4)],[...M(8.4,-6),...M(7.4,7)],[...M(0,4),...M(-7.4,7)]]]);if(!flat)band(o.col,1.3,...M(-6.6,5.2),...M(0,3),...M(6.6,5.2))
 }
 // One end of the scarf: tied narrow, opened by the wind, cut like a swallow's tail, with a fold that wanders along it.
 function tail(p,w,c,dark){
  const n=p.length-1,L=[],R=[];if(hypot(p[n].x-p[0].x,p[n].y-p[0].y)+abs(p[n>>1].x-p[0].x)<3*k)return
  for(let i=0;i<=n;i++){const a=p[max(0,i-1)],b=p[min(n,i+1)],d=hypot(b.x-a.x,b.y-a.y)||1,u=i/n,z=w*k*(.5+.75*sin(min(1,u*1.12)*PI*.62)+.16*sin(t*.16-i*1.1)*u),x=-(b.y-a.y)/d*z,y=(b.x-a.x)/d*z;L.push([p[i].x+x,p[i].y+y]);R.unshift([p[i].x-x,p[i].y-y])}
  // A scarf that has seen a lot ends in threads.
  if(!flat&&(r0.worn?.miles||0)>.45){const z=p[n],y=p[n-1],dx=z.x-y.x,dy=z.y-y.y;g.strokeStyle=dark;g.lineWidth=.9*k;g.lineCap='round';g.beginPath();for(const j of [-1,-.35,.35,1]){const x=z.x-dy*j*.5,v=z.y+dx*j*.5;g.moveTo(x-dx*.3,v-dy*.3);g.lineTo(x+dx*(.7+.3*sin(t/9+j*4)),v+dy*(.7+.2*sin(t/7+j*3)))}g.stroke()}
  const z=p[n],y=p[n-1],m=[z.x-(z.x-y.x)*.8,z.y-(z.y-y.y)*.8]
  g.fillStyle=flat||c;g.beginPath();smooth(L);g.lineTo(...m);smooth(R,1);g.closePath();g.fill();if(flat)return
  g.strokeStyle=dark;g.lineWidth=1.1*k;g.lineCap='round';g.beginPath();for(let i=1;i<n;i++){const s=.35*sin(t*.12-i*.9),q=[p[i].x+(L[i][0]-p[i].x)*s,p[i].y+(L[i][1]-p[i].y)*s];i>1?g.lineTo(...q):g.moveTo(...q)}g.stroke()
 }
 // Scarf, cape or feathers: one chain of loose points, dressed three ways.
 function back(chain){
  if(r0.tails)return r0.tails.length>1&&tail(r0.tails[1].p,2.7,o.shade,mix(o.shade,ink,.3)),tail(r0.tails[0].p,3.5,o.col,o.shade)
  const n=chain?.length;if(!o.back||!(n>2))return
  const a=chain[0],z=chain[n-1],paint=(c0,c1)=>{if(flat)return flat;const v=g.createLinearGradient(a.x,a.y,z.x+.1,z.y);v.addColorStop(0,c0);v.addColorStop(1,c1);return v}
  if(o.back==='scarf'){const p=chain.slice(1).flatMap((c,i)=>[c.x,c.y+sin(t/9-i*.9)*i*.5*k]);silk(o.shade,3.2,a.x,a.y+1.5*k,...p.map((v,i)=>i%2?v+(2+i*.5)*k:v+f*2*k));silk(o.col,3.4,a.x,a.y,...p);return}
  const w=i=>(4.4+i*15.6/(n-1))*(o.boss?1.1:.9),L=[],R=[];chain.forEach((c,i)=>{const b=chain[min(n-1,i+1)],d=chain[max(0,i-1)],v=atan2(b.y-d.y,b.x-d.x)+PI/2;L.push([c.x+cos(v)*w(i)*k*.62,c.y+sin(v)*w(i)*k*.62]);R.unshift([c.x-cos(v)*w(i)*k*.62,c.y-sin(v)*w(i)*k*.62])})
  g.fillStyle=paint(o.shade,mix(o.shade,ink,.35));g.beginPath();smooth(L);const A=L[n-1],B=R[0],p=chain[n-2],m=o.back==='feathers'?4:2
  for(let i=0;i<m;i++){const u=(i+.5)/m,v=(i+1)/m,d=o.back==='feathers'?1.1:-.5;g.quadraticCurveTo(A[0]+(B[0]-A[0])*u+(z.x-p.x)*d*1.6,A[1]+(B[1]-A[1])*u+(z.y-p.y)*d*1.6,A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v)}
  smooth(R,1);g.closePath();g.fill();if(!flat){g.strokeStyle=o.col;g.lineWidth=1.1*k;g.beginPath();smooth(L);g.stroke()}
 }

 // ---- The face. Units: the head is about ten wide each way, looking right, a little towards us.
 const P2={},path=d=>P2[d]||=new Path2D(d)
 const skull='M-8.8 -1C-9.4 -8 -4.4 -10.8 .8 -10.6C6 -10.4 8.9 -7.2 9 -3L9.2 -.9Q11.4 1.4 11.3 2.6Q11 3.6 9.1 3.5L9 5Q9.5 6 8.5 6.9Q8.2 9.9 4.9 10.4Q1.4 10.8 -2.2 7.8Q-8 6.4 -8.8 -1Z'
 // Grown people have bones: a brow, a cheekbone, a jaw. Children stay round.
 const jaw=['M-8.6 -1.5C-9.2 -8 -4.4 -10.8 .8 -10.6C5.6 -10.4 8.3 -7.6 8.6 -4L8.1 -1.7L11.2 2.3Q11.3 3.4 9 3.6L8.9 4.8L9.7 5.8L8.7 6.9L9.2 9.4Q8.4 12 5.6 11.9L.8 10.9L-4.2 6.6Q-8 5 -8.6 -1.5Z','M-8.4 -1.5C-9 -8 -4.4 -10.8 .8 -10.6C5.4 -10.4 8 -7.6 8.3 -3.8L8 -1.6L10.6 2.3Q10.7 3.2 8.8 3.4L8.8 4.6L9.8 5.7L8.7 6.7L8.4 8.8Q7.4 11 5.4 11L.6 8.8L-4.2 5.6Q-8 4.4 -8.4 -1.5Z']
 const bone=['M-8.6 -1.5C-8.8 -4 -8 -7 -6 -8.8L-4.6 -.6L-1.4 2.6L3 4.9L1.6 7.4L6.6 11.9L.8 10.9L-4.2 6.6Q-8 5 -8.6 -1.5Z','M-8.4 -1.5C-8.8 -4 -8 -7 -6 -8.8L-4.6 -.4L-1.8 2.8L2 5L1.6 7L5.6 11L.6 8.8L-4.2 5.6Q-8 4.4 -8.4 -1.5Z']
 const cheekShade='M-8.8 -1C-9 -4 -8 -7 -6 -8.8Q-5.4 -1 -1.8 3.4Q1.6 7.4 7 9.4Q5.6 10.6 3.6 10.4Q.8 10.4 -2.2 7.8Q-8 6.4 -8.8 -1Z'
 // Hair: what lies behind the head and what falls in front of it.
 const hair={
  hero:['M-6.5 -9Q-13 -16.5 -20 -10.5L-17.4 -9.6Q-24 -3 -21.4 8.6L-18.4 3.6L-17.4 12.4Q-14 5 -11.8 .4Q-9.6 -3 -7 -2Z','M-9.4 2.6C-12 -7.6 -6.4 -14 .2 -13.2L3 -16.2L4.2 -13.2L8.6 -13.8L7.8 -11Q10.8 -8.4 9.9 -2.6L7.8 -6L6.4 -3L3.8 -6.6L1 -2.4L-.6 -5.4L-2.8 -.4L-3.2 2L-5 .6L-5.2 6.6Q-8.6 5.8 -9.4 2.6Z'],
  mane:['M-3 -11L-12.6 -14.4L-12 -9L-19 -7.4L-14.4 -2.4L-20 3.6L-13.6 4.4L-15.6 11.6L-9 9.4L-6.4 14L-3 5Z','M-9.6 3C-11.8 -7 -6.4 -13.2 .6 -13L3 -15.4L4.6 -12.6L8.6 -12L9.6 -5L6.8 -7.6L3 -6.4L.4 -7.8L-2.4 -3L-3.4 .4L-5 0L-5.4 6Q-8.6 6 -9.6 3Z'],
  crest:['','M-9.4 3C-11.4 -6 -7.6 -11.6 -2.4 -12L-6.6 -17.4L1.6 -14.2L3 -20L6.6 -13.4L13 -15L10 -8.6L12.6 -4L8.4 -6.2L5.6 -2.2L4 -6.6L.6 -2.6L-1.4 -6L-3 .6L-5 .4L-5.8 7Q-8.6 5.4 -9.4 3Z'],
  sage:['M-8 -6L-14.4 7L-13.4 21L-10.4 16L-8.4 25L-5 17L-1.6 6Z','M-9.6 4C-12 -7 -6.4 -13 1 -12.8C7.2 -12.6 10 -8.8 9.2 -4.4Q4 -9.6 -.6 -7Q-2.8 -4.6 -2.8 1L-3.6 12L-6.4 9.6L-8.4 12Z'],
  flare:['M-6 -6L-14 -9L-12.4 -4L-18 0L-12.4 1.4L-14.4 8L-8.4 5L-4 2Z','M-9.2 2C-10 -4 -8 -8 -6 -9L-12.6 -15L-4.6 -13.4L-5.6 -21.4L1.4 -15L5.2 -22.4L7.2 -14L14 -16L9.8 -7.6Q9.8 -5 8.6 -4.2L5 -8.2L2 -5.8L-1 -8Q-3 -4 -3.2 .4L-5 .2L-5.6 4.6Q-8.4 4.6 -9.2 2Z'],
  crop:['','M-9.2 1C-10.4 -7 -5.6 -11.8 1 -11.6C6.4 -11.4 9 -8.4 8.8 -5L6.4 -7.4L1.6 -7L-2.4 -5.6L-3.2 -1L-4.8 -.8L-5.2 3.6Q-8.2 3.6 -9.2 1Z'],
  short:['','M-9.6 2.4C-11.6 -7.4 -6 -12.9 1.2 -12.6C6.8 -12.4 10.2 -8.8 9.4 -4.4Q6.8 -7.6 2.6 -6.9Q-.8 -6.2 -2.4 -2.6L-3 .2Q-4.4 -1.2 -5.2 .6L-6 5.2Q-8.6 5 -9.6 2.4Z'],
  side:['','M-9.6 3C-11.6 -6.8 -6.6 -12.6 .4 -12.8C7 -13 10.6 -8.8 9.2 -4.2Q8.2 -7.8 3.4 -8.4Q-1.6 -8.6 -3.2 -3L-3.6 .6L-5.2 .4L-6 5.4Q-8.8 5.4 -9.6 3Z'],
  tail:['M-7 -8Q-14 -13 -18 -6Q-20 2 -16.4 9Q-15.6 3 -12.8 -.6Q-10 -3 -7.6 -1Z','M-9.4 2C-11.8 -7.6 -6 -13.2 1.4 -12.8Q3 -14.4 5.6 -13.6Q5 -12.6 5.4 -12Q10.4 -9.6 9.5 -3.4Q7.6 -4.4 6.8 -7Q5.6 -4 2.4 -3.4Q3 -5 2.6 -6.6Q-.4 -3.4 -2.6 -2.6L-3 1.4L-4.8 .2L-5.4 5Q-8.4 4.8 -9.4 2Z'],
  bob:['M-9 -4Q-12.6 4 -9.6 10.4Q-4 12 -1.6 9L-2 -4Z','M-9.6 4C-12 -7 -6.4 -13 1 -12.8C7.4 -12.6 10.2 -8.4 9.4 -3.8Q5 -5 2 -7.4Q-1 -5 -2.6 -1.6L-1.8 7.6Q-6 10 -9 8.4Z'],
  long:['M-8 -6Q-14.6 4 -12.6 18Q-7.6 22 -2.6 17L-1.6 -2Z','M-9.6 4C-12 -7 -6.4 -13 1 -12.8C7.6 -12.6 10.4 -8 9.4 -3.4Q7 -7.8 2.4 -7.8Q-1.4 -6 -2.8 -1.2L-2.6 9Q-7 11 -9.4 9Z'],
  braids:['M-7 2Q-12.6 6 -11 11Q-13 15 -10.4 19Q-9.4 22 -8.4 19Q-5.6 15 -7.6 11Q-5 6 -4 3Z','M-9.6 3C-11.6 -7 -6 -12.8 1 -12.6C7 -12.4 10.2 -8.6 9.3 -4.6Q4 -10 -.6 -7.6Q-2.8 -5.6 -3 -.6L-5 .2L-5.6 5Q-8.6 5 -9.6 3Z'],
  pigtails:['M-6 1Q-14 -1 -15.6 5Q-17 11 -13 13Q-12.6 8 -9 7Q-5 6 -4 3Z','M-9.6 3C-11.6 -7 -6 -12.8 1 -12.6C7 -12.4 10.2 -8.6 9.3 -3.8Q7.6 -5 6.6 -7Q4 -4.6 .6 -5Q-1.8 -4 -3 -.6L-5 .2L-5.6 5Q-8.6 5 -9.6 3Z'],
  bun:['M-4.4 -9Q-6.4 -16.6 -12 -15.4Q-17 -13 -15 -8Q-12.6 -4 -8 -5Z','M-9.6 3C-11.4 -6.6 -6.4 -12.4 .8 -12.4C6.8 -12.2 10 -8.6 9.2 -4.8Q4.6 -9 .4 -7.8Q-2.6 -6 -3.2 -.4L-5 .2L-5.8 4.8Q-8.6 5 -9.6 3Z'],
  wild:['M-6 -8Q-14 -14 -15 -8Q-20 -6 -15.4 -1Q-18 4 -12 5Q-9 9 -5 5Z','M-9.6 4Q-13 -3 -10 -7Q-11 -13 -5 -12.4Q-2 -17 2 -13.6Q7 -16 8 -11.4Q12 -9 9.4 -4.6Q6 -9.6 1 -8.4Q-2.6 -6 -3 -.4L-5 .4L-5.6 6Q-8.4 6 -9.6 4Z'],
  bald:['','M-9.4 3Q-10.6 -1.4 -9 -4.4Q-6.6 -3 -5.4 .2L-5.8 5.4Q-8.6 5.4 -9.4 3Z'],
  kid:['','M-9.6 3Q-12.4 -7 -7.6 -11Q-5.6 -9.6 -5 -10.6Q-4 -15 0 -16Q0 -12.6 2 -11.8Q6 -15 9 -13.4Q7.6 -10 9.4 -4.2Q6.6 -7.4 3 -5Q.4 -7.4 -2.4 -2.4L-3 .4L-5 .2L-5.6 5Q-8.6 5 -9.6 3Z'],
  kerchief:['M-7 4Q-13 7 -14.6 13Q-9 12.6 -5 8Z','M-9.8 5C-12.4 -7 -6.4 -13.4 1 -13C7.6 -12.6 10.6 -8.6 9.8 -4.6Q4 -9 -1 -6Q-3.6 -2 -3 4L1 10.6Q-4 12 -9.8 5Z']
 }
 const beards={tache:'M4.8 3.7Q7.8 2.6 9.8 4Q10.5 5.4 9.5 5.8Q7.6 4.5 5.2 5.4Q3 5.8 2.7 4.8Q3.6 4 4.8 3.7Z',full:'M-3.6 2.6Q-1 6 3.4 4.4Q7 2.6 9.6 4.2Q10.4 10 7.4 13Q2 15 -2 10.4Q-4.6 7 -3.6 2.6Z',big:'M-4.6 2Q-1.6 6 3.4 4.2Q7.4 2.4 10 4.2Q12 13 7 20Q1 22 -3 13.6Q-6 8 -4.6 2Z',goatee:'M4 7.8Q6.4 7 8.4 7.8Q9.6 13 6.6 16Q3.6 12.6 4 7.8Z',mane:'M-5 1.6Q-1.6 5 3 4.2Q7 2.4 9.8 4L11 9L8.6 10.6L8 16L4.6 13.4L1.6 17.6L-.4 12.6L-4.4 13L-4 8Z',square:'M-4.4 1.4L-2.6 5.4Q2 6.2 4 4.4Q7.4 2.8 9.6 4.2L10 11.4L7 13.4L2 13L-3 8.6Z',stubble:'M-3.4 3.6Q0 7 4 6.4Q7 5 9 5.6Q9.4 9.6 5 10.4Q1.2 10.8 -2.2 7.8Z'}
 // brow: height of the inner and the outer end · lid: how far the eye is covered · low: lifted lower lid · m: the mouth
 const moods={'':{b:[-.9,.1],lid:.1,m:'soft'},hum:{b:[-1.2,-.1],lid:.14,m:'soft'},joy:{b:[-1,-.6],lid:.06,low:.42,m:'smile'},anger:{b:[2,-1.2],lid:.36,m:'teeth'},sad:{b:[-1.9,1.1],lid:.38,m:'frown'},fear:{b:[-2,-.6],lid:0,wide:1.18,dot:.7,m:'wave'},sly:{b:[1,-1.5],lid:.42,low:.2,m:'smirk'},awe:{b:[-2.1,-2],lid:0,wide:1.2,m:'o'},tired:{b:[-.5,.9],lid:.52,m:'flat'},pain:{b:[1.8,-.4],shut:1,m:'grit'},focus:{b:[1.3,-.5],lid:.3,m:'line'},
  ask:{b:[-1.5,-1],lid:.08,m:'slant'},proud:{b:[-.2,-1.5],lid:.3,low:.26,m:'smirk'},resign:{b:[-1.5,.8],lid:.5,m:'slant'},relief:{b:[-1.6,.1],lid:.62,low:.12,m:'smile'}}
 // A narrow eye under a heavy lid. The iris has the colour of the person and hides behind the lid.
 function sharpEye(x,w,m,blink){
  const y=-.3,h=2.05*(m.wide||1),up=y-h+h*2*(m.lid||0)*.8,lo=y+h*.8-h*(m.low||0),a=x-w*1.22,b=x+w*1.12
  if(blink||m.shut)return eye(x,w,m,blink,1)
  const lids=()=>{g.beginPath();g.moveTo(a,y-.1);g.quadraticCurveTo(x-w*.5,up-.7,x+w*.35,up-.1);g.lineTo(b,y+.9);g.quadraticCurveTo(x,lo+.8,a,y-.1)}
  lids();g.fillStyle=o.white;g.fill();g.save();g.clip()
  const X=x+max(-1,min(1,r0.gaze?.[0]??.5))*w*.42,Y=y+.1+max(-1,min(1,r0.gaze?.[1]??0))*h*.3,R=w*.74*(m.dot||1)
  g.fillStyle=o.iris;g.beginPath();g.arc(X,Y,R,0,TAU);g.fill();g.fillStyle=o.line;g.beginPath();g.arc(X,Y-.1,R*.52,0,TAU);g.fill();g.fillStyle='#fff';g.fillRect(X+.1,Y-1,.9,.8)
  g.globalAlpha*=.35;g.fillStyle=o.line;g.fillRect(a,up-1,b-a,1.6);g.restore()
  g.strokeStyle=o.line;g.lineCap='round';g.lineWidth=1.35;g.beginPath();g.moveTo(o.p.f?a-1.1:a,o.p.f?y-.9:y);g.quadraticCurveTo(x-w*.5,up-.8,x+w*.4,up-.1);g.lineTo(b,y+.7);g.stroke()
 }
 function brows([n,u],hair){
  const y=-3.5;g.fillStyle=hair;g.beginPath();g.moveTo(-1.2,y+.2+u*.75);g.quadraticCurveTo(1.4,y-1.9+(u+n)*.3,4.5,y-1.2+n*.75);g.lineTo(4.7,y+.9+n*.75);g.quadraticCurveTo(1.6,y+(u+n)*.3,-1.2,y+.2+u*.75);g.fill()
  g.beginPath();g.moveTo(9.1,y+u*.6);g.quadraticCurveTo(7.8,y-1.1+(u+n)*.3,6.7,y-.7+n*.6);g.lineTo(6.8,y+.4+n*.6);g.quadraticCurveTo(7.8,y+(u+n)*.3,9.1,y+u*.6);g.fill()
 }
 const marks={
  scar(){for(const [c,w] of [[o.skin2,1.7],['#f7d9c4',.7]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-.4,-6.8);g.lineTo(1.4,-2.8);g.moveTo(2.4,1.6);g.lineTo(3.6,4);g.stroke()}},
  paint(){g.fillStyle='#fff0cf';g.beginPath();g.moveTo(1,1.5);g.lineTo(3.4,1.5);g.lineTo(2.1,7.4);g.fill()},
  brow(){g.strokeStyle=o.skin;g.lineWidth=.9;g.beginPath();g.moveTo(.9,-6.2);g.lineTo(1.9,-3);g.stroke()}
 }
 function eye(x,w,m,blink){
  const y=-.5,h=2.6*(m.wide||1)
  if(blink||m.shut){g.strokeStyle=o.line;g.lineWidth=1.1;g.beginPath();if(m.shut){g.moveTo(x-w,y-1);g.lineTo(x+w*.7,y+.4);g.lineTo(x-w,y+1.6)}else{g.moveTo(x-w,y+.3);g.quadraticCurveTo(x,y+1.5,x+w,y+.3)}g.stroke();return}
  g.fillStyle=o.white;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()
  // The pupil looks where the person looks.
  const lx=max(-1,min(1,r0.gaze?.[0]??.5))*w*.42,ly=max(-1,min(1,r0.gaze?.[1]??0))*h*.36;g.fillStyle=o.line;g.beginPath();g.ellipse(x+lx,y+ly+.2,w*.62*(m.dot||1),h*.68*(m.dot||1),0,0,TAU);g.fill()
  g.fillStyle='#fff';g.beginPath();g.arc(x+lx+.4,y+ly-.7,.55,0,TAU);g.fill()
  g.fillStyle=o.skin2;if(m.lid)g.fillRect(x-w-.3,y-h-.5,w*2+.6,h*2*m.lid+.4);if(m.low){g.fillStyle=o.skin;g.fillRect(x-w-.3,y+h-h*2*m.low*.6,w*2+.6,h*1.4)}
  g.strokeStyle=o.line;g.lineWidth=o.p.f?1.25:.95;g.beginPath();const v=y-h+h*2*(m.lid||0);g.moveTo(x-w-.2,v+.9);g.quadraticCurveTo(x,v-.7,x+w+.2,v+.7);if(o.p.f)g.lineTo(x+w+1,v-.3);g.stroke()
 }
 // A speaking mouth keeps the corners of its feeling: [left corner, right corner, how far it opens, width].
 const lips={soft:[-.2,-.7,1,1],smirk:[.5,-1.7,.8,1.1],frown:[1.2,1,.9,.92],slant:[.1,1.3,.72,.9],flat:[.6,.7,.62,.9],line:[0,-.2,.85,1.05]}
 function said([l,r,k,w],open){
  const x=5.7,y=6,a=x-2.6*w,b=x+2.9*w,top=(l+r)/2-.7,deep=1+open*4.6*k
  g.fillStyle='#4a1420';g.beginPath();g.moveTo(a,y+l);g.quadraticCurveTo(x+.2,y+top-.5,b,y+r);g.quadraticCurveTo(x+.4,y+top+deep+1.4,a,y+l);g.fill()
  if(open>.42){g.save();g.clip();g.fillStyle=o.white;g.fillRect(x-2,y+top-.6,4.2,1.1);g.restore()}
  g.stroke()
 }
 function mouth(m,open){
  const x=5.6,y=6.1;g.strokeStyle=o.line;g.lineWidth=1;g.lineCap='round';g.beginPath()
  const hole=(w,h,teeth)=>{g.fillStyle='#4a1420';g.beginPath();g.ellipse(x,y+.2,w,max(.5,h),0,0,TAU);g.fill();if(teeth){g.fillStyle=o.white;g.fillRect(x-w*.7,y+.2-h*.85,w*1.4,h*.5)}g.stroke()}
  if(open>.15&&m!=='teeth'&&m!=='grit'){if(m==='smile'){g.fillStyle='#4a1420';g.beginPath();g.moveTo(x-2.8,y-.9);g.quadraticCurveTo(x+.4,y+.2,x+3.2,y-1.1);g.quadraticCurveTo(x+.6,y+1.4+open*3.4,x-2.8,y-.9);g.fill();g.fillStyle=o.white;g.fillRect(x-1.7,y-.6,3.6,.9);return}return lips[m]?said(lips[m],open):hole(m==='o'?1.9:2.1,.7+open*2.3,open>.5)}
  if(m==='teeth'||m==='grit'){const h=1.2+open*1.4;g.fillStyle=o.white;g.beginPath();g.moveTo(x-2.8,y-.4);g.quadraticCurveTo(x+.4,y-h-.3,x+3,y-.5);g.quadraticCurveTo(x+.4,y+h+.7,x-2.8,y-.4);g.fill();g.stroke();g.beginPath();g.lineWidth=.6;g.moveTo(x-2.2,y);g.lineTo(x+2.6,y);g.moveTo(x-.6,y-1);g.lineTo(x-.6,y+1.2);g.moveTo(x+1.2,y-1);g.lineTo(x+1.2,y+1.2);g.stroke();return}
  if(m==='o')return hole(1.5,1.9)
  if(m==='smile'){g.moveTo(x-2.9,y-1);g.quadraticCurveTo(x+.4,y+2.1,x+3.1,y-1.3)}
  else if(m==='frown'){g.moveTo(x-2.3,y+1);g.quadraticCurveTo(x+.4,y-1.4,x+2.7,y+.9)}
  else if(m==='smirk'){g.moveTo(x-2.4,y+.4);g.quadraticCurveTo(x+1,y+1.1,x+3.2,y-1.7)}
  else if(m==='slant'){g.moveTo(x-2.2,y+.1);g.quadraticCurveTo(x+.6,y-.2,x+2.6,y+1.2)}
  else if(m==='wave'){g.moveTo(x-2.4,y+.4);g.quadraticCurveTo(x-1.2,y-1,x,y+.2);g.quadraticCurveTo(x+1.2,y+1.2,x+2.6,y)}
  else if(m==='soft'){g.moveTo(x-2.2,y-.1);g.quadraticCurveTo(x+.4,y+1.5,x+2.7,y-.7)}
  else{g.moveTo(x-1.9,y+(m==='flat'?.5:.2));g.lineTo(x+2.3,y+(m==='flat'?.5:0))}
  g.stroke();if(o.p.f){g.strokeStyle=o.lip;g.lineWidth=.9;g.beginPath();g.moveTo(x-1,y+1.7);g.lineTo(x+1.5,y+1.6);g.stroke()}
 }
 function features(){
  const p=o.p,m=moods[r0.dead?'pain':r0.shut?'pain':r0.mood||'']||moods[''],blink=!m.shut&&(t+(r0.id||0)*37)%230<6,open=r0.talk||0,a=open?sin(t*.9)*.35+sin(t*.53)*.3+.45:0
  if(p.kid||r0.mood==='joy'){g.globalAlpha*=.55;g.fillStyle=o.blush;g.beginPath();g.ellipse(1.4,3.6,2.1,1.3,0,0,TAU);g.fill();g.globalAlpha/=.55}
  if(p.old){g.strokeStyle=o.skin2;g.lineWidth=.7;g.beginPath();g.moveTo(-.9,1.6);g.lineTo(-2.3,2.5);g.moveTo(-1,.5);g.lineTo(-2.6,.7);g.moveTo(2.4,3.2);g.quadraticCurveTo(1.6,5,2.4,7);if(p.old>.7){g.moveTo(2,-6.6);g.lineTo(6.6,-6.7)}g.stroke()}
  if(!p.kid){sharpEye(2.1,2.15,m,blink);sharpEye(7.1,1.4,m,blink);brows(m.b,mix(o.hair,o.line,p.old>.6?.1:.4));if(p.mark)marks[p.mark]()}
  else{eye(2.5,2.1,m,blink);eye(7,1.6,m,blink)
  g.strokeStyle=mix(o.hair,o.line,p.old>.6?.1:.35);g.lineWidth=p.f?1.15:1.7;g.lineCap='round';g.beginPath();const [n,u]=m.b;g.moveTo(-.1,-4.2+u*.7);g.quadraticCurveTo(2.4,-5.3+(u+n)*.3,4.3,-4.4+n*.8);g.moveTo(5.9,-4.4+n*.8);g.quadraticCurveTo(7.4,-5.1+(u+n)*.3,8.7,-4.3+u*.7);g.stroke()}
  g.strokeStyle=o.skin2;g.lineWidth=.9;g.beginPath();g.moveTo(9.1,3.5);g.quadraticCurveTo(8,4,7.6,3.1);g.stroke()
  if(p.mask){g.fillStyle=o.col;g.fill(path('M-6 1.6Q2 .6 10.6 1.6L9.2 5Q9.4 9.6 4.9 10.8Q1 11 -2.4 8.2Q-5.4 6.4 -6 1.6Z'));g.strokeStyle=o.shade;g.lineWidth=.8;g.beginPath();g.moveTo(-3,5);g.quadraticCurveTo(3,4.4,8.6,5.4);g.stroke();faceMarks();return}
  if(p.b&&p.b!=='tache'){if(p.b==='stubble')g.globalAlpha*=.38;g.fillStyle=o.hair;g.fill(path(beards[p.b]));if(p.b==='stubble')g.globalAlpha/=.38}
  mouth(m.m,r0.shut?.5:a)
  if(p.b==='tache'||p.b==='full'||p.b==='big'||p.b==='mane'||p.b==='square'){g.fillStyle=mix(o.hair,'#ffffff',.08);g.fill(path(beards.tache))}
  if(p.g){g.strokeStyle='#d9b25e';g.lineWidth=.9;g.beginPath();g.arc(2.6,-.4,3,0,TAU);g.moveTo(9.4,-.4);g.arc(7.2,-.4,2.2,0,TAU);g.moveTo(-.4,-.6);g.lineTo(-4,-1);g.stroke();g.globalAlpha*=.25;g.fillStyle='#e8fbff';g.beginPath();g.arc(2.6,-.4,2.7,0,TAU);g.fill();g.globalAlpha/=.25}
  faceMarks()
  if(m===moods.sad||r0.wet){g.fillStyle='#bfe8ff';const v=(t/40)%1;g.beginPath();g.ellipse(1.2,2+v*5,.8,1.2*(1-v)+.4,0,0,TAU);g.fill()}
 }
 function head(r){
  const [x,y]=q[0],n=q[1],a=atan2(y-n[1],x-n[0])+PI/2,z=k*(o.p.kid?1.24:1.0),away=e<-.12,turn=max(.34,abs(e))
  group(o.skin2,[[on(n,q[0],-.1),on(n,q[0],.6),3.3*o.limb,2.9*o.limb,3]],null)
  if(o.back==='scarf'||r.tails){const p=on(n,q[0],.14);for(const [c,w,h,d] of [[o.line,8,4.9,.6],[o.shade,7,3.9,1.4],[o.col,6.9,3.4,-.2]]){g.fillStyle=flat||c;g.beginPath();g.ellipse(p[0],p[1]+d*k,w*k,h*k,a-.12*f,0,TAU);g.fill()}}
  const [back,front]=hair[o.p.h]||hair.short,hide=['straw','helm','cap','hood','crown','horns'].includes(r.hat),D=(d,c)=>{if(!d)return;g.fillStyle=flat||c;g.fill(path(d));if(!flat){g.strokeStyle=o.line;g.lineWidth=1.05;g.lineJoin='round';g.stroke(path(d))}}
  g.save();g.translate(x,y);g.rotate(a);g.scale(f*z*(away?-1:1)*(away?turn:.55+.45*turn),z)
  g.save();g.translate(-7,-2);g.rotate(max(-.7,min(.9,(r.sway||0)*(away?.006:.012))));g.translate(7,2);D(back,o.hair2);g.restore();D(o.p.kid?skull:jaw[o.p.f?1:0],away?o.hair:o.skin)
  if(!flat&&!away){
   g.fillStyle=o.skin2;g.globalAlpha*=.7;g.fill(path(o.p.kid?cheekShade:bone[o.p.f?1:0]));g.globalAlpha/=.7
   features()
   g.fillStyle=o.skin;g.strokeStyle=o.line;g.lineWidth=.9;g.beginPath();g.ellipse(-3.9,1.4,1.7,2.4,-.15,0,TAU);g.fill();g.stroke()
  }
  if(!away&&!(hide&&o.p.h==='bald')){D(front,o.p.h==='kerchief'?o.top3:o.hair);if(!flat&&fine>.5&&o.p.h!=='bald'){g.strokeStyle=o.hair3;g.lineWidth=1;g.beginPath();g.moveTo(-5.6,-8.8);g.quadraticCurveTo(-1,-12,4.6,-10.4);g.stroke()}}
  if(!flat&&(!r.hat||r.hat==='scarf'||r.hat==='mask')&&(r.tails||o.back==='scarf')&&!away){
   // The headband is the mark of every fighter.
   const v=sin(t/8)*2;for(const [c,w] of [[o.line,4.6],[o.col,2.9]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-9.4,-4.4);g.quadraticCurveTo(0,-7.6,9.2,-5.4);g.stroke()}
   for(const [c,u] of [[o.shade,3.4],[o.col,0]]){g.fillStyle=c;g.beginPath();g.moveTo(-9,-5.6);g.quadraticCurveTo(-14,-5+u+v*.4,-19,-3+u+v);g.quadraticCurveTo(-14,-1.6+u,-9,-3);g.fill()}
  }
  g.restore()
 }
 function sash({F}){
  if(flat)return;const a=F(.86,-5.4),b=F(.86,5.4),m=F(.88,2.6);if(o.p.ap){band(o.ap2,2,...a,...b);return}
  band(o.line,4.8,...a,...b);band(o.col,3.2,...a,...b);if(styles[o.hat]?.folk||r0.calm)return
  for(const v of [0,1]){const w=sin(t/10+v*1.3)*1.6-(q.vx||0)*.6;silk(v?o.shade:o.col,1.5,m[0],m[1],m[0]-f*(2+v*2)*k+w*.4*k,m[1]+6*k,m[0]-f*(3+v*4)*k+w*k,m[1]+(14-v*3)*k)}
 }
 function paint(ctx,pts,r){
  g=ctx;q=pts;k=r.k;r0=r;f=r.f;e=cos((r.turn||0)*PI/180);flat=r.flat||null;t=r.ticks||0;q.vx=r.vx||0;o=outfit(r.hat||'',r.col,r.boss,r.calm,r.who,r.id||0,r.suit||0);o.hat=r.hat
  // Seen from behind, the far arm and leg are the near ones.
  const b=e<0,A=b?[3,4,7,8]:[5,6,9,10],B=b?[5,6,9,10]:[3,4,7,8],T=trunk()
  if(!b)back(r.chain)
  arm(A[0],A[1],true);plates(A[0],true);leg(A[2],A[3],true)
  leg(B[2],B[3],false);torso(T);sash(T);head(r);if(r.hatter)r.hatter()
  arm(B[0],B[1],false);plates(B[0],false)
  if(b)back(r.chain)
 }
 const scarfed=hat=>(styles[hat]||styles['']).back==='scarf'
 return {paint,hero:hat=>'x'+(hat||''),suits:suits.length,outfit,mix,ink,scarfed,light,folk}
})()
