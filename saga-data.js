// Open world data: foes, bosses, places, the people in them and the ways between. The maps join the common list, so rooms can share them.
const SagaData=(()=>{
 const arenas=typeof Arenas!=='undefined'?Arenas:require('./brawl-maps.js')
 const {S,O,B,I,C,L}=arenas.types
 // hp, speed, size, damage factor, colour, hat, plans (each a list of moves), distance kept while waiting
 const foes={
  zbir:{hp:52,speed:.62,size:.96,dmg:.5,col:'#9aa58f',hat:'mask',plans:[['jab1','jab2'],['jab1','jab2','hook'],['knee']],gap:170},
  noz:{hp:44,speed:.85,size:.9,dmg:.5,col:'#d9a24a',hat:'hood',plans:[['drop'],['jab1','back'],['sweep']],gap:230,far:['drop']},
  tarcza:{hp:62,speed:.55,size:1,dmg:.55,col:'#6fa7c9',hat:'helm',plans:[['axe'],['jab1','launch']],gap:130,guard:true},
  luk:{hp:36,speed:.7,size:.9,dmg:.55,col:'#7fbf6a',hat:'straw',plans:[['jab1']],gap:400,shot:'knife'},
  osil:{hp:150,speed:.5,size:1.35,dmg:.85,col:'#b0685c',hat:'horns',plans:[['axe'],['hook','axe'],['launch']],gap:150,poise:34},
  ninja:{hp:50,speed:1,size:.92,dmg:.55,col:'#8f6fd0',hat:'ninja',plans:[['back'],['spin'],['jab1','jab2','spin']],gap:240,blink:true},
  bomba:{hp:42,speed:.6,size:1,dmg:.6,col:'#e07b39',hat:'cap',plans:[['jab1']],gap:360,shot:'grenade'},
  elita:{hp:84,speed:.8,size:1.04,dmg:.7,col:'#e3e6f2',hat:'helm',plans:[['jab1','jab2','spin'],['jab1','knee','upper'],['sweep','flash'],['drop']],gap:180,far:['drop']},
  cien:{hp:1,speed:1,size:1,dmg:.4,col:'#8f9bff',hat:'crow',plans:[['back'],['drop'],['spin']],gap:200,far:['drop']},
  kat:{boss:true,title:'KAT',sub:'Prawa ręka Cesarza',hp:500,speed:.6,size:1.5,dmg:.88,col:'#d8464f',hat:'hood',arms:'hammer',poise:85,gap:200,
   phases:[['combo','leap','rush'],['leap','fire','rush','combo','leap']],plans:[['hammer'],['hook','hammer']]},
  sokol:{boss:true,title:'SOKOLICA',sub:'Najszybsze nogi północy',hp:600,speed:1.05,size:1.05,dmg:.9,col:'#ff7ab8',hat:'plume',poise:62,gap:300,
   phases:[['fan','combo','rush'],['fan','leap','blink','rush','combo','fan']],plans:[['spin','back'],['jab1','jab2','spin'],['drop']]},
  masz:{boss:true,title:'MASZYNISTA',sub:'Trzydzieści lat bez spóźnienia',hp:620,speed:.6,size:1.45,dmg:.75,col:'#e79a3c',hat:'cap',arms:'hammer',poise:80,gap:230,
   phases:[['rush','rain','combo'],['beam','rain','leap','rush','combo']],plans:[['hammer'],['body','axe']]},
  kowal:{boss:true,title:'KOWAL',sub:'Kuje, póki gorące',hp:900,speed:.5,size:1.85,dmg:1.15,col:'#ff8a3c',hat:'helm',arms:'hammer',poise:120,gap:220,
   phases:[['leap','fire','combo'],['rain','leap','beam','fire','summon','combo']],plans:[['hammer'],['axe']],calls:['zbir','bomba']},
  wrona:{boss:true,title:'WRONA',sub:'Pierwszy uczeń',hp:820,speed:1.05,size:1.05,dmg:.95,col:'#8f9bff',hat:'crow',arms:'katana',poise:72,gap:230,
   phases:[['combo','blink','fan'],['clones','blink','rush','combo','fan','blink']],plans:[['katana','katana'],['jab1','knee','upper'],['sweep','flash']],calls:['cien','cien']},
  cesarz:{boss:true,title:'CESARZ',sub:'Żelazny Księżyc',hp:1180,speed:.9,size:1.2,dmg:.92,col:'#ffd23f',hat:'crown',arms:'katana',poise:92,gap:240,
   phases:[['combo','fan','leap','blink'],['rush','rain','combo','blink','beam','leap'],['blink','fire','fan','rush','rain','combo','leap','beam']],plans:[['katana','back'],['jab1','jab2','spin'],['sweep','flash'],['knee','upper']]},
  // The one who teaches. He never fights here, he only gets out of the way.
  mistrz:{hp:9999,speed:.86,size:1,dmg:0,col:'#e8dcc0',hat:'beard',plans:[['jab1']],gap:200,tutor:true},
  druh:{ally:true,hp:9999,speed:1,size:1.05,dmg:1,col:'#8f9bff',hat:'crow',arms:'katana',plans:[['katana'],['jab1','jab2','spin'],['drop']],gap:120,far:['drop']}
 }
 // Persistent world w: f holds every flag. Three bosses carry clues, each can be spared or broken.
 const clues=w=>['sokol','masz','kowal'].filter(k=>w.f[k]).length
 const wrath=w=>['kat','sokol','masz','kowal'].filter(k=>w.f[k]==='gniew').length
 const mercy=w=>['kat','sokol','masz','kowal'].filter(k=>w.f[k]==='dar').length
 const worth={zbir:[8,4],noz:[9,5],luk:[9,5],tarcza:[12,6],bomba:[10,6],ninja:[12,7],osil:[26,14],elita:[22,12],cien:[0,0]}
 const crates=(...xs)=>xs.map(([x,y=600])=>[x,y-44,44,44,B])
 const flat=(x,w,y=600,h=230)=>[x,y,w,h,S]
 const ledge=(x,y,w=200)=>[x,y,w,16,O]
 // A thing on a post: a thrown body or the tip of the scarf sets it off. x and the floor it stands on.
 const rig=(k,...xs)=>xs.map(([x,y=600])=>({k,x,y}))
 const start=[[150,590],[230,590],[90,590],[290,590]]
 // Zone: x that starts it, left and right lock, waves, story keys, tip, ambient hazard.
 const z=(at,l,r,waves,more={})=>({at,l,r,waves,...more})
 const chapters=[
  {name:'Płonące dojo',id:'pozar',hooks:[[1840,392],[3300,392]],theme:0,sky:'dojo',w:5400,solids:[flat(-400,6200),ledge(760,440),ledge(1120,350,180),ledge(2150,440,240),ledge(4300,430),ledge(4850,430),...crates([1540],[1584],[1562,556],[2980],[3560],[3604])],
   say:'pozar',exits:[],lamp:0,zones:[z(420,200,1450,[['zbir'],['zbir','zbir']],{say:'pozar2',tip:'silk'}),z(1900,1700,2900,[['zbir','zbir'],['zbir','zbir','noz']],{tip:'whirl',hz:{k:'ember',every:170,dmg:14}}),
    z(3050,2850,3950,[['tarcza','zbir'],['osil'],['zbir','noz','tarcza']],{tip:'shield'}),z(4250,4080,5340,[['kat']],{boss:'c0boss',half:'c0half',after:'c0end',tip:'boss',hz:{k:'ember',every:260,dmg:14}})]},
  {name:'Dachy w ulewie',id:'dachy',law:'wind',hooks:[[1635,392],[3050,400],[3735,392],[5285,384]],theme:1,sky:'roofs',w:7000,solids:[flat(-400,1950),flat(1720,1250,560),flat(3130,520,620),flat(3820,1380,580),flat(5370,2100),ledge(650,430,220),ledge(1980,400,220),ledge(2480,300,180),ledge(4100,420,220),ledge(4650,330,200),ledge(5800,420),ledge(6450,420),...crates([1400],[2850,560],[3340,620],[3384,620],[4950,580])],
   say:'c1start',lamp:260,foes:['zbir','noz','luk','ninja'],exits:[{x:0,to:'miasto',tx:1560}],
   things:[{id:'kot',k:'cat',x:2070,y:400,when:w=>w.f.kotstart&&!w.f.kot,talk:()=>'kotfound'},{id:'m1',k:'shrine',x:4740,y:330,talk:()=>'mem1'},{id:'lina',k:'door',x:6780,label:'Zjedź do miasta',to:'miasto',tx:3050,when:w=>w.f['dachy.3']},{id:'s1',k:'chest',x:6540,y:420}],zones:[z(420,200,1500,[['luk','zbir'],['noz','noz','luk']],{tip:'arch'}),z(1900,1730,2960,[['ninja'],['zbir','ninja','luk']],{say:'c1mid',tip:'launch',hz:{k:'bolt',every:230,dmg:18}}),
    z(4000,3830,5190,[['tarcza','luk','noz'],['osil','ninja']],{tip:'heavy'}),z(5750,5500,6900,[['sokol']],{boss:'c1boss',half:'c1half',after:'c1end',hz:{k:'bolt',every:320,dmg:18}})]},
  {name:'Nocny ekspres',id:'ekspres',law:'cargo',rigs:rig('cargo',[900],[2160],[3320],[4700],[6150]),hooks:[[1445,384],[2745,384],[4045,384],[5345,384]],theme:4,sky:'train',w:7300,solids:[flat(-100,1500,600,70),flat(1490,1200,600,70),flat(2790,1200,600,70),flat(4090,1200,600,70),flat(5390,2100,600,70),ledge(1850,450,180),ledge(3150,450,180),ledge(3500,340,180),ledge(4500,450,180),...crates([1300],[2560],[2604],[3860],[5180])],
   say:'c2start',lamp:230,foes:['zbir','noz','bomba','tarcza'],exits:[{x:0,to:'miasto',tx:3050}],
   things:[{id:'m2',k:'shrine',x:3590,y:340,talk:()=>'mem2'},{id:'stacja',k:'door',x:6700,label:'Wysiądź: Biała przełęcz',to:'przelecz',tx:300,when:w=>w.f['ekspres.4']},{id:'s2',k:'chest',x:1940,y:450}],zones:[z(420,120,1390,[['zbir','noz'],['zbir','zbir','luk']],{tip:'signal',hz:{k:'signal',every:300,dmg:20}}),z(1700,1500,2680,[['tarcza','bomba','zbir','noz']],{hz:{k:'signal',every:260,dmg:20}}),
    z(3000,2800,3980,[['osil','luk'],['ninja','ninja','bomba']],{say:'c2mid'}),z(4300,4100,5280,[['elita'],['zbir','zbir','zbir','noz']],{hz:{k:'signal',every:230,dmg:20}}),
    z(5800,5480,6800,[['masz']],{boss:'c2boss',half:'c2half',after:'c2end',hz:{k:'signal',every:480,dmg:14}})]},
  {name:'Serce huty',id:'huta',law:'ladle',rigs:rig('ladle',[900],[2520],[7500],[8150]),hooks:[[1330,392],[1900,392],[3190,392],[3650,384]],theme:2,sky:'forge',w:8600,solids:[flat(-400,1950),[1550,690,420,140,L],[1680,570,150,22,S,[70,0,260]],flat(1970,1250),[3220,690,560,140,L],[3300,570,150,22,S,[0,60,220]],[3540,540,150,22,S,[0,60,220,2]],flat(3780,900),[4680,690,170,140,L],flat(4850,520,560),[5370,690,170,140,L],flat(5540,560,600),[6100,690,190,140,L],flat(6290,480,570),[6770,690,160,140,L],flat(6930,2100),ledge(620,430),ledge(2300,430),ledge(2700,330),ledge(7500,430),ledge(8050,430),...crates([1400],[3050],[3094],[4100],[5050,560],[5700],[6450,570],[7120])],
   saws:[[2600,600,40,260,0,300]],say:'c3start',lamp:260,foes:['bomba','zbir','osil','tarcza'],exits:[{x:0,to:'miasto',tx:4450}],
   things:[{id:'m3',k:'shrine',x:2790,y:330,talk:()=>'mem3'},{id:'winda',k:'door',x:8400,label:'Winda do miasta',to:'miasto',tx:4400,when:w=>w.f['huta.3']},{id:'s3',k:'chest',x:720,y:430}],zones:[z(420,200,1530,[['bomba','zbir'],['osil','bomba']],{hz:{k:'ember',every:200,dmg:16}}),z(2150,1990,3200,[['elita','tarcza','osil']],{}),
    z(4000,3800,7050,[],{chase:4.1,say:'c3chase',tip:'run'}),z(7450,7150,8500,[['kowal']],{boss:'c3boss',half:'c3half',after:'c3end',hz:{k:'ember',every:300,dmg:16}})]},
  {name:'Biała przełęcz',id:'przelecz',law:'tree',rigs:rig('tree',[960],[2980],[3480],[5500]),hooks:[[1700,392],[2010,392],[2320,392]],theme:3,sky:'snow',w:6300,solids:[flat(-400,1900),...Array.from({length:9},(_,i)=>[1500+i*110,600,110,24,C]),flat(2490,1250),[3740,600,380,40,I],[4120,600,380,40,I],flat(4500,2300),ledge(700,440),ledge(2800,430),ledge(3250,330),...crates([1350],[2600],[3600],[4600],[4644])],
   say:'c4start',lamp:240,foes:['ninja','luk','noz','elita'],exits:[{x:0,to:'wzgorze',tx:200},{x:6300,to:'twierdza',tx:120,need:w=>w.f['przelecz.2']&&clues(w)>2,shut:'zamknieta'}],
   things:[{id:'m4',k:'shrine',x:3340,y:330,talk:()=>'mem4'},{id:'lod',k:'ice',x:4110,talk:()=>'lod'},{id:'s4',k:'chest',x:800,y:440}],zones:[z(420,200,1480,[['ninja','ninja'],['ninja','luk','luk']],{hz:{k:'icicle',every:210,dmg:16}}),z(2700,2500,3720,[['elita','ninja','osil']],{hz:{k:'icicle',every:210,dmg:16}}),
    z(5150,4850,6200,[['wrona']],{boss:'c4boss',half:'c4half',after:'c4end'})]},
  {name:'Żelazna twierdza',id:'twierdza',law:'drum',rigs:rig('drum',[950],[2350],[3560,560],[5350,520]),hooks:[[1700,392],[2900,360],[4180,320]],theme:4,sky:'fort',w:7200,solids:[flat(-400,3200),flat(2800,1300,560),flat(4100,3500,520),ledge(700,440),ledge(1250,340),ledge(2000,440),ledge(3200,400),ledge(4700,360),ledge(5300,360),ledge(6100,360),...crates([1650],[1694],[2650],[3900,560],[5700,520])],
   say:'c5start',lamp:240,foes:['elita','ninja','osil'],exits:[{x:0,to:'przelecz',tx:6150}],allies:w=>['druh',w.f.sokol==='dar'&&'sokolA',w.f.masz==='dar'&&'maszA',w.f.kowal==='dar'&&'kowalA',w.f.kat==='dar'&&'katA'].filter(Boolean),
   things:[{id:'m5',k:'shrine',x:4800,y:360,talk:()=>'mem5'},{id:'napis',k:'stone',x:330,talk:()=>'napis'},{id:'szczyt',k:'door',x:6900,label:'Schody na szczyt',to:'szczyt',tx:330,when:w=>w.f['twierdza.3']}],zones:[z(420,200,1600,[['zbir','zbir','noz','zbir','luk'],['tarcza','tarcza','osil','zbir']],{}),z(2000,1800,2790,[['elita','elita'],['ninja','ninja','bomba','bomba']],{say:'c5mid'}),
    z(3100,2810,4090,[['osil','osil','elita'],['elita','elita','ninja','luk']],{hz:{k:'bolt',every:260,dmg:18}}),z(5000,4700,6000,w=>[[w.f.kat==='dar'?'osil':'kat2',w.f.sokol==='dar'?'elita':'sokol2',w.f.kat==='dar'&&w.f.sokol==='dar'?'osil':'elita']],{boss:'c5boss',after:'c5end',dread:true})]},
  {name:'Wzgórze dojo',id:'wzgorze',theme:0,sky:'hill',w:2900,solids:[flat(-400,3700),ledge(620,450,160)],lamp:1250,foes:['zbir','noz'],exits:[{x:0,to:'przelecz',tx:200},{x:2900,to:'miasto',tx:180}],
   things:[{id:'sznur',k:'string',x:1010,when:w=>w.f.prolog,talk:w=>wrath(w)?'sznur2':'sznur1'},{id:'dojo',k:'site',x:1650,talk:w=>['dojo0','dojo1','dojo2','dojo3'][w.f.dojo||0]},{id:'katN',k:'npc',look:'kat',x:1880,when:w=>w.f.kat==='dar'&&!w.f['twierdza.3'],talk:w=>w.f.dojo>1?'katN2':'katN'},
    {id:'miko2',k:'npc',look:'miko',x:1450,when:w=>w.f.medal===2&&w.f.dojo>1,talk:()=>'miko9'},{id:'wronaN',k:'npc',look:'wrona',x:2150,when:w=>w.f['przelecz.2']&&!w.f['twierdza.3'],talk:w=>clues(w)>2?'wronaN2':'wronaN'},{id:'s0',k:'chest',x:700,y:450}],zones:[]},
  {name:'Dolne Miasto',id:'miasto',theme:1,sky:'town',w:4700,solids:[flat(-400,5500),ledge(900,440,200),ledge(1180,330,160),ledge(2500,440,220),ledge(3500,440,180),...crates([2150],[3900])],lamp:700,foes:['zbir','noz'],raid:true,
   exits:[{x:0,to:'wzgorze',tx:2750},{x:4700,to:'huta',tx:120}],
   things:[{id:'hana',k:'npc',look:'hana',x:980,talk:w=>w.f.kot===2?'hana3':w.f.kot?'hana2':w.f.kotstart?'hana1b':'hana1'},{id:'drabina',k:'door',x:1560,label:'Drabina na dachy',to:'dachy',tx:120},
    {id:'miko',k:'npc',look:'miko',x:1960,when:w=>!(w.f.medal===2&&w.f.dojo>1),talk:w=>w.f.medal===2?'miko3':w.f.medal?'miko2':'miko1'},{id:'piwnica',k:'door',x:2300,label:'Piwnica: Krąg',to:'krag',tx:200},
    {id:'sklep',k:'npc',look:'kupiec',x:2750,talk:()=>'kupiec'},{id:'dworzec',k:'door',x:3050,label:'Dworzec: nocny ekspres',to:'ekspres',tx:120},
    {id:'plotka',k:'npc',look:'babcia',x:3380,talk:w=>w.f['przelecz.2']?'babcia4':wrath(w)>1?'babcia3':clues(w)>1?'babcia2':'babcia1'},
    {id:'sokolN',k:'npc',look:'sokol',x:1300,when:w=>w.f.sokol==='dar'&&!w.f['twierdza.3'],talk:()=>'sokolN'},{id:'maszN',k:'npc',look:'masz',x:3180,when:w=>w.f.masz==='dar'&&!w.f['twierdza.3'],talk:()=>'maszN'},
    {id:'kowalN',k:'npc',look:'kowal',x:4150,when:w=>w.f.kowal==='dar'&&!w.f['twierdza.3'],talk:w=>w.f.ostrze?'kowalN2':'kowalN'}],zones:[]},
  {name:'Krąg',id:'krag',theme:4,sky:'pit',w:1400,solids:[flat(-400,2200),ledge(300,440),ledge(900,440)],lamp:0,exits:[{x:0,to:'miasto',tx:2300}],
   things:[{id:'bukmacher',k:'npc',look:'kupiec',x:260,talk:w=>w.f['krag.0']?'krag2':'krag1'}],zones:[z(420,60,1340,[['zbir','zbir','noz'],['tarcza','ninja'],['elita','elita'],['osil','osil']],{prize:'medal'})]},
  {name:'Szczyt',id:'szczyt',theme:5,sky:'peak',w:1500,solids:[flat(0,1060),flat(1060,440),ledge(280,440,190),ledge(1060,440,190)],exits:[],lamp:0,
   zones:[z(0,60,1440,[['cesarz']],{boss:'c6start',half:'c6half',last:'c6last',after:'c6end',hz:{k:'bolt',every:420,dmg:18}})]},
  // The evening before everything. Its little games live in saga.js.
  {name:'Dojo, wieczór',id:'wieczor',theme:0,sky:'dusk',w:2300,solids:[flat(-400,3100),ledge(1330,374,340)],say:'wieczor',exits:[{x:0,to:'pozar',tx:150,quiet:'miasto'}],lamp:0,things:[],zones:[]},
  // The last picture of every ending is played here.
  {name:'Epilog',id:'epilog',theme:0,sky:'dusk',w:2300,solids:[flat(-400,300),flat(-100,2800),ledge(1330,374,340)],exits:[],lamp:0,things:[],zones:[]}
 ]
 chapters.find(c=>c.id==='szczyt').things=[{id:'maskaZ',k:'mask',x:930}]
 Object.assign(foes.cesarz,{last:true})
 // The same fight goes on without the mask.
 foes.cesarz2={...foes.cesarz,title:'MISTRZ JESION',sub:'Bez maski',col:'#e8dcc0',hat:'beard'}
 foes.kat2={...foes.kat,hp:420,title:'KAT',phases:[['combo','leap','rush']]}
 foes.sokol2={...foes.sokol,hp:380,title:'SOKOLICA',phases:[['fan','rush','combo']]}
 for(const [k,of] of [['sokolA','sokol'],['maszA','masz'],['kowalA','kowal'],['katA','kat']])foes[k]={...foes[of],boss:false,ally:true,hp:9999,poise:0,dmg:.9}
 const spots={},places={}
 for(const c of chapters){
  arenas.maps.push({name:c.name,theme:c.theme,sky:c.sky,w:c.w,level:9,spawn:start,solids:c.solids,saws:c.saws,hooks:c.hooks})
  spots[c.id]=arenas.maps.length-1;places[c.id]=c
 }
 const grades={easy:['Łatwy',.55,.8],normal:['Normalny',1,1],hard:['Trudny',1.25,1.15]}
 return {foes,places,spots,grades,clues,wrath,mercy,worth,rig}
})()
if(typeof module!=='undefined')module.exports=SagaData
