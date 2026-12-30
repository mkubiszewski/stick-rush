// Data only: weapons, shots, melee moves, cards and round twists.
const Gear=(()=>{
 // wind-up, last active frame, total, reach, half-arc, damage, knock-back, lift, stun, hit stop, zone, juggle lift, effect
 const moves={
  jab1:[5,8,19,66,1,6,2.2,0,17,4,'head',6.4],
  jab2:[5,8,21,70,1,7,2.4,0,19,4,'head',6.4],
  hook:[9,12,34,74,1.1,12,9,4,30,9,'head',6,'kd'],
  spin:[11,15,38,86,1.2,14,3.5,10.5,44,10,'head',8.5,'kd'],
  body:[6,9,24,66,1.1,8,2,0,23,6,'gut',6.2],
  knee:[8,12,29,62,1.2,12,2,0,34,9,'gut',7.5],
  upper:[8,12,34,70,1.6,11,1.6,13,52,10,'head',9.5,'kd'],
  axe:[14,18,42,84,1.3,17,3,5,34,12,'head',6,'bound'],
  launch:[14,18,42,80,1.5,10,1.6,13.5,52,10,'head',9,'kd'],
  sweep:[12,16,37,88,1.2,9,2.5,5,32,7,'leg',5,'kd'],
  flash:[8,14,40,78,1.6,13,2,13,52,10,'head',10,'kd'],
  drop:[8,16,44,82,1.1,16,13,5,34,13,'gut',5,'kd'],
  back:[14,18,39,86,1.2,14,8,3,30,10,'head',7,'kd'],
  air:[4,9,18,76,1.5,7,1.5,2,24,4,'head',6.6],
  air2:[4,9,20,78,1.5,8,1.8,2,25,6,'gut',6.6],
  slam:[1,60,60,0,0,14,5,11,32,11,'head',6,'bound'],
  katana:[6,11,26,100,1.25,19,6,3,24,9,'gut',6],
  hammer:[15,20,44,100,1.35,32,14,8,38,14,'head',6,'kd'],
  grab:[6,11,30,0,0,0,0,0,0,0,'gut',0],
  scarf:[7,14,30,0,0,0,0,0,0,0,'gut',0],
  leash:[1,99,99,0,0,0,0,0,0,0,'gut',0],
  whirl:[1,99,99,0,0,0,0,0,0,0,'gut',0],
  swing:[1,999,999,0,0,0,0,0,0,0,'gut',0],
  hold:[1,99,99,0,0,0,0,0,0,0,'gut',0],
  fury:[10,26,54,0,0,0,0,0,0,0,'gut',0]
 }
 // String so far + button = next move. J attack, K heavy, S after a sweep, B after a body blow.
 const strings={J:'jab1',JJ:'jab2',JJJ:'hook',JJK:'spin',JK:'knee',JKJ:'upper',JKK:'axe',SK:'flash',SJ:'body',BJ:'hook',BK:'axe',AJ:'air2'}
 const titles={hook:'Sierpowy',spin:'Obrotówka',knee:'Kolano',upper:'Podbródkowy',axe:'Topór',launch:'Wybicie',sweep:'Podcięcie',flash:'Salto',drop:'Dwie nogi',back:'Obrót z pięścią',slam:'Meteor',body:'Na wątrobę',katana:'Cięcie',hammer:'Młot',grab:'Rzut',leash:'Szarfa',whirl:'Karuzela',swing:'Huśtawka'}
 // Different families extend a chain, repeating one makes it weaker.
 const family={jab1:'jab',jab2:'jab',air2:'air',scarfkick:'scarf'}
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
  knife:[10.5,.02,6,130,11,4],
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
 const base=()=>({hp:300,size:1,speed:1,jumps:2,melee:1,kb:1,reach:1,leech:0,bounce:0,multi:0,dmg:1,big:1,ammo:1,rate:1,
  blast:0,home:0,thorn:0,revive:0,regen:0,armed:0,hen:0,glide:0,ram:0,chill:0,bang:0,slip:0,toss:1,heat:1,parry:10,heal:0})
 // Six ways to fight. Each has one clear strength and one price, the moves stay the same for everyone.
 const fighters=[
  ['Szarfa','Równy we wszystkim. Dobry na start.','',()=>{}],
  ['Byk','Ciężki, więc trudno go odrzucić. Rzuty bolą półtora raza mocniej. Wolny.','horns',t=>{t.hp-=4;t.size*=1.1;t.speed*=.86;t.toss=1.5;t.melee*=.97}],
  ['Lis','Najszybsze nogi i trzeci skok. Lekki, więc daleko odlatuje.','ninja',t=>{t.speed*=1.16;t.size*=.94;t.jumps++}],
  ['Żuraw','Sięga dalej niż inni. Ciosy trochę lżejsze.','straw',t=>{t.reach*=1.16;t.melee*=.98}],
  ['Iskra','Furia ładuje się o połowę szybciej. Kruchy.','plume',t=>{t.heat=1.5;t.hp-=14}],
  ['Mur','Łatwiejsza parada, która dodatkowo leczy. Wolniejszy.','helm',t=>{t.parry=15;t.heal=16;t.speed*=.94}]
 ].map(([name,text,hat,apply])=>({name,text,hat,apply}))
 // name, text, icon, effect, true when it lands on every rival instead
 const cards=[
  ['Twardziel','+95 życia, ale większy cel','🛡️',t=>{t.hp+=95;t.size*=1.12}],
  ['Mikrus','Mały i szybki, −25 życia','🐭',t=>{t.size*=.76;t.speed*=1.1;t.hp-=25}],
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
 function stats(own,rivals,fighter=0){
  const t=base();(fighters[fighter]||fighters[0]).apply(t)
  for(const n of own)if(!cards[n].curse)cards[n].apply(t)
  for(const n of rivals)if(cards[n].curse)cards[n].apply(t)
  t.size=Math.max(.5,Math.min(1.7,t.size));t.hp=Math.max(30,t.hp)
  return t
 }
 return {moves,strings,titles,family,shots,weapons,cards,twists,kinds,base,stats,fighters,names:Object.keys(weapons)}
})()
if(typeof module!=='undefined')module.exports=Gear
