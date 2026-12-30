'use strict'
// Pictures of side chapter 2.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#17121c',red='#c23a2b',cream='#f6efe0'
const wood=['#a77b52','#80593f','#5a4337','#3b2d2d'],soup='#d8502e'
const LETTER=['','JEST TAM KTO?','JESTEM. A PAN KTO?','NIE PAN. HALINA. LUBI PAN ZUPĘ?','LUBIĘ. TEODOR. OGÓRKOWĄ.','OGÓRKOWA TO KWAŚNA WODA.','PRZEPRASZAM. MOŻE BYĆ POMIDOROWA. JESTEM NA 604.','JA TEŻ NA 604. OD KTÓREJ STRONY?','OD TWOJEJ. PUKAM.']
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#ffe6b022',max(1,w*.25),...p)}
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.5,y-1.5,w+3,h+3);v.rect(c,x,y,w,h);v.rect('#fff3d633',x,y,w,2)}
const oval=(v,c,x,y,a,b,r=0,o=1.8)=>{const {g}=v;if(o){g.fillStyle=ink;g.beginPath();g.ellipse(x,y,a+o,b+o,r,0,7);g.fill()}g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
const shape=(v,c,f,w=2)=>{const {g}=v;g.beginPath();f(g);g.closePath();g.fillStyle=c;g.fill();if(w){g.strokeStyle=ink;g.lineWidth=w;g.lineJoin='round';g.stroke()}}
const turn=(v,x,y,a,f,kx=1,ky=kx)=>{const {g}=v;g.save();g.translate(x,y);g.rotate(a);g.scale(kx,ky);f(g);g.restore()}
const at=(v,x,m=300)=>x>v.l-m&&x<v.r+m
const steam=(v,x,y,k=1)=>{if(v.calm)return;for(let i=0;i<3;i++){const a=(v.t/80+i/3)%1;v.soft('#ffffff',x+sin(a*6+i)*5*k,y-a*40*k,(5+a*8)*k,(6+a*9)*k,.45*(1-a))}}
let now={}
// ---- Letters. Her hand leans left, his is neat and square.
function board(v,i,x,y,w,h,o={}){
 const mine=i%2,c=v.mix(wood[0],wood[1],v.hash(i*3+1)*.8);box(v,c,x,y,w,h)
 for(let j=0;j<3;j++)v.line('#5a40372e',1.4,x+6,y+h*(.25+j*.25),x+w-6,y+h*(.25+j*.25)+sin(i+j)*2)
 for(const d of [6,w-6])v.disc('#3a2a26',x+d,y+h/2,2)
 if(o.blank)return
 const t=Lang.t(LETTER[i]),long=t.length>34,size=o.size||(long?11.5:14.5),{g}=v
 g.save();g.textAlign='center';g.textBaseline='middle'
 g.font=(mine?'italic 700 ':'700 ')+size+'px "Barlow Condensed",sans-serif'
 const W=g.measureText(t).width,k=min(1,(w-26)/W);g.translate(x+w/2+(o.side?(mine?-1:1)*max(0,(w-26-W*k)/2):0),y+h/2+1);g.rotate(mine?-.008:0);g.scale(k,1)
 g.fillStyle='#ffe9c055';g.fillText(t,.8,1.1);g.fillStyle='#2a1a18';g.fillText(t,0,0);g.restore()
}
// The three drawings, eight cuts each.
const CUTS=[
 [[-30,4,30,4],[-30,4,-20,20],[-20,20,20,20],[20,20,30,4],[-36,24,36,24],[-14,-4,-10,-14,-15,-22],[0,-4,4,-14,-1,-24],[14,-4,18,-14,13,-22]],
 [[-14,24,-16,0],[-16,0,-26,-8],[-14,-4,-12,-24],[-5,-6,-4,-28],[4,-6,6,-26],[13,-3,16,-20],[15,0,12,24],[26,-16,34,-20]],
 [[-32,-18,-6,-18,-6,14,-32,14,-32,-18],[-19,-18,-19,14],[-32,-2,-6,-2],[8,-14,33,-20,35,12,11,16,8,-14],[21,-17,23,14],[9,1,34,-4],[-36,20,-2,20],[6,22,38,17]]
]
function carved(v,k,x,y,n,s=1,c='#2a1a18',w=3){turn(v,x,y,0,()=>{for(let i=0;i<min(8,n);i++){v.line('#ffe9c066',w,...CUTS[k][i].map((a,j)=>a+(j%2?1.4:.8)));v.line(c,w*.8,...CUTS[k][i])}},s)}
// ---- The wall that reads like a conversation.
function wall(v,q,s){
 const g=s.saga,x=q.x-190,y=292,w=380,h=38,n=g.rows||0
 for(const d of [-1,1])beam(v,wood[2],14,q.x+d*200,600,q.x+d*200,276);beam(v,wood[2],14,q.x-206,280,q.x+206,280)
 if(n<8){
  // A blanket holds the place.
  const top=y+n*h,sw=v.calm?0:sin(v.t/50)*3;shape(v,'#6a5a7a',c=>{c.moveTo(x+4,top);c.lineTo(x+w-4,top);c.quadraticCurveTo(x+w-14+sw,top+(600-top)*.5,x+w-6,590);for(let i=0;i<9;i++)c.lineTo(x+w-6-(i+1)*(w-12)/9,i%2?590:582);c.quadraticCurveTo(x+12+sw,top+(600-top)*.5,x+4,top)})
  for(let i=1;i<8;i++)v.line(i%2?'#8d7a5a':'#584a68',i%2?5:3,x+i*w/8,top+6,x+i*w/8+sw*.6,580)
  for(let i=0;i<5;i++)v.disc(cream,x+20+i*(w-40)/4,top+5,2.6)
 }
 for(let i=0;i<n;i++){
  if(i===5&&g.okno)continue
  const k=i===n-1&&g.stuk?min(1,(g.time-g.stuk)/10):1
  board(v,i+1,x,y+i*h+(1-k)*16,w,h-2,{side:1})
  if(i===7&&g.rys)carved(v,g.rys-1,x+44,y+i*h+18,8,.62)
 }
 // The sixth one slides, and behind it there is a kitchen.
 if(g.okno){const Y=y+5*h;v.rect('#ffcf7a',x,Y,w,h-2);v.glow('#ffcf7a',q.x,Y+18,180,.5);v.g.save();v.g.beginPath();v.g.rect(x-2,Y-2,w+4,h+2);v.g.clip();board(v,6,x+w*g.okno*.62,Y,w,h-2,{side:1});v.g.restore()
  if(g.miska&&!g.je){const X=q.x-150+g.miska*120;bowl(v,X,Y+h-4,.8)}}
 const p=g.puk;if(p&&g.time-p.at<26){const k=(g.time-p.at)/26;for(let i=0;i<3;i++){const r=14+k*26+i*9;v.g.globalAlpha=1-k;v.g.strokeStyle='#fff3cf';v.g.lineWidth=3;v.g.beginPath();v.g.arc(p.x,500,r,p.side>0?2.4:-.7,p.side>0?3.9:.7);v.g.stroke();v.g.globalAlpha=1}}
}
const bowl=(v,x,y,k=1)=>{shape(v,cream,g=>{g.moveTo(x-20*k,y-14*k);g.lineTo(x+20*k,y-14*k);g.quadraticCurveTo(x+16*k,y,x+7*k,y);g.lineTo(x-7*k,y);g.quadraticCurveTo(x-16*k,y,x-20*k,y-14*k)});oval(v,soup,x,y-14*k,18*k,4*k);v.line(red,2*k,x-17*k,y-8*k,x+17*k,y-8*k);steam(v,x,y-20*k,k*.8)}
const cartwheel=(v,x,y,r,a)=>{oval(v,wood[2],x,y,r,r);oval(v,wood[0],x,y,r-4,r-4,0,1);for(let i=0;i<3;i++)turn(v,x,y,a+i*PI/3,()=>v.line(wood[2],3,-r+4,0,r-4,0));v.disc(ink,x,y,3)}
const things={
 wozek(v,q){const {x,y,w}=q;box(v,wood[1],x,584,w,12);for(const d of [26,w-26])cartwheel(v,x+d,606,17,x/17+d);const n=floor((584-y)/14);for(let i=0;i<n;i++)box(v,wood[(i+q.n)%2],x+4+(i*7+q.n*3)%9,584-(i+1)*14,w-10-(i*5)%11,12);v.line('#d8c39a',3,x+40,y,x+40,584);v.line('#d8c39a',3,x+w-40,y,x+w-40,584);},
 koszyk(v,q){const {x,y,w}=q;v.line(ink,3,x+w/2,190,x+w/2,y-66);v.line('#6a5a4a',3,x+8,y,x+w/2,y-66,x+w-8,y);shape(v,'#b98a4c',g=>{g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w-12,y+32);g.lineTo(x+12,y+32)});for(let i=1;i<7;i++)v.line('#7a5a34',2,x+i*w/7,y+3,x+6+i*(w-12)/7,y+30);v.disc(ink,x+w/2,188,7);},
 wiazka(v,q){const {x,y,w}=q;v.line('#d8c39a',4,700,170,x+30,y);v.line('#d8c39a',4,700,170,x+w-30,y);for(let i=0;i<3;i++)box(v,wood[i%2],x+(i*5)%9,y+i*12,w-(i*7)%13,11);v.line('#d8c39a',4,x+30,y,x+30,y+36);v.line('#d8c39a',4,x+w-30,y,x+w-30,y+36);},
 list(v,q,s){
  if(q.stoi){const n=s.saga.czyta===q.i;turn(v,q.x,q.y,-.06+.03*(q.i%3),()=>{box(v,v.mix(wood[0],wood[1],v.hash(q.i)),-15,-150,30,150);v.disc('#3a2a26',0,-140,2.4);for(let i=0;i<q.i%4+3;i++)v.line('#2a1a18',2.2,-8,-122+i*16,3+(i*q.i%3)*3,-122+i*16);if(n)v.rect('#fff3cf33',-15,-150,30,150)});return}
  const y=q.y+(v.calm?0:sin(v.t/16+q.i)*3);v.glow('#ffe9a8',q.x,y,110,.5);turn(v,q.x,y,-.07,()=>board(v,q.i,-92,-15,184,30))
 },
 sciana:wall,
 // Her side: a pot that is never quiet.
 kuchnia(v,q,s){const g=s.saga,n=g.time-(g.gar??-99),h=n<18?sin(n)*6*(1-n/18):0,X=q.x;Props.stove(v,{x:X,y:600,on:1},s);Props.table(v,{x:X+190,y:600,w:90},s);Props.bowl(v,{x:X+178,y:556,s:.9},s);Props.pot(v,{x:X-8,y:528-abs(h),s:1.25,on:1},s);steam(v,X-8,480,1.2)
  if(g.lyzka){const a=min(1,(g.time-g.lyzka)/18);turn(v,X+190,540+a*56,a*3,()=>{v.line('#c8ccd2',4,-14,0,10,0);oval(v,'#c8ccd2',14,0,7,5)})}},
 // His side: a bench with a hammer.
 warsztat(v,q,s){const g=s.saga,n=g.time-(g.mlot??-99),X=q.x;box(v,wood[0],X-62,544,124,10);for(const d of [-50,50])beam(v,wood[1],8,X+d,554,X+d,600);box(v,wood[2],X-34,570,68,6)
  turn(v,X+40,540,n<12?-.9*(1-n/12):-.1,()=>{v.line(wood[1],5,0,0,-34,0);box(v,'#6c7684',-46,-9,14,18)});for(let i=0;i<4;i++)v.line('#e0b880',3,X-40+i*11,542,X-34+i*11,538)
  if(g.pisza){box(v,wood[0],X-52,526,92,16);v.line('#2a1a18',2,X-44,534,X-20,534)}},
 // ---- The yard of the carters.
 sklad(v,q){const {x,y,w}=q;box(v,wood[2],x-w/2,y-240,w,240);for(let i=0;i<8;i++)v.rect(i%2?'#6b4c3a':'#765440',x-w/2+i*w/8,y-240,w/8,240);v.rect('#17121c',x-w/2+18,y-176,w-36,176);shape(v,'#8c3b33',g=>{g.moveTo(x-w/2-22,y-236);g.lineTo(x-w/2+20,y-290);g.lineTo(x+w/2-20,y-290);g.lineTo(x+w/2+22,y-236)});World.address(v.g,x,y-178,q.r?'605':'604',.2);if(q.r)for(let i=0;i<3;i++)box(v,wood[i%2],x-6+i*4,y-40-i*33+0,96-i*8,30)},
 szlaban(v,q,s){const {x,y}=q;beam(v,wood[2],9,x+30,y+60,x+30,y-190);turn(v,x+30,y-104,v.calm?0:sin(v.t/30)*.03,()=>{for(let i=0;i<4;i++)v.rect(i%2?cream:red,-60+i*15,-7,15,14);v.line(ink,1.6,-60,-7,0,-7);v.line(ink,1.6,-60,7,0,7)});v.glow('#ff5a4a',x+30,y-196,70,.6);v.disc('#ff6a5a',x+30,y-196,7)},
 zerdz(v,q){beam(v,wood[2],8,q.x+62,q.y,q.x+62,q.y-390);beam(v,wood[1],6,q.x+66,q.y-384,q.x-10,q.y-384);v.line(ink,2,q.x-30,q.y-352,q.x,q.y-384,q.x+30,q.y-352)},
 // ---- The board store.
 zuraw(v,q,s){const {x,y,h}=q,a=s.saga.zur||0;beam(v,wood[2],16,x-150,y+260,x-14,y-h+30);beam(v,wood[2],16,x+150,y+260,x+14,y-h+30);for(let i=0;i<4;i++){const w=44+i*34;beam(v,wood[1],6,x-w*.62,y-h+110+i*105,x+w*.62,y-h+110+i*105)}box(v,'#5d6672',x-34,y-h+16,68,26);cartwheel(v,x,y-h+50,17,a*3)},
 beczka(v,q,s){Props.barrel(v,{x:q.x,y:q.y,lie:1,s:1.1},s)},
 hustawka(v,q){turn(v,q.x,q.y-44,q.a,()=>{box(v,wood[0],-140,-6,280,12);for(let i=-3;i<4;i++)v.line('#5a403744',1.6,i*40,-4,i*40,5)})},
 worek(v,q,s){const X=q.x;beam(v,wood[2],10,X+70,600,X+70,196);beam(v,wood[2],8,X+74,204,X-20,204);v.line(ink,3,X,206,X,q.y-50);Props.sack(v,{x:X,y:q.y,s:1.5},s)},
 lina(v,q,s){const l=s.saga.lina||0;beam(v,wood[2],8,q.x-26,600,q.x-26,300);beam(v,wood[2],6,q.x-30,306,q.x+8,306);v.line('#d8c39a',3,q.x,308,q.x,q.y+l*34);box(v,red,q.x-16,q.y-2+l*34,32,9);v.line('#6a5a4a',2,q.x+4,306,1700,196,1770,204)},
 stosy(v,q){for(let i=0;i<6;i++)box(v,wood[(i+q.n|0)%2],q.x-70+(i*17)%13,q.y-14-i*14,140-(i*11)%23,12)}
}
const T=()=>SagaView.tools()
const holds={
 // Boards on the back, and one in the hands when it goes into the wall.
 listy([x,y],k,f,p,q){
  const v=T(),g=now.saga;if(!g)return;const n=g.got?.length||0
  for(let i=0;i<n;i++)turn(v,p.x-f*(9+i*3.4),p.y-34,f*(.12+i*.02),()=>{v.rect(ink,-2.6,-37,5.2,64);v.rect(v.mix(wood[0],wood[1],v.hash(i)),-1.4,-36,2.8,62)})
  if(g.niesie)turn(v,p.x,p.y-138,sin(p.x/26)*.03,()=>board(v,g.niesie,-140,-17,280,34))
 }
}
const inside=s=>Arenas.maps[s.map].id==='s2.b'
// One house, two kitchens. Each of them thinks it is the whole house.
function house(v,s){
 const l=-160,r=1660;v.rect('#241c24',l,-600,r-l,1206)
 const side=(a,b,c,d,n)=>{for(let x=a;x<b;x+=40)if(at(v,x,60)){v.rect((x-a)/40%2?c:d,x,210,min(40,b-x),390);if(n)v.disc('#ffe6b033',x+20,260+((x-a)/40%3)*90,5);else v.poly('#ffffff14',x+20,250+((x-a)/40%3)*96,x+27,262+((x-a)/40%3)*96,x+20,274+((x-a)/40%3)*96,x+13,262+((x-a)/40%3)*96)}v.rect('#2e2226',a,560,b-a,40);v.rect('#ffe6b022',a,560,b-a,2)}
 side(l,750,'#8a5248','#80493f',1);side(750,r,'#4f6e68','#47645f',0)
 v.rect('#1c151b',l,196,r-l,16);for(let i=0;i<9;i++){const x=l+i*220;v.poly('#1c151b',x,200,x+18,200,x+110,40,x+92,40)}
 for(const x of [560,940])if(at(v,x)){v.glow('#ffbe6a',x,330,230,.42);v.line(ink,2.4,x,212,x,300);shape(v,x<750?red:'#3f7f7a',g=>{g.moveTo(x-20,322);g.lineTo(x-8,298);g.lineTo(x+8,298);g.lineTo(x+20,322)});v.disc('#ffeab0',x,325,6)}
 // Her shelf: jars. His shelf: jars, labelled.
 for(const [x,c] of [[130,'#d8502e'],[1240,'#6f9a4e']]){box(v,wood[1],x-80,356,160,7);for(let i=0;i<5;i++){box(v,'#dfe6da',x-70+i*30,328,20,28);v.rect(c,x-69+i*30,336,18,19);if(x>750)v.rect(cream,x-66+i*30,340,12,8)}}
 for(const x of [40,1450]){box(v,wood[2],x-30,488,60,112);v.rect('#141018',x-24,494,48,106)}
 // The same window, twice.
 for(const x of [420,1010]){box(v,wood[2],x-40,392,80,76);v.rect('#1b2b40',x-34,398,68,64);v.disc('#ffe3a0',x+14,418,3);v.line(wood[1],4,x,398,x,462);v.line(wood[1],4,x-34,430,x+34,430)}
}
// The board on the bench, close enough to cut.
function bench(v,s){
 const g=s.saga,d=g.deska;if(!d||d.on===undefined)return;const x=1130,y=470
 if(!d.on){board(v,8,x-90,524,180,20);return}
 v.g.globalAlpha=1;v.rect('#17121cc8',x-196,y-118,392,148);v.rect('#e8c98a',x-196,y-118,392,2);v.rect('#e8c98a',x-196,y+28,392,2);board(v,8,x-180,y-24,360,48,{blank:1});v.label(Lang.t(LETTER[8]),x-66,y+6,17,'#2a1a18')
 if(d.n)carved(v,d.c,x+110,y,d.n,.86,'#2a1a18',4)
 if(d.on===1&&!d.n){for(let i=0;i<3;i++){const X=x+(i-1)*118,on=i===d.c;box(v,on?'#ffe9b0':'#8a7a66',X-46,y-106,92,68);carved(v,i,X,y-72,8,on?.98:.8,'#2a1a18',3);if(on){const k=v.calm?0:sin(v.t/8)*3;v.poly('#ffe08a',X-8,y-34+k,X+8,y-34+k,X,y-26+k)}}}
 if(g.time-(d.at??-99)<10)for(let i=0;i<6;i++)v.line('#e0b880',3,x+110+sin(i*2)*24,y-10-i*4-(g.time-d.at)*3,x+118+sin(i*2)*28,y-14-i*4-(g.time-d.at)*3)
}
SagaView.add('s2',{
 sky:(s,b)=>({k:'wagons',night:inside(s)}),
 still:s=>inside(s),nobars:()=>true,props:things,holds,
 behind(v,s){now=s;if(inside(s))house(v,s)},
 solid(v,q,s){
  const {x,y,w}=q
  if(inside(s)){const l=max(x,v.l-60),r=min(x+w,v.r+60);v.rect(ink,l,y-1.5,r-l,48);for(let a=floor(l/80)*80;a<r;a+=80){const p=max(l,a),e=min(r,a+78);if(e>p)v.rect(v.mix(wood[1],wood[2],v.hash(a/80)),p,y,e-p,16)}v.rect('#ffe6b044',l,y,r-l,2.4);v.rect('#1a141c',l,y+16,r-l,500);return true}
  if(q.h<20&&w<220){box(v,wood[0],x,y,w,11);for(const d of [14,w-14])beam(v,wood[2],7,x+d,y+11,x+d,602);v.line(wood[2],4,x+14,y+60,x+w-14,min(598,y+130));return true}
  return false
 },
 front(v,s,b){
  now=s;const g=s.saga,p=s.players[0];if(b?.k==='wozy'){v.line(ink,3,v.l,188,v.r,188);v.line('#8a8078',1.2,v.l,187,v.r,187)}
  // Whatever stands near by can be read.
  if(g.czyta){const w=300,x=max(v.l+w/2+10,min(v.r-w/2-10,p.x));board(v,g.czyta,x-w/2,p.y-190,w,36)}
  if(b?.k==='osma')bench(v,s)
  if(g.je){const e=s.players.find(p=>p.kind==='teodor');if(e){bowl(v,e.x+e.f*20,e.y-36,.8)}}
 }
})
}
