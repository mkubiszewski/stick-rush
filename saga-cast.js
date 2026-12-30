// Shared cast of the campaign: ways of fighting any chapter may dress up, difficulty and the people met in more than one place.
const SagaCast=(()=>{
 // hp, speed, size, damage factor, colour, hat, plans (each a list of moves), distance kept while waiting
 const foes={
  zbir:{hp:46,speed:.62,size:.96,dmg:.5,col:'#9aa58f',hat:'cap',plans:[['jab1','jab2'],['jab1','jab2','hook'],['knee']],gap:170},
  noz:{hp:40,speed:.85,size:.9,dmg:.5,col:'#d9a24a',hat:'hood',plans:[['drop'],['jab1','back'],['sweep']],gap:230,far:['drop']},
  tarcza:{hp:58,speed:.55,size:1,dmg:.55,col:'#6fa7c9',hat:'helm',plans:[['axe'],['jab1','launch']],gap:130,guard:true},
  luk:{hp:36,speed:.7,size:.9,dmg:.55,col:'#7fbf6a',hat:'straw',plans:[['jab1']],gap:400,shot:'knife'},
  osil:{hp:140,speed:.5,size:1.35,dmg:.85,col:'#b0685c',hat:'horns',plans:[['axe'],['hook','axe'],['launch']],gap:150,poise:34},
  ninja:{hp:50,speed:1,size:.92,dmg:.55,col:'#8f6fd0',hat:'ninja',plans:[['back'],['spin'],['jab1','jab2','spin']],gap:240,blink:true},
  bomba:{hp:42,speed:.6,size:1,dmg:.6,col:'#e07b39',hat:'cap',plans:[['jab1']],gap:360,shot:'grenade'},
  elita:{hp:84,speed:.8,size:1.04,dmg:.7,col:'#e3e6f2',hat:'helm',plans:[['jab1','jab2','spin'],['jab1','knee','upper'],['sweep','flash'],['drop']],gap:180,far:['drop']}
 }
 // name, colour, hat, size, and for a few a drawing from saga-props.js instead of a body. "ja" is whoever plays first, "ty" the second player, "opis" has no mouth.
 const people={
  opis:['','#dcb871',''],ja:['Iga','#ff5a3c',''],
  kluska:['Tobiasz Kluska','#9fb08a','straw',1.04],bec:['Mama Bęc','#c98a5a','horns',1.42],rownia:['Inspektor Równia','#e8ecf4','helm',1.02],
  pipa:['Pipa','#e6b35a','cap',.66],bronia:['Bronia','#ead9bd','bun',.9],dorota:['Dorota','#d8c7b2','bun',.92],olek:['Olek','#f0c23c','',1],
  zofia:['Pani Zofia','#c7a0b4','bun',.92],lina:['Ciotka Lina','#7f9ad0','hood',1],dyszel:['Dyszel','#b5774a','cap',1.12],hipolit:['Profesor Hipolit','#8fb4a4','plume',.98],
  lena:['Lena','#f2d9e2','bun',.96],wit:['Wit','#8fa6c9','cap',1.02],wiesiek:['Wujek Wiesiek','#d08a6a','beard',1.18],marek:['Marek','#c2a878','cap',1.03],goose:['Gęś','#f4f0e6','',.5,'goose']
 }
 const grades={easy:['Łatwy',.55,.8],normal:['Normalny',1,1],hard:['Trudny',1.25,1.15]},late=['Trudny',2.75,1.44]
 return {foes,people,grades,late,order:['ch1','ch2','ch3','ch4','ch5','ch6','ch7','ch8','ch9'],sides:['s1','s2','s3','s4','s5','s6','s7']}
})()
if(typeof module!=='undefined')module.exports=SagaCast
