'use strict'
// Pictures of side chapter 4: one long hall under the boards, by evening lamps, by one lantern, and by day.
{
const {sin,cos,PI,min,max,abs,floor}=Math,ink='#14121c',cream='#f3e8cd',gold='#d9a94c',dgold='#9a7030',red='#b23a34',iron='#59606e'
const CASES=[560,800,1040,1280,1520],CHAIR=1740,SHOES=1960,WIN=130,REACH=430
const wave=(v,n)=>v.calm?0:sin(v.t/n)
const box=(v,c,x,y,w,h)=>{v.rect(ink,x-1.6,y-1.6,w+3.2,h+3.2);v.rect(c,x,y,w,h);v.rect('#ffffff2b',x,y,w,2.4);v.rect('#00000026',x+w*.78,y,w*.22,h)}
const beam=(v,c,w,...p)=>{v.line(ink,w+3,...p);v.line(c,w,...p);v.line('#ffffff30',max(1,w*.25),...p)}
const oval=(v,c,x,y,a,b,r=0)=>{v.g.fillStyle=c;v.g.beginPath();v.g.ellipse(x,y,a,b,r,0,7);v.g.fill()}
const shared=(v,k,q)=>{v.g.save();Props[k](v,q);v.g.restore()}
const id=s=>Arenas.maps[s.map].id
// Words on brass, broken over two lines when they are long.
function plate(v,x,y,t,w=150,z=13){
 const all=Lang.t(t).split(' '),rows=[''];for(const q of all)if((rows.at(-1)+' '+q).trim().length>w/z*1.75&&rows.at(-1))rows.push(q);else rows[rows.length-1]=(rows.at(-1)+' '+q).trim()
 const h=rows.length*(z+2)+8;box(v,gold,x-w/2,y,w,h);for(const d of [-1,1])v.disc(dgold,x+d*(w/2-5),y+5,1.8);rows.forEach((r,i)=>v.label(r,x,y+z+2+i*(z+2),z,'#3a2412','center',null));return h
}

// ---- The hall: wallpaper with small mountains, which nobody has seen either.
function hall(v,s,day){
 const {g}=v,a=max(-200,v.l-20),b=min(3100,v.r+20),A=day?'#4f8a80':'#28525a',B=day?'#437a72':'#22474f',top=-260
 v.rect(A,a,top,b-a,860)
 for(let i=floor(a/72);i*72<b;i++){v.rect(i%2?A:B,i*72,top,72,760);for(let j=0;j<7;j++){const x=i*72+36+(j%2)*36,y=-60+j*84;v.poly(day?'#6aa596':'#356870',x-15,y,x-4,y-17,x+1,y-9,x+6,y-14,x+16,y);v.rect(day?'#6aa596':'#356870',x-15,y+3,31,1.6)}}
 // Skirting, rail, floor of tiles.
 box(v,'#6a3f2c',a,504,b-a,9);v.rect('#4a2c26',a,513,b-a,87);for(let i=floor(a/96);i*96<b;i++){v.rect('#5e382c',i*96+5,522,86,66);v.rect('#7a4a36',i*96+5,522,86,3)}
 v.rect(ink,a,598,b-a,300);for(let i=floor(a/60);i*60<b;i++){const x=i*60;v.poly(i%2?'#cbbfa2':'#7f2f2c',x,600,x+60,600,x+52,616,x-8,616);v.poly(i%2?'#8a2f2c':'#d8ccae',x-8,617,x+52,617,x+40,640,x-20,640)}v.rect('#ffffff55',a,600,b-a,2)
 v.rect('#2c1d20',a,641,b-a,260)
 // Beams: the underside of the street, with its dust.
 v.rect('#241a1e',a,top,b-a,top*-1+118);for(let i=floor(a/110);i*110<b;i++)box(v,v.mix('#5b3b2b','#3f2822',v.hash(i)),i*110,92,107,26);for(let i=floor(a/470);i*470<b;i++){const x=i*470+190;beam(v,'#4c3026',20,x,118,x,504);box(v,'#6a4632',x-24,118,48,16)}
 g.save();const q=g.createLinearGradient(0,60,0,600);q.addColorStop(0,'#0c0a14aa');q.addColorStop(.5,'#0c0a1420');q.addColorStop(1,'#0c0a1400');g.fillStyle=q;g.fillRect(a,top,b-a,600-top);g.restore()
}
const lamp=(v,x,y,on)=>{const w=wave(v,50+x%9)*4;v.line(ink,3,x,118,x+w,y);if(on)v.glow('#ffcf84',x+w,y+18,170*on,.6*on);v.poly(ink,x+w-26,y+16,x+w-12,y-6,x+w+12,y-6,x+w+26,y+16);v.poly('#4f8a72',x+w-22,y+14,x+w-10,y-4,x+w+10,y-4,x+w+22,y+14);oval(v,on?'#fff0bd':'#5a5a58',x+w,y+16,11,6)}
// The window everything goes out through, with the hanging town behind.
function windowAt(v,x,day){
 const {g}=v;box(v,'#6a4632',x-64,268,128,176);v.rect(day?'#ffe7b0':'#0f2230',x-54,278,108,156)
 g.save();g.beginPath();g.rect(x-54,278,108,156);g.clip();for(let i=0;i<4;i++){const h=40+v.hash(i)*60,X=x-52+i*28;v.rect(day?'#c99a68':'#0a161f',X,278,24,h);if(!day||i%2)v.rect('#ffc05a',X+7,278+h-22,8,9)}if(day){v.soft('#ffffff',x,400,90,60,.6)}g.restore()
 v.line('#6a4632',5,x,278,x,434);v.poly('#6a4632',x+54,278,x+92,262,x+92,448,x+54,434);v.rect(day?'#fff0c8':'#1d3a48',x+62,282,22,146);box(v,'#7d5238',x-74,442,150,10)
}
function entrance(v){
 box(v,red,214,186,336,58);v.rect('#8c2a2a',214,232,336,12);v.label(Lang.t('MUZEUM LĄDU'),382,222,34,cream,'center',null);for(let i=0;i<8;i++)v.poly(i%2?red:cream,214+i*42,244,256+i*42,244,235+i*42,262)
 box(v,'#6a4632',232,520,86,80);v.rect('#0f1a22',242,452,66,58);box(v,'#8a5a3c',224,440,102,12);beam(v,'#8a5a3c',6,230,450,230,522);beam(v,'#8a5a3c',6,320,450,320,522);plate(v,275,540,'KASA',62,16)
}
function posters(v,day){
 const sheet=(x,y,w,h,rows,c=cream)=>{v.g.save();v.g.translate(x,y);v.g.rotate((v.hash(x)-.5)*.05);box(v,c,-w/2,0,w,h);rows.forEach(([t,z],i)=>v.label(Lang.t(t),0,rows.slice(0,i+1).reduce((a,q)=>a+q[1]*1.18,4),z,'#3a2020','center',null));v.g.restore()}
 sheet(690,222,152,72,[['NIE DOTYKAĆ LĄDU',18],['LĄD TEŻ NIE LUBI',14]]);sheet(920,214,150,66,[['CISZA',26],['(PATRZ SŁOIK)',14]],'#e2d5b2');sheet(1400,218,168,72,[['ZWIEDZAĆ W PRAWO',18],['LĄD JEST TAM PONOĆ',14]]);sheet(1850,220,150,70,[['PAMIĄTKI',22],['NA RATY',18]],'#e6c98a')
 // The founder, by the founder.
 box(v,gold,1090,176,96,122);v.rect('#2c3a4a',1099,185,78,104);v.person(1138,288,'#d2a24c','plume',1,1.15,'portret')
 void day
}

// ---- What there is to see
const icons={
 0(v,x,y){v.poly(ink,x-22,y,x-15,y-19,x+4,y-25,x+21,y-12,x+23,y);v.poly('#8f949e',x-19,y-1,x-13,y-17,x+4,y-22,x+18,y-11,x+20,y-1);v.poly('#c3c8ce',x-13,y-17,x+4,y-22,x+2,y-12,x-9,y-9)},
 1(v,x,y){v.g.save();v.g.translate(x,y-24);v.g.rotate(-.5);beam(v,'#c3cbd2',5,-2,0,30,0);oval(v,ink,-12,0,14,9.6);oval(v,'#c3cbd2',-12,0,12,7.6);oval(v,'#8b949e',-12,1,8,4.6);v.g.restore()},
 2(v,x,y){v.disc(ink,x,y-24,24);v.disc(gold,x,y-24,21);v.disc(cream,x,y-24,16.5);v.poly(red,x-13,y-24,x,y-28,x,y-20);v.poly(iron,x+13,y-24,x,y-28,x,y-20);v.disc(ink,x,y-24,3);v.disc(iron,x-9,y-24,1.8)},
 3(v,x,y){box(v,gold,x-29,y-58,58,58);v.rect('#e9ddbd',x-23,y-52,46,46);v.soft('#1d2b26',x-2,y-34,17,14,.9);v.soft('#1d2b26',x+7,y-27,13,10,.9);v.line('#38453f',4,x+1,y-24,x+5,y-8)},
 4(v,x,y,o){v.g.beginPath();v.g.roundRect(x-18,y-42,36,42,7);v.g.fillStyle=ink;v.g.fill();v.g.beginPath();v.g.roundRect(x-15.5,y-39.5,31,37,5);v.g.fillStyle='#a9cfd2';v.g.fill();v.rect('#ffffff99',x-11,y-35,4,26);if(!o)box(v,red,x-16,y-50,32,8);else box(v,red,x+24,y-8,30,7);v.rect(cream,x-9,y-24,20,13);v.label('…',x+1,y-14,15,ink,'center',null)}
}
const NAMES=['KAMYK Z LĄDU. JEDYNY','ŁYŻKA LĄDOWA','KOMPAS LĄDOWY','CIEŃ DRZEWA','CISZA Z LĄDU'],AFTER=['','NIE WIEM','CZYJEŚ','PROSZĘ NIE CZYŚCIĆ']
const pedestal=(v,x)=>{box(v,'#6d4634',x-38,536,76,64);v.rect('#855a40',x-32,544,64,48);box(v,'#8d6146',x-44,528,88,10)}
const glass=(v,x,h=84)=>{const {g}=v;g.fillStyle='#bfe8ea22';g.fillRect(x-37,528-h,74,h);g.strokeStyle=ink;g.lineWidth=5;g.strokeRect(x-37,528-h,74,h);g.strokeStyle=gold;g.lineWidth=2.4;g.strokeRect(x-37,528-h,74,h);v.poly('#ffffff2e',x-30,528-h+6,x-14,528-h+6,x-30,528-h+44)}
const shoe=(v,x,y,f=1)=>{const {g}=v;g.save();g.translate(x,y);g.scale(f,1);v.poly(ink,-17,1,-17,-16,-5,-17,2,-9,17,-6,19,1);v.poly('#e9e6de',-15,-3,-15,-14,-6,-15,1,-7,15,-4,16,-2);v.poly('#8b8782',-15,-3,16,-2,17,0,-15,0);v.soft('#77736d',12,-5,8,4,.8);v.line('#aaa49a',1.4,-3,-11,2,-14);v.line('#aaa49a',1.4,0,-9,5,-11);g.restore()}
function chair(v,x,y,f=1,k=1){const {g}=v;g.save();g.translate(x,y);g.scale(f*k,k);beam(v,'#9a6a42',5,-15,0,-15,-60);beam(v,'#9a6a42',5,15,0,15,-28);for(const h of [-56,-46])beam(v,'#b37e50',5,-15,h,-13,h+.1);box(v,'#b37e50',-19,-33,38,7);beam(v,'#9a6a42',4,-15,-12,15,-12);box(v,'#b37e50',-18,-62,6,22);g.restore()}
const wax=['#c9b79a','#b9a68e','#cdbba6','#b7a99a','#c6b08c'],hats=['straw','helm','bun','cap','beard']
const things={
 gablota(v,q,s){
  pedestal(v,q.x);if(q.on||q.on===undefined)icons[q.n](v,q.x,526,q.n===4&&s.saga.b?.open);else oval(v,'#2b1c1a55',q.x,526,17,3);glass(v,q.x);if(!s.saga.dusk||s.players.some(p=>!p.npc&&!p.team&&abs(p.x-q.x)<160))plate(v,q.x,546,NAMES[q.n],92,13)
  if(q.n===0){box(v,'#8a5a3c',q.x+50,574,46,26);for(let i=0;i<4;i++)v.disc(ink,q.x+59+i*9,572-i%2*5,7),v.disc('#8f949e',q.x+59+i*9,572-i%2*5,5.4)}
 },
 krzeslo(v,q){if(q.f===undefined){box(v,'#6d4634',q.x-42,584,84,16);chair(v,q.x,584,1,1.15);plate(v,q.x,470,'KRZESŁO, KTÓRE SIĘ NIE KOŁYSZE',118,13);v.line(ink,2,q.x-40,470,q.x-40,452)}else chair(v,q.x,600,q.f,1.15)},
 butki(v,q,s){const n=s.world.f['s4.label'],shown=n&&(s.saga.b?.q>=10);if(s.saga.b?.q>=5)v.glow('#ffe9b0',q.x,506,120,.5);pedestal(v,q.x);v.poly(ink,q.x-34,528,q.x-28,506,q.x+28,506,q.x+34,528);v.poly('#8c2f3c',q.x-31,527,q.x-26,509,q.x+26,509,q.x+31,527);for(const [d,f] of [[-10,-1],[12,1]]){v.g.save();v.g.translate(q.x+d,507);v.g.scale(1.3,1.3);shoe(v,0,0,f);v.g.restore()}glass(v,q.x);if(shown){for(const d of [-1,1])v.line(ink,2.4,q.x+d*50,404,q.x+d*30,370);plate(v,q.x,402,AFTER[n],128,18)}if(!shown){v.g.setLineDash([5,4]);v.g.strokeStyle='#cfae7a88';v.g.lineWidth=2;v.g.strokeRect(q.x-34,550,68,24);v.g.setLineDash([])}},
 wosk(v,q,s){
  const f=q.f||1,n=q.n===9?0:q.n,b=s.saga.b||{},j=q.shake&&!v.calm?sin(v.t*1.7)*2:0;box(v,'#4a3a40',q.x-26,592,52,8)
  if(q.n===9&&q.wax){
   // Good work, apart from the slippers.
   v.person(q.x+j,592,wax[2],hats[1],f,1.02,'wosk9');for(const d of [-1,1])oval(v,red,q.x+d*10,593,10,5);if(b.carry&&q.item>=0){v.g.save();v.g.translate(q.x+f*24,556);v.g.scale(.62,.62);icons[q.item](v,0,0);v.g.restore()}
  }else if(q.n===9){
   // A sheet, two holes, slippers.
   const {g}=v,x=q.x+j,w=q.go&&!q.lit?wave(v,4)*3:0;for(const d of [-1,1])oval(v,red,x+d*10+w*d,594,10,5);g.beginPath();g.moveTo(x-25,588);g.quadraticCurveTo(x-23,520,x-13,500);g.quadraticCurveTo(x,486,x+13,500);g.quadraticCurveTo(x+23,520,x+25,588);for(let i=0;i<5;i++)g.quadraticCurveTo(x+20-i*10,596,x+15-i*10,588);g.closePath();g.fillStyle='#d9d2c2';g.fill();g.strokeStyle=ink;g.lineWidth=2.6;g.stroke();for(const d of [-1,1]){oval(v,ink,x+f*4+d*5,512,3.6,4.6);v.line('#b5ac99',2,x+d*12,530,x+d*16,582)};if(b.carry&&q.item>=0){g.save();g.translate(x+f*22,556);g.scale(.62,.62);icons[q.item](v,0,0);g.restore()}
  }else{
   v.g.save();if(q.off){v.g.beginPath();v.g.rect(q.x-60,533,120,80);v.g.clip()}v.person(q.x,592,wax[n],hats[n],f,1.02,'wosk'+q.id);v.g.restore();if(q.off){v.g.save();v.g.translate(q.x+34,612);v.g.beginPath();v.g.rect(-30,-34,60,34);v.g.clip();v.person(0,58,wax[n],hats[n],f,1.02,'glowa'+q.id);v.g.restore()}
  }
 },
 przescieradlo(v,q){v.poly(ink,q.x-42,600,q.x-26,584,q.x-4,590,q.x+14,580,q.x+42,600);v.poly('#d9d2c2',q.x-37,599,q.x-24,587,q.x-4,593,q.x+14,583,q.x+37,599);for(const d of [0,1])oval(v,ink,q.x-8+d*12,595,3,2)},
 globus(v,q){model(v,q.x+(q.shake&&!v.calm?sin(v.t*2)*2:0),492,108,q.a||0);box(v,'#6d4634',q.x-70,584,140,16);if(!q.shake)for(const d of [-1,1])beam(v,'#8d6146',9,q.x+d*62,584,q.x+d*84,520);plate(v,q.x,566,'MODEL LĄDU. SKALA 1 DO NIE WIADOMO',150,13)},
 polowki(v,q){for(const d of [-1,1]){v.g.save();v.g.translate(q.x+d*52,d<0?600:598);v.g.rotate(d*.16);v.g.beginPath();v.g.rect(d<0?-112:0,-220,112,220);v.g.clip();model(v,0,-108,106,0);v.g.restore()}for(let i=0;i<16;i++)box(v,i%4?cream:'#e6b878',q.x-70+v.hash(i)*130,594-v.hash(i+4)*10,15,7);plate(v,q.x,566,'MODEL LĄDU. TERAZ TEŻ OD ŚRODKA',150,13)},
 wyjscie(v,q,s){const b=s.saga.b||{};for(const d of [-1,1])box(v,'#6a4632',q.x-140+(d>0?0:-30)-(d>0?0:0)+(d>0?250:0),300,30,300);box(v,'#7d5238',q.x-190,268,350,36);box(v,red,q.x-130,210,230,46);v.label(Lang.t('WYJŚCIE. LĄD ZOSTAJE'),q.x-15,241,22,cream,'center',null);if(b.stop)jam(v,s,b)}
}
// The Land as somebody imagines it who has only ever had newspapers.
function model(v,x,y,r,a){
 const {g}=v;g.save();g.translate(x,y);g.rotate(a);v.disc(ink,0,0,r+4);v.disc('#4f93a0',0,0,r);g.beginPath();g.arc(0,0,r,0,7);g.clip()
 for(const [c,p] of [['#7fa84c',[-60,-70,10,-88,40,-40,-5,-10,-50,-22]],['#93b85c',[20,20,80,-5,96,50,50,86,10,60]],['#7fa84c',[-92,20,-40,10,-30,56,-70,76]]])v.poly(c,...p.map(q=>q*r/108))
 v.poly('#d8ccae',-20*r/108,-52*r/108,-4*r/108,-78*r/108,14*r/108,-48*r/108);for(let i=0;i<9;i++){g.save();g.rotate(i*.7);g.fillStyle='#f3e8cd55';g.fillRect(r*.3,-9,r*.5,18);g.fillStyle='#3a202033';for(let j=0;j<3;j++)g.fillRect(r*.34,-6+j*5,r*.4,1.6);g.restore()}
 v.label(Lang.t('LĄD'),0,r*.1,r*.3,'#3a2020','center',null);v.label('?',r*.55,-r*.35,r*.32,'#3a2020','center',null);v.soft('#ffffff',-r*.4,-r*.5,r*.4,r*.3,.35);v.soft('#000000',r*.4,r*.5,r*.7,r*.6,.3);g.restore()
}
// Split in the doorway: tickets all the way through.
function jam(v,s,b){
 const k=b.split?min(1,(b.t-b.split)/26):0,x=b.x+40;if(!k)return model(v,x,488,112,(b.roll||0)/112)
 const {g}=v;for(const d of [-1,1]){g.save();g.beginPath();g.rect(d<0?x-130-k*46:x+k*46,300,130,300);g.clip();model(v,x+d*k*46,488,112,.4);g.restore()}
 for(let i=0;i<54;i++){const u=min(1,k*1.6),y0=430+v.hash(i)*120,fall=min(1,(b.t-b.split)/(40+v.hash(i+3)*50)),X=x+(v.hash(i+9)-.5)*(70+k*230),Y=y0+(600-y0-v.hash(i+5)*34*(1-abs(X-x)/170))*fall;g.save();g.translate(X,Y);g.rotate(v.hash(i)*6);g.globalAlpha=u;g.fillStyle=ink;g.fillRect(-10,-6,20,12);g.fillStyle=i%4?cream:'#e6b878';g.fillRect(-8.6,-4.6,17.2,9.2);g.fillStyle='#b23a34';g.fillRect(-6,-1,9,2);g.restore()}
}
const holds={
 latarka([x,y],k,f){const v=SagaView.tools();v.line(ink,3,x,y,x+3*f,y+8*k);box(v,gold,x-6*k+3*f,y+8*k,12*k,15*k);v.rect('#fff2c0',x-3.4*k+3*f,y+11*k,6.8*k,9*k);v.glow('#ffd98a',x+3*f,y+15*k,46*k,.7)},
 lupa([x,y],k,f){const v=SagaView.tools();v.line(ink,5*k,x,y,x+9*f*k,y-10*k);v.disc(ink,x+15*f*k,y-17*k,10*k);v.disc(gold,x+15*f*k,y-17*k,8.4*k);v.disc('#cdebec',x+15*f*k,y-17*k,6.2*k)},
 krzeslo4([x,y],k,f){chair(SagaView.tools(),x+10*f,y+18*k,f,k)}
}
for(const n of [1,2,3])holds['lup'+n]=(h,k,f,p)=>{const v=SagaView.tools(),x=p.x-14*p.f,y=p.y-p.h*.52;v.g.beginPath();v.g.ellipse(x-6*p.f,y,(13+n*4)*k,(15+n*4)*k,0,0,7);v.g.fillStyle=ink;v.g.fill();v.g.beginPath();v.g.ellipse(x-6*p.f,y,(11+n*4)*k,(13+n*4)*k,0,0,7);v.g.fillStyle='#8a6a48';v.g.fill();v.line(ink,3,x,y-14*k,x+16*p.f,y-6*k)}

// ---- The long way down: a street of scaffolds under the boards.
function run(v,s,b){
 const {g}=v,a=v.l-60,z=v.r+60
 for(let i=floor(a/330);i*330<z;i++){const x=i*330+v.hash(i)*90,h=150+v.hash(i+3)*150;v.rect('#142a34',x,92,210,h);v.rect('#1c3a44',x+6,92,198,h-6);for(let j=0;j<3;j++)if(v.hash(i*7+j)>.35){v.rect('#ffbe5e',x+26+j*58,118+(j%2)*46,26,30);v.glow('#ffbe5e',x+39+j*58,133+(j%2)*46,50,.35)}v.poly('#142a34',x-10,92+h,x+220,92+h,x+190,116+h,x+20,116+h)}
 v.rect('#241a1e',a,-260,z-a,352);for(let i=floor(a/110);i*110<z;i++)box(v,v.mix('#5b3b2b','#3f2822',v.hash(i)),i*110,70,107,24)
 for(let i=floor(a/420);i*420<z;i++){const x=i*420+130;v.line(ink,4,x,94,x,170);lamp(v,x,190,1)}
 for(const [x,t] of [[1180,'UWAGA, DZIURA'],[2780,'TU TEŻ'],[4360,'I TU']]){beam(v,'#6a4632',6,x,600,x,520);box(v,cream,x-62,488,124,34);v.label(Lang.t(t),x,512,18,'#3a2020','center',null)}
 void b;void g
}
function bridge(v,q){const a=max(q.x,v.l-60),b=min(q.x+q.w,v.r+60);if(b<a)return;v.rect(ink,a,q.y-2,b-a,q.h>30?46:20);for(let i=floor(a/70);i*70<b;i++){const x=max(a,i*70),w=min(b,i*70+68)-x;if(w>0){v.rect(v.mix('#a9744a','#855635',v.hash(i)),x,q.y,w,q.h>30?18:14);v.rect('#ffe3b444',x,q.y,w,2.4);if(q.h>30)v.rect('#4a2e24',x,q.y+20,w,22)}}
 if(q.h>30)for(let x=q.x+20;x<q.x+q.w;x+=260)if(x>a-20&&x<b){beam(v,'#5b3b2b',12,x,q.y+44,x,q.y+400);beam(v,'#5b3b2b',7,x,q.y+190,min(q.x+q.w-10,x+130),q.y+44)}else;else for(const d of [18,q.w-18])v.line('#c8a870',3,q.x+d,q.y,q.x+d,94)}

// ---- Night with a hole in it
function night(v,s,k){
 const {g}=v,c=g.canvas,keep=night.c||=document.createElement('canvas'),z=.5,w=Math.ceil(c.width*z),h=Math.ceil(c.height*z);if(keep.width!==w||keep.height!==h){keep.width=w;keep.height=h}
 const q=keep.getContext('2d'),m=g.getTransform();q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);q.fillStyle='rgba(5,8,18,'+.93*k+')';q.fillRect(0,0,w,h);q.setTransform(m.a*z,m.b*z,m.c*z,m.d*z,m.e*z,m.f*z);q.globalCompositeOperation='destination-out'
 for(const p of s.players){if(p.npc||p.dead)continue
  if(s.saga.out){const x=p.x,y=p.y-40,r=q.createRadialGradient(x,y,6,x,y,60);r.addColorStop(0,'rgba(0,0,0,.6)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(x-60,y-60,120,120);continue}
  const x=p.x+p.f*14,y=p.y-46,r=q.createRadialGradient(x,y,10,x,y,96);r.addColorStop(0,'rgba(0,0,0,.95)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(x-100,y-100,200,200)
  const l=q.createLinearGradient(x,0,x+p.f*(REACH+50),0);l.addColorStop(0,'rgba(0,0,0,1)');l.addColorStop(.82,'rgba(0,0,0,.92)');l.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=l;for(const e of [0,1,2]){q.globalAlpha=.55;q.beginPath();q.moveTo(x,y-6);q.lineTo(x+p.f*(REACH+50),y-120-e*16);q.lineTo(x+p.f*(REACH+50),y+66+e*8);q.lineTo(x,y+6);q.fill()}q.globalAlpha=1
 }
 g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(keep,0,0,c.width,c.height);g.restore()
 // Eyes are for the dark only. Wax has none.
 for(const o of s.saga.props)if(o.k==='wosk'&&o.n===9&&!o.lit&&(s.saga.b?.t||0)>200&&!(!v.calm&&v.t%170<8))for(const d of [-1,1]){v.glow('#ffe48a',o.x+(o.f||1)*4+d*6,512,12,.8*k);oval(v,'#fff4b8',o.x+(o.f||1)*4+d*6,512,3,4)}
 if(!s.saga.out)for(const p of s.players)if(!p.npc&&!p.dead){const x=p.x+p.f*14,y=p.y-46;v.g.globalAlpha=.09*k;v.poly('#ffdf9a',x,y,x+p.f*REACH,y-122,x+p.f*REACH,y+48);v.g.globalAlpha=1}
}
const TAGS=['STRAŻNICZKA. NIE KARMIĆ','BIEGACZKA, WOSK','TRZECIA OD LEWEJ']
SagaView.add('s4',{
 props:things,holds,bare:true,still:true,noedge:true,
 sky:s=>({k:'under',night:id(s)!=='s4.c'}),
 solid(v,q,s){if(id(s)==='s4.b')bridge(v,q);return true},
 wall(v,q,s){const b=s.saga.b||{};model(v,q.x-90,488,112,(b.roll||0)/112);if(!v.calm)for(let i=0;i<5;i++)v.soft('#d8c6a4',q.x-150-i*36+sin(v.t/5+i)*12,592-i*7,26,18,.35)},
 behind(v,s,b){
  const k=id(s);if(k==='s4.b')return run(v,s,b)
  const day=k==='s4.c',on=day?0:s.saga.dark?1-s.saga.dark:s.saga.dusk?.45:1
  hall(v,s,day);windowAt(v,WIN,day);entrance(v);posters(v,day);for(const x of [582,806,1040,1250,1610,2030,2300])lamp(v,x,196,on)
  if(day)for(const x of [130,1040,1960]){v.g.globalAlpha=.16;v.poly('#fff0bd',x-60,118,x+60,118,x+260,600,x-10,600);v.g.globalAlpha=1}
  box(v,'#6a4632',2552,300,20,300);shared(v,'door',{x:2620,y:600,s:1.3,n:2})
 },
 front(v,s,b){
  const dark=s.saga.dark||0,dusk=s.saga.dusk||0;if(!b)return
  if(dark&&id(s)==='s4.a')night(v,s,dark)
  else if(dusk&&id(s)==='s4.a'){v.g.globalAlpha=.22;v.rect('#07101e',v.l,v.top-20,v.r-v.l,v.low-v.top+40);v.g.globalAlpha=1
   for(const c of s.saga.cones){const f=abs(c.a)<1.5?1:-1;v.g.globalAlpha=.2;v.poly('#ffe09a',c.x,c.y,c.x+f*c.len,c.y-66,c.x+f*c.len,600,c.x+f*40,600);v.g.globalAlpha=1;oval(v,'#ffe09a44',c.x+f*c.len*.62,601,c.len*.4,7)}}
  // Who stands in the light gets a label, like everything here.
  if(b.k==='skok'&&!b.fin){for(const p of s.players){if(!p.npc&&b.stat?.includes(p.id))plate(v,p.x,614,TAGS[(b.fig||0)%3],150,14);if(p.kind==='hipolit'&&p.pose==='arms')plate(v,p.x,p.y-146,'WŁAŚCICIEL. WOSK, SKÓRA, DŁUGI',158,14)}
   if(b.warn>2){const q=s.players.find(p=>!p.npc);if(q)v.label('!',q.x,q.y-116,34+b.warn,'#ffd23f')}}
 }
})
}
