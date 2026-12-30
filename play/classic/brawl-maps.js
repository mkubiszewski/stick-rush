// World is 1280 x 720. Solid: [x,y,w,h,type,motion]. Motion: [dx,dy,period,phase,circle].
const Arenas=(()=>{
 const S=0,O=1,B=2,J=3,I=4,C=5,X=6,L=7
 const row=(x,y,w,h,type,n,gap=0)=>Array.from({length:n},(_,i)=>[x+i*(w+gap),y,w,h,type])
 const stack=(x,y,cols,rows,size=44)=>Array.from({length:cols*rows},(_,i)=>[x+i%cols*size,y+(i/cols|0)*size,size,size,B])
 const box=(...more)=>[[-400,600,2080,200,S],[-400,-3400,520,4000,S],[1160,-3400,520,4000,S],...more]
 const ring=[[430,600],[850,600],[260,600],[1020,600]]
 const maps=[
  {name:'Port',theme:0,spawn:[[300,560],[980,560],[520,400],[760,400]],
   solids:[[170,580,940,150,S],[250,450,210,16,O],[820,450,210,16,O],[530,340,220,16,O]]},
  {name:'Dachy',theme:1,spawn:[[190,480],[1090,480],[600,540],[680,540]],
   solids:[[70,500,270,230,S],[470,560,340,170,S],[940,500,270,230,S],[355,380,130,16,O],[795,380,130,16,O],[560,270,160,16,O]]},
  {name:'Kuźnia',theme:2,spawn:[[210,430],[1070,430],[530,360],[750,360]],
   solids:[[-200,670,1680,90,L],[110,450,220,26,S],[950,450,220,26,S],[430,380,150,16,O],[700,380,150,16,O],
    [560,540,160,22,S,[190,0,300]],[570,230,140,16,O]]},
  {name:'Lodowisko',theme:3,spawn:[[290,500],[990,500],[520,380],[760,380]],
   solids:[[150,520,400,40,I],[730,520,400,40,I],[400,400,480,24,I],[120,300,170,20,I],[990,300,170,20,I],[560,630,160,24,I]]},
  {name:'Tartak',theme:4,spawn:[[190,560],[1090,560],[450,390],[830,390]],
   solids:[[80,580,1120,150,S],[340,430,220,16,O],[720,430,220,16,O],[560,300,160,16,O]],
   saws:[[640,580,48,380,0,280],[640,160,34,300,0,220]]},
  {name:'Magazyn',theme:4,spawn:[[180,600],[1100,600],[330,600],[950,600]],
   solids:[[60,620,1160,110,S],[-460,-2900,520,3630,S],[1220,-2900,520,3630,S],...stack(420,444,3,4),...stack(728,444,3,4),
    [180,440,150,16,O],[950,440,150,16,O],[540,300,200,16,O]]},
  {name:'Windy',theme:1,spawn:[[180,470],[1100,470],[590,340],[690,340]],
   solids:[[90,490,180,24,S],[1010,490,180,24,S],[330,420,150,20,S,[0,150,260]],[800,420,150,20,S,[0,-150,260]],
    [560,470,160,20,S,[0,110,200,1.5]],[560,210,160,16,O]]},
  {name:'Trampoliny',theme:3,spawn:[[190,430],[1090,430],[560,330],[720,330]],
   solids:[[90,450,210,24,S],[980,450,210,24,S],[340,600,180,22,J],[760,600,180,22,J],[550,640,180,22,J],[500,350,280,20,S],
    [130,220,130,16,O],[1020,220,130,16,O]]},
  {name:'Kruszarnia',theme:2,spawn:[[260,420],[1020,420],[560,300],[720,300]],
   solids:[...row(160,440,80,24,C,12),...row(320,320,80,20,C,3),...row(720,320,80,20,C,3),[590,200,100,16,O],
    [-200,680,1680,80,L]]},
  {name:'Wieża',theme:1,spawn:[[470,600],[810,600],[420,340],[860,340]],
   solids:[[360,620,560,110,S],[340,360,190,18,O],[750,360,190,18,O],[540,480,200,18,O],[540,240,200,18,O],[380,120,120,16,O],[780,120,120,16,O],
    [200,300,60,300,S],[1020,300,60,300,S]]},
  {name:'Jeże',theme:0,spawn:[[180,460],[1100,460],[480,460],[800,460]],
   solids:[[80,480,230,250,S],[420,480,130,250,S],[730,480,130,250,S],[970,480,230,250,S],
    [310,660,110,70,X],[550,660,180,70,X],[860,660,110,70,X],[560,340,160,16,O],[250,320,140,16,O],[890,320,140,16,O]]},
  {name:'Most',theme:0,spawn:[[170,440],[1110,440],[440,440],[840,440]],
   solids:[[60,460,220,270,S],[1000,460,220,270,S],...row(280,460,60,26,B,12),[420,310,150,16,O],[710,310,150,16,O]]},
  {name:'Karuzela',theme:4,spawn:[[190,490],[1090,490],[590,500],[690,500]],
   solids:[[90,510,230,24,S],[960,510,230,24,S],[540,520,200,24,S],[380,330,130,16,O],[770,330,130,16,O],[570,180,140,16,O]],
   saws:[[640,360,36,190,150,260,0,1],[640,360,36,190,150,260,3.14,1]]},
  {name:'Prasa',theme:2,spawn:[[380,560],[900,560],[520,560],[760,560]],
   solids:[[40,580,1200,150,S],[-420,0,520,580,S,[200,0,560,-1.57]],[1180,0,520,580,S,[-200,0,560,-1.57]],
    [420,440,160,16,O],[700,440,160,16,O],[560,310,160,16,O]]},
  {name:'Kosmos',theme:5,gravity:.5,spawn:[[260,390],[1020,390],[560,230],[720,230]],
   solids:[[180,410,170,60,S],[930,410,170,60,S],[540,250,200,50,S],[560,560,160,50,S,[150,60,420,0,1]],[380,140,90,30,S],[810,140,90,30,S]]},
  {name:'Bagno',theme:3,spawn:[[230,440],[1050,440],[530,360],[750,360]],
   solids:[[-200,690,1680,70,X],[130,460,200,20,S,[70,0,330]],[950,460,200,20,S,[-70,0,330]],[470,380,120,20,C],[690,380,120,20,C],[580,520,120,20,J],[560,230,160,16,O]]}
 ]
 // Every open place has its own use for the scarf: rings over what separates people there. Falling past an edge needs none, the scarf takes the edge itself.
 const rings={
  Port:[[495,220],[785,220]],          // from a side roof over the head of whoever holds the middle
  Dachy:[[405,230],[875,230]],          // across the streets
  Kuźnia:[[380,240],[900,240]],         // over the lava, between floor and lift
  Lodowisko:[[640,210]],                // the only thing on the ice that holds
  Tartak:[[450,230],[830,230]],         // under the travelling saw
  Magazyn:[[352,250],[928,250]],        // over the crates, a kick on the way breaks them
  Windy:[[490,200],[790,200]],          // from a lift that leaves to the one that comes
  Trampoliny:[[430,240],[850,240]],     // a bounce, a swing, the far side
  Kruszarnia:[[240,240],[1040,240]],    // what is left when the floor has gone
  Wieża:[[120,130],[1160,130]],         // round the tower, outside the walls
  Jeże:[[470,250],[810,250]],           // from pillar to pillar over the spikes
  Most:[[640,240]],                     // when the bridge breaks under everybody
  Karuzela:[[330,220],[950,220]],       // into the circle of the saws and out of it
  Prasa:[[500,230],[780,230]],          // above the closing walls
  Kosmos:[[440,250],[840,250]],         // half the weight, twice the flight
  Bagno:[[420,240],[860,240]]           // over the swamp when the leaves crumble
 }
 for(const m of maps)m.hooks=rings[m.name]
 // Walled arenas: nothing to fall into, and a cracked wall leads to the next one.
 const calm=[
  {name:'Dojo',theme:0,decor:'dojo',hooks:[[400,392],[880,392]]},{name:'Klub walki',theme:4,decor:'ring',hooks:[[640,392]]},{name:'Neonowy dach',theme:1,decor:'neon',hooks:[[360,392],[640,392],[920,392]]},
  {name:'Stara fabryka',theme:2,decor:'forge',hooks:[[330,392],[950,392]],more:[[540,430,200,16,O]]},{name:'Leśna świątynia',theme:3,decor:'shrine',hooks:[[640,392]]},{name:'Nabrzeże',theme:0,decor:'dock',hooks:[[520,392],[760,392]],more:[[170,440,170,16,O],[940,440,170,16,O]]}
 ]
 for(const c of calm)maps.push({name:c.name,theme:c.theme,decor:c.decor,hooks:c.hooks,arena:true,spawn:ring,solids:box(...c.more||[])})
 const pitch={name:'Boisko',theme:3,pitch:true,hooks:[[640,330]],spawn:[[330,580],[950,580],[200,580],[1080,580]],
  solids:[[-60,600,1400,130,S],[-60,-400,60,1100,S],[1280,-400,60,1100,S],[0,400,96,18,S],[1184,400,96,18,S],[420,440,130,16,O],[730,440,130,16,O]]}
 maps.push(pitch)
 const hard=['Kuźnia','Windy','Kruszarnia','Jeże','Karuzela','Kosmos','Bagno','Prasa']
 for(const m of maps)m.level=m.arena?0:hard.includes(m.name)?2:1
 const pitchAt=maps.length-1
 // A yard to play in: nothing to win, everything to push off from.
 const wall=(x,y,h,w=36)=>[x,y,w,h,S],pane=(x,y)=>[0,1,2].map(i=>[x,y+i*70,16,70,B])
 maps.push({name:'Plac zabaw',theme:1,yard:true,decor:'yard',level:9,w:5200,spawn:[[200,560],[640,560],[2760,560],[4700,560]],
  hooks:[[370,392],[730,300],[1080,270],[1420,330],[1690,270],[1960,300],[2230,250],[2700,120],[3000,60],[3720,40],[4010,250],[4270,190],[4530,260],[4790,200]],
  solids:[[-400,600,6000,200,S],[-400,-3000,440,3800,S],[5160,-3000,440,3800,S],
   [560,470,190,16,O],[840,380,150,16,O],[1080,470,140,16,O],
   [2470,330,520,24,S],wall(2470,354,36),...pane(2480,390),wall(2954,354,36),...pane(2964,390),[2600,200,200,16,O],
   [3130,578,150,22,J],wall(3430,120,330),wall(3620,60,390),[3656,300,120,16,O],[3300,240,130,16,O],
   [4150,440,170,16,O],[4600,400,180,16,O]]})
 return {maps,pitch:pitchAt,types:{S,O,B,J,I,C,X,L}}
})()
if(typeof module!=='undefined')module.exports=Arenas
