// Shared key-only strategies. drive(g,max,mode) plays until the chapter ends; returns per-beat ticks.
const {start}=require('../play.cjs')
const LAMP=2726
function brain(g,mode){
 const b=g.bits,s=g.s,p=g.p,bt=g.g.b,i=g.ticks;if(!p||p.dead)return 0
 if(s.phase==='talk')return i%110===0?b.HIT:0
 if(mode.idle&&(bt.t<2400||mode.idle===2))return 0
 const alt=(k,n=8)=>i%n<2?k:0,goUse=x=>Math.abs(p.x-x)<26?alt(b.HIT,12):g.way(x)
 const rideMash=p.stun&&!p.part&&p.ground<0||p.rides
 if(rideMash)return mode.nomash?0:alt(b.HIT|b.JUMP,6)
 const straz=s.players.filter(q=>q.tag==='straz'&&q.team===1&&!q.dead).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x)),near=straz[0]
 const fight=(foe)=>{const d=foe.x-p.x;if(Math.abs(d)>70||Math.abs(foe.y-p.y)>80)return g.way(foe.x);return (d>0?b.RIGHT:b.LEFT)*(i%9===0?1:0)|(i%12<2?(i%48>35?b.HEAVY:b.HIT):0)}
 switch(g.beat){
  case 'sen3':return g.dreamer()
  case 'lampa':return goUse(LAMP)
  case 'drabina':return goUse(1130)
  case 'lawka':return !bt.up?alt(b.HIT,10):g.way(1500)
  case 'pranie':if(near&&!mode.peace&&Math.abs(near.x-p.x)<110)return fight(near);return goUse(LAMP)
  case 'kapusta':if(bt.war&&g.g.oil<.35&&!(near&&Math.abs(near.x-p.x)<90))return goUse(LAMP);if(!near)return 0;if(mode.peace){const dd=near.x-p.x;return Math.abs(dd)<260?g.way(dd>0?1300:2600):0}return fight(near)
  case 'przerwa':{const o=s.players.find(q=>q.kind==='olek');if(mode.tour&&!bt.plot)return p.x<2900&&!p.rides?goUse(2866):p.x<3130?0:goUse(3700);return p.x>2900&&p.x>3000?goUse(3180):o?g.way(o.x):g.way(1330)}
  case 'olek':{const f=s.players.find(q=>q.kind==='olek'&&q.team===1&&!q.dead);if(!f)return g.way(1200);return mode.peace&&bt.t<2000?g.way(f.x>1800?1200:2400):fight(f)}
  case 'kladka':{const f=s.players.find(q=>q.part&&q.part.st==='fall');if(f&&!mode.nocatch){p.f=p.f;return i%10<2?b.THROW|b.LEFT|(f.y>p.y?b.DOWN:0):0}return g.way(1260)}
  case 'bronia':{if(mode.hitB){const q=s.players.find(q=>q.kind==='bronia');if(q&&bt.t<3000)return Math.abs(q.x-p.x)>60?g.way(q.x):alt(b.HIT,10)}return goUse(LAMP)}
  case 'krawedz':{const q=s.players.find(q=>q.kind==='bronia');if(bt.st===2)return mode.nocatch?0:i%14<2?b.THROW:0;if(bt.st===3)return mode.nocatch?0:Math.abs(q.x-p.x)>60?g.way(q.x):b.THROW;return Math.abs(q.x-p.x)>150?g.way(q.x):0}
  case 'sniadanie':{if(bt.t<300)return 0;if(mode.lazy)return 0;if(!bt.kl)return g.way(1960);if(!bt.buty)return goUse(1594);if(!bt.zupa)return goUse(1270);if(!bt.sas)return i%200<100?goUse(1190):0;return 0}
 }
 return 0
}
function drive(g,max=60000,mode={}){
 const t={};let last=g.beat,at=g.ticks,n=0
 while(g.s.phase!=='end'&&g.s.phase!=='outro'&&!g.g.over&&n<max){const k=brain(g,mode);g.step(k);n++
  if(g.beat!==last){t[last]=(t[last]||0)+(g.ticks-at);last=g.beat;at=g.ticks;if(mode.stopAfter)break;g.seen}
  if(g.s.world.at!=='ch8')break
  for(const q of g.s.players)if(![q.x,q.y,q.vx,q.vy].every(Number.isFinite))throw Error("NaN "+(q.kind||q.id)+" "+JSON.stringify([q.x,q.y,q.vx,q.vy,q.part,q.act]))
  if(n%600===0)g.sane()}
 t[last]=(t[last]||0)+(g.ticks-at);return {t,n,end:g.s.phase,world:g.s.world.at,done:g.s.world.done}
}
module.exports={start,drive,brain}
