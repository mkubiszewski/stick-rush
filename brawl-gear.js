// Data only: weapons, shots, melee moves, cards and round twists.
const Gear=(()=>{
 // wind-up, last active frame, total, reach, half-arc, damage, knock-back, lift, stun
 const moves={
  jab1:[3,6,13,62,1,6,3,1.5,13],
  jab2:[3,6,14,64,1,6,3,1.5,13],
  jab3:[7,11,31,72,1.1,9,10,5,20],
  launch:[7,12,30,76,1.5,9,1.6,14.5,44],
  sweep:[5,9,24,84,1.2,7,2.5,6,30],
  air:[3,8,15,70,1.5,7,2.2,5.5,22],
  slam:[1,60,60,0,0,14,5,11,30],
  katana:[4,9,19,96,1.25,17,7,3,17],
  hammer:[13,18,38,98,1.35,30,18,9,34]
 }
 // Different families extend a chain, repeating one makes it weaker.
 const family={jab1:'jab',jab2:'jab',jab3:'jab'}
 // speed, gravity, radius, life, damage, knock-back
 const shots={
  bullet:[23,0,4,70,13,5],
  uzi:[21,.02,3,55,6,2.4],
  pellet:[19,.05,3,24,8,4],
  rail:[60,0,5,30,38,13],
  rocket:[12,0,8,140,8,3],
  grenade:[14,.42,8,85,3,2],
  hole:[11,.22,9,50,0,0],
  boomer:[17,0,13,150,17,7],
  chicken:[11,.5,12,260,6,5],
  gust:[20,0,30,16,2,17],
  frost:[17,.03,6,60,6,1.5],
  flame:[11,-.05,9,24,3,.8],
  thrown:[18,.32,12,200,14,7]
 }
 // name, shot or move, ammo, cooldown, count, spread, recoil
 const weapons={
  pistol:{name:'Pistolet',shot:'bullet',ammo:12,rate:13,n:1,spread:.02,kick:1.5},
  uzi:{name:'Uzi',shot:'uzi',ammo:38,rate:4,n:1,spread:.13,kick:.8},
  shotgun:{name:'Strzelba',shot:'pellet',ammo:6,rate:36,n:7,spread:.3,kick:10},
  rail:{name:'Snajperka',shot:'rail',ammo:4,rate:55,n:1,spread:0,kick:7},
  rocket:{name:'Rakietnica',shot:'rocket',ammo:4,rate:46,n:1,spread:0,kick:6},
  grenade:{name:'Granatnik',shot:'grenade',ammo:5,rate:32,n:1,spread:.03,kick:3,loft:.42},
  hole:{name:'Czarna dziura',shot:'hole',ammo:2,rate:70,n:1,spread:0,kick:4,loft:.2},
  boomer:{name:'Bumerang',shot:'boomer',ammo:7,rate:34,n:1,spread:0,kick:0},
  chicken:{name:'Kurza armata',shot:'chicken',ammo:6,rate:28,n:1,spread:.08,kick:4,loft:.3},
  gust:{name:'Dmuchawa',shot:'gust',ammo:9,rate:24,n:1,spread:0,kick:7},
  frost:{name:'Mrozomiot',shot:'frost',ammo:20,rate:8,n:1,spread:.08,kick:.6},
  flame:{name:'Miotacz ognia',shot:'flame',ammo:70,rate:2,n:1,spread:.16,kick:.25},
  katana:{name:'Katana',move:'katana',ammo:9,deflect:true},
  hammer:{name:'Młot',move:'hammer',ammo:6}
 }
 const base=()=>({hp:150,size:1,speed:1,jumps:2,melee:1,kb:1,reach:1,leech:0,bounce:0,multi:0,dmg:1,big:1,ammo:1,rate:1,
  blast:0,home:0,thorn:0,revive:0,regen:0,armed:0,hen:0,glide:0,ram:0,chill:0,bang:0,slip:0})
 // name, text, icon, effect, true when it lands on every rival instead
 const cards=[
  ['Twardziel','+55 życia, ale większy cel','🛡️',t=>{t.hp+=55;t.size*=1.12}],
  ['Mikrus','Mały i szybki, −15 życia','🐭',t=>{t.size*=.76;t.speed*=1.1;t.hp-=15}],
  ['Wampir','Leczysz się 30% zadanych obrażeń','🦇',t=>{t.leech+=.3}],
  ['Kangur','Dodatkowy skok w powietrzu','🦘',t=>{t.jumps++}],
  ['Sprinter','Biegasz o 22% szybciej','👟',t=>{t.speed*=1.22}],
  ['Ciężka ręka','Ciosy wręcz +30%, odrzut +50%','👊',t=>{t.melee*=1.3;t.kb*=1.5}],
  ['Rykoszet','Pociski odbijają się 2 razy','🎱',t=>{t.bounce+=2}],
  ['Dwa w cenie jednego','Dodatkowy pocisk, każdy słabszy o 25%','✌️',t=>{t.multi++;t.dmg*=.75}],
  ['Gruby kaliber','Pociski większe i mocniejsze o 35%','💣',t=>{t.big*=1.5;t.dmg*=1.35}],
  ['Głębokie kieszenie','Dwa razy więcej amunicji','🎒',t=>{t.ammo*=2}],
  ['Szybki palec','Strzelasz o 40% szybciej','⚡',t=>{t.rate*=1.4}],
  ['Wybuchowy charakter','Pociski wybuchają przy trafieniu','🧨',t=>{t.blast++}],
  ['Samonaprowadzanie','Pociski skręcają do rywala','🧲',t=>{t.home+=.045}],
  ['Jeżozwierz','Kto cię uderzy, obrywa za 9','🦔',t=>{t.thorn+=9}],
  ['Druga szansa','Raz na rundę wstajesz po śmierci','😇',t=>{t.revive++}],
  ['Regeneracja','Wracasz do zdrowia, gdy nikt cię nie bije','🌿',t=>{t.regen+=.13}],
  ['Zbrojownia','Zaczynasz rundę z losową bronią','📦',t=>{t.armed++}],
  ['Kurnik','Co 7 s wysyłasz bojową kurę','🐔',t=>{t.hen++}],
  ['Lotnia','Przytrzymaj skok, żeby szybować','🪂',t=>{t.glide=1}],
  ['Taran','Unik tratuje rywali za 14','🐏',t=>{t.ram+=14}],
  ['Zimne dłonie','Ciosy wręcz zamrażają','🧊',t=>{t.chill++}],
  ['Długie łapy','Zasięg ciosów +45%','🦍',t=>{t.reach*=1.45}],
  ['Pożegnalny prezent','Po śmierci wybuchasz','🎁',t=>{t.bang++}],
  ['Klątwa mydła','Rywale ślizgają się jak na lodzie','🧼',t=>{t.slip=1},true]
 ].map(([name,text,icon,apply,curse])=>({name,text,icon,apply,curse:!!curse}))
 const twists={
  moon:['Księżyc','Połowa grawitacji'],
  rain:['Deszcz broni','Zrzut co sekundę'],
  turbo:['Turbo','Wszyscy przyspieszają'],
  glass:['Szkło','Każdy cios boli trzy razy bardziej'],
  same:['Równe szanse','Wszyscy mają tę samą broń bez limitu'],
  pinball:['Flipper','Podwójny odrzut'],
  hens:['Atak kur','Kury spadają z nieba'],
  dark:['Awaria prądu','Widzisz tylko wokół postaci'],
  flip:['Do góry nogami','Obraz stanął na głowie']
 }
 const kinds={
  ko:['Rozróba','Ostatni na nogach wygrywa'],
  bomb:['Gorąca bomba','Uderz rywala, żeby oddać mu bombę'],
  ball:['Mecz','Do dwóch goli. Wszystkie chwyty dozwolone'],
  crown:['Korona','Utrzymaj koronę łącznie przez 10 sekund'],
  wave:['Fala','Pokonajcie wszystkie boty']
 }
 function stats(own,rivals){
  const t=base()
  for(const n of own)if(!cards[n].curse)cards[n].apply(t)
  for(const n of rivals)if(cards[n].curse)cards[n].apply(t)
  t.size=Math.max(.5,Math.min(1.7,t.size));t.hp=Math.max(30,t.hp)
  return t
 }
 return {moves,family,shots,weapons,cards,twists,kinds,base,stats,names:Object.keys(weapons)}
})()
if(typeof module!=='undefined')module.exports=Gear
