'use strict'
// The menu lives where the hero stopped, and keeps living once the story is over. Words of the last page.
{
const {sin,cos,min,max,PI,floor}=Math
const red='#ff5a3c',folk=(id,f=1,mood='ease')=>{const q=SagaCast.people[id];return {col:q[1],hat:q[2],size:q[3]||1,mood,f}}
// Where the story stands: sky, hour, who walks along.
const road={ch1:['tail',0,[]],ch2:['wagons',0,['bronia','olek']],ch3:['party',0,['bronia','olek']],ch4:['under',0,['pipa']],ch5:['lean',0,['bronia']],ch6:['gale',1,['olek']],ch7:['front',0,['bronia','olek']],ch8:['pier',1,[]],ch9:['spur',0,['olek','bronia']]}
let hailed=-1e9,now=0
const days=()=>{try{const t=+JSON.parse(localStorage['brawl.parted']||'0');return t?max(0,(Date.now()-t)/864e5):0}catch{return 0}}
function menu(w){
 const me={mood:'ease'}
 if(!w)return {cast:'hero',who:[me],lamps:0,sky:'tail',night:false}
 if(w.ends.length&&!w.beat&&w.last)return after(w,me)
 const at=road[w.at]||road[Saga.tales[w.at]?.near]||road.ch1
 return {cast:'hero',who:[me,...at[2].map(k=>folk(k))],lamps:0,sky:at[0],night:!!at[1]}
}
// Every lamp out there is somebody. Seven were always lit; the rest is whoever really got off. An empty place stays dark.
const slow=t=>.88+.12*sin(t/30),pulse=(n,at)=>t=>{const k=(t/n+at)%1;return k<.06?.35:1}
const LOW=[[0,slow],['kluska',pulse(330,.9)],[0,pulse(330,0)],['zofia',pulse(330,.96)],[0,slow],['lena',pulse(210,0)],['wit',pulse(210,0)],[0,slow],['bec',t=>1.15+.1*sin(t/14)],['tragarz',pulse(270,.4)],[0,slow],['hipolit',slow,16],[0,slow],['sasiadka',pulse(390,.2)],[0,slow]]
const lowstars=f=>LOW.map(([name,beat,low])=>({name,beat,low,on:!name||f['los.'+name]===1?1:0}))
// One lamp here, one far away and a little smaller every day. Tap the hero and somebody answers.
function after(w,me){
 const [side,kl]=w.last.split('-'),near=side==='bridge'?[folk('olek')]:kl==='caught'?[folk('dorota')]:[folk('kluska',-1),folk('dorota')]
 return {cast:'hero',who:[me,...near],lamps:1,sky:side==='bridge'?'spur':'pier',night:true,hail:()=>{hailed=now},far:(g,W,H,t,calm)=>far(g,W,H,t,calm,side,kl,w.f||{})}
}
function far(g,W,H,t,calm,side,kl,f){
 now=t;const tall=H>W,u=H/720,k=.55+.45/(1+days()/9),x=W*(tall?.16:.55),y=H*(tall?.37:.66),age=t-hailed-110,on=age>0&&age<420
 const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#060a18e0');q.addColorStop(.6,'#0a1126cc');q.addColorStop(1,'#0a112640');g.fillStyle=q;g.fillRect(0,0,W,H)
 lowstars(f).forEach((o,i,all)=>{if(!o.on)return;const d=i-all.length/2,X=x+d*W*.024+sin(i*7)*7*u,Y=y+(12+sin(i*3)*6+(o.low||0)*.5)*u,r=(o.name?5:3.6)*u*k*o.beat(calm?0:t);World.soft(g,X,Y,r*3,r*2.4,'#ffc46a',.6);World.soft(g,X,Y,r*.7,r*.7,'#fff4d0',1)})
 const a=on&&!calm?-age*.17:PI/2,R=on?20*u*k*min(1,age/40,(420-age)/40):0,X=x+cos(a)*R,Y=y-16*u+sin(a)*R
 World.soft(g,X,Y,(on?46:26)*u*k,(on?40:20)*u*k,'#ff8a4a',on?.8:.55);World.soft(g,X,Y,5*u*k,5*u*k,'#fff0d0',1)
}
// Title, remark: told by where things ended, never by how well.
const pages={
 'bridge-caught':['Dalej','Na kładce przybył rządek pomidorów. Podlewa je ktoś, kto dziękuje z opóźnieniem.','Grusza jedzie z wami. Rośnie prosto.'],
 'bridge-let':['Dalej','Trzecia lampa od lewej mruga za wcześnie, a ta najmniejsza chwilę po niej.','Olek pyta każdego na drabinie. Dziś ktoś odpowiedział: wieszam firanki.'],
 'bridge-offered':['Dalej','Najmniejsza lampa odpowiada od razu. To znaczy prawie.','Koniec szarfy wyblakł od słońca. Z jednej strony.'],
 'stone-caught':['Na miejscu','Światła Mostu maleją z każdą nocą. Ktoś z daleka macha gruszą.','Knot przycina się co godzinę. Dorota sprawdza.'],
 'stone-let':['Na miejscu','Na sąsiednim filarze ktoś gotuje kluski. Czuć je przy zachodnim wietrze.','Olek melduje: prosto. Sekundę po czasie.'],
 'stone-offered':['Na miejscu','Niedziele są u pana Kluski. Trzeba przynieść własne krzesło.','Lamp przybywa. Dorota pożycza krzesła.']
}
function credits(s){
 try{if(!localStorage['brawl.parted'])localStorage['brawl.parted']=JSON.stringify(Date.now())}catch{}
 const [title,text,last]=pages[s.ending]||pages['stone-offered'],w=s.world
 // One more evening waits in the journal. It is only ever mentioned here.
 return [title,text,Lang.t(last)+(w.done.includes('s7')?'':' '+Lang.t('W dzienniku czeka: Niedziela.'))]
}
SagaView.lowstars=lowstars;SagaView.menu=menu;SagaView.credits=credits
Lang.add(String.raw`
W dzienniku czeka: Niedziela.=>Waiting in the journal: Sunday.
Dalej=>Onward
Na miejscu=>Here
Na kładce przybył rządek pomidorów. Podlewa je ktoś, kto dziękuje z opóźnieniem.=>There's a new row of tomatoes on the walkway. Whoever waters them says thank you a little late.
Grusza jedzie z wami. Rośnie prosto.=>The pear tree is travelling with you. It's growing straight.
Trzecia lampa od lewej mruga za wcześnie, a ta najmniejsza chwilę po niej.=>Third lamp from the left blinks too early, and the smallest just after.
Olek pyta każdego na drabinie. Dziś ktoś odpowiedział: wieszam firanki.=>Olek asks everyone on a ladder. Today's answer: I'm hanging curtains.
Najmniejsza lampa odpowiada od razu. To znaczy prawie.=>The smallest lamp answers straight away. Well, almost.
Koniec szarfy wyblakł od słońca. Z jednej strony.=>The end of the scarf has faded in the sun. On one side.
Światła Mostu maleją z każdą nocą. Ktoś z daleka macha gruszą.=>The Bridge's lights shrink every night. Somebody afar is waving a pear tree.
Knot przycina się co godzinę. Dorota sprawdza.=>The wick gets trimmed every hour. Dorota checks.
Na sąsiednim filarze ktoś gotuje kluski. Czuć je przy zachodnim wietrze.=>On the next pier somebody is making dumplings. You can smell them when the wind's in the west.
Olek melduje: prosto. Sekundę po czasie.=>Olek reports: straight. One second late.
Niedziele są u pana Kluski. Trzeba przynieść własne krzesło.=>Sundays are at Mr Kluska's. Bring your own chair.
Lamp przybywa. Dorota pożycza krzesła.=>More lamps every week. Dorota lends out chairs.
`)
}
