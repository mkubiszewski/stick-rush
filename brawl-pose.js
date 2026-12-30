// Keyframed bodies. Angles in degrees: limbs 0 = down, 90 = forward, 180 = up; spine 0 = upright, + = lean forward.
// [shift, spine, head, front arm upper/fore, rear arm upper/fore, front leg thigh/shin, rear leg thigh/shin, roll, hip height or 0]
const Poses=(()=>{
 const {PI,sin,cos,min,max,abs,sqrt,hypot,atan2}=Math
 const P=(shift,spine,head,a,b,c,d,e,f,g,h,roll=0,hip=0)=>[shift,spine,head,a,b,c,d,e,f,g,h,roll,hip]
 const idle=P(0,9,4,42,128,18,112,27,-6,-24,-40)
 // wind-up, contact, follow-through, special motion: 'turn' spins around the vertical axis, 'flip' somersaults
 const moves={
  jab1:[P(-3,0,2,58,150,8,118,20,-8,-24,-42),P(8,20,10,90,90,-5,116,38,2,-36,-46),P(10,24,12,88,94,-12,112,42,2,-38,-50)],
  jab2:[P(-1,2,2,46,132,-45,85,22,-6,-22,-40),P(13,30,16,12,122,92,91,42,2,-46,-54),P(16,37,19,4,116,97,86,47,2,-51,-61)],
  hook:[P(-7,-16,-6,40,132,-85,5,28,0,-18,-36),P(13,34,18,-10,100,98,66,46,2,-48,-58),P(16,46,26,-14,78,122,152,51,4,-53,-67)],
  spin:[P(-2,12,0,20,110,-30,60,32,-14,-8,-42),P(6,-32,-14,64,132,-40,30,100,98,-7,-12),P(8,-20,-8,30,110,-62,8,80,54,-12,-28),'turn'],
  body:[P(-3,18,12,40,125,-50,60,36,-22,-26,-62),P(12,44,24,20,118,68,76,58,-16,-46,-68),P(15,51,28,8,108,84,94,63,-14,-51,-75)],
  knee:[P(-3,16,8,78,128,66,122,6,-40,-26,-54),P(13,-8,6,58,16,44,10,114,4,-10,-18),P(16,-17,0,40,0,28,-12,130,24,-13,-26)],
  upper:[P(-3,38,24,34,98,-24,26,54,-28,-36,-80),P(8,-14,-18,14,108,166,173,16,0,-18,-28),P(6,-25,-31,-12,78,184,198,8,-4,-12,-20)],
  axe:[P(-1,-22,-6,42,122,-24,58,152,156,-6,-10),P(12,24,16,24,98,-46,14,60,64,-18,-34),P(14,38,22,8,88,-62,-2,26,16,-31,-58)],
  launch:[P(-5,26,12,44,122,8,92,-12,-66,12,-42),P(8,-38,-22,72,122,-66,-36,144,148,-10,-14),P(4,-47,-29,92,142,-86,-62,163,174,-6,-10)],
  sweep:[P(-3,32,22,50,120,14,86,40,-64,16,-86),P(6,-20,12,-44,-64,-62,-92,82,87,62,-72),P(3,-8,8,-18,-38,-72,-102,106,114,58,-76)],
  flash:[P(-2,36,20,60,110,40,90,46,-50,-10,-84),P(4,-24,-12,122,150,-120,-150,128,132,64,20,0,52),P(0,-6,0,90,130,-80,-90,90,60,30,-30,0,48),'flip'],
  drop:[P(0,14,6,50,120,-40,20,58,-40,-10,-70,0,44),P(12,-78,-24,34,64,-14,24,93,91,85,87,0,44),P(9,-83,-28,52,92,-32,8,99,101,93,96,0,42)],
  back:[P(-4,4,0,20,100,60,140,28,-6,-24,-40),P(10,14,8,97,91,-62,-24,36,0,-38,-48),P(12,23,14,132,154,-82,-44,41,0,-43,-55),'turn'],
  air:[P(-2,-6,0,40,130,-60,70,50,-30,-20,-80,0,38),P(8,20,8,30,112,96,92,62,-6,-24,-76,0,38),P(10,29,12,-4,86,112,124,66,-10,-28,-82,0,38)],
  air2:[P(-2,8,0,40,130,-10,90,60,-60,-10,-70,0,38),P(8,-26,-8,62,114,-44,18,99,96,22,-64,0,38),P(6,-35,-14,82,132,-62,-4,113,120,14,-70,0,38)],
  slam:[P(0,-14,-4,158,170,148,164,62,-34,30,-62,0,40),P(4,34,26,58,112,-74,-42,12,4,66,-52,0,36),P(4,36,26,52,106,-78,-46,10,2,66,-54,0,36)],
  katana:[P(-6,-18,-4,152,198,140,180,24,-8,-20,-40),P(12,32,14,66,72,58,80,50,4,-46,-58),P(15,45,22,28,8,22,28,59,4,-53,-67)],
  hammer:[P(-8,-28,-8,176,222,168,205,22,-8,-16,-36),P(13,42,20,58,50,52,58,54,2,-46,-62),P(15,51,26,36,18,28,18,63,2,-53,-71)],
  grab:[P(-2,4,4,60,110,50,110,24,-4,-24,-42),P(10,18,8,86,82,80,86,40,2,-38,-48),P(13,27,12,80,102,76,106,47,2,-45,-57)],
  scarf:[P(-9,-14,2,-60,-20,30,110,30,4,-28,-52),P(14,26,12,96,92,-58,-30,54,4,-52,-62),P(12,20,10,92,90,-48,-14,50,2,-48,-60)],
  fury:[P(-8,34,18,-52,-78,-60,-88,50,-24,-34,-78),P(6,38,4,-66,-84,-74,-92,66,-8,-52,-88),P(7,42,8,-72,-92,-80,-100,68,-6,-54,-92)]
 }
 const states={
  guard:P(-6,8,4,74,162,62,158,42,-24,-32,-66),
  // A parry: both forearms meet the blow, then the front one throws it aside and opens the chest.
  meet:P(7,18,-4,98,150,84,140,46,-6,-46,-62),swat:P(10,-4,-10,146,112,-68,-34,50,2,-48,-60),
duck:P(-2,16,12,50,140,30,130,54,-30,-34,-84),
  head:P(-9,-30,-44,6,56,-34,16,34,8,-20,-28),gut:P(-8,48,44,40,18,30,6,44,-14,-12,-54),leg:P(-5,24,20,70,100,-50,-20,50,-30,-30,-80),
  crumple:P(-6,-20,-30,30,40,-30,-10,40,-46,-20,-84),splat:P(0,-8,-24,122,146,-112,-134,24,-2,-22,-6),
  tumble:P(0,-24,-32,116,138,-118,-142,54,8,-22,-66,0,36),lie:P(0,0,-6,22,44,-24,-34,12,0,-8,-32,-88,8),
  kneel:P(0,34,24,30,16,-16,-6,72,-14,-30,-92),rise:P(0,-9,-10,152,170,-38,6,88,-6,-20,-46,0,37),peak:P(0,17,2,66,118,-64,-26,92,-38,34,-66,0,30),fall:P(0,6,14,118,146,-112,-140,34,6,-12,-44,0,37),
  haul:P(-10,-24,8,104,98,70,96,34,18,-34,-22),orbit:P(0,-6,-12,176,184,-46,-20,26,-6,-24,-38),bound:P(0,18,24,14,40,-12,26,30,-16,10,-40,0,36),held:P(0,-16,-34,122,146,-60,-90,32,12,-16,-34,0,36),lift:P(-2,-20,-10,150,164,140,160,28,-8,-24,-40),wall:P(0,-6,0,130,160,30,80,64,-34,18,-30,0,34),
  roll:P(0,70,54,70,140,60,130,112,-30,90,-48,0,20),step:P(-6,-12,0,54,134,30,118,44,6,-34,-30),frozen:P(-3,-10,-14,80,120,-40,-10,30,-4,-24,-36),
  air:P(0,4,0,60,110,-40,20,46,-20,-20,-60,0,36),
  // Swung at the air: the blow has carried the whole body past its feet.
  trip:P(10,46,-24,96,70,-74,-112,62,18,-46,-86,0,26),
  // Down from high up: one hand on the floor, the other thrown back. Rising goes over the front knee.
  dropped:P(4,48,-30,34,18,-104,-128,88,-26,-8,-92,0,17),lifted:P(2,26,-12,38,60,-52,-20,58,-14,-22,-62,0,24.5),
  // Face down, and up again over both hands.
  prone:P(0,2,-24,138,96,-150,-100,4,-6,-10,-26,86,8),press:P(0,62,-34,30,6,-4,22,30,-52,-14,-74,18,13),
  // Toes over the edge: hips back, arms look for air.
  teeter:P(-7,-10,12,104,132,-96,-124,34,10,-16,-20,0,31),
  // One hand on the edge, then the whole body after it.
  clamber:P(4,-8,-22,172,184,64,104,28,-30,-14,-60,0,36),
  // Pushed from behind: the chest goes first, head and arms stay where they were.
  nape:P(6,30,-46,-46,-70,-64,-96,34,-16,-34,-52),
  // From the back to the feet: sit up on one hand, roll over a knee, push the floor away.
  prop:P(-2,-52,30,74,96,-34,-16,122,4,80,66,0,9),push:P(4,60,-26,12,6,44,74,80,-10,10,-86,0,19),
  // Weight goes on while the feet have stopped, or is already leaving the other way.
  brake:P(-7,-19,20,74,104,40,84,54,38,-4,-62,0,24.5),
  // The body has stopped, its weight has not: the chest goes on over the front knee and comes back.
  settle:P(5,25,-2,16,64,-34,14,44,-14,-34,-52,0,26),turnabout:P(4,24,-6,-20,40,70,120,34,-34,-52,-44,0,25),
  coil:P(-6,-10,4,50,130,-70,30,30,2,-30,-50),
  // People of the campaign who do not fight: how they rest, greet, fall and hang on.
  sit:P(0,6,2,24,74,14,66,84,4,76,-6),sleep:P(0,40,46,20,70,10,60,88,10,80,0),wave:P(0,-3,-4,150,176,-10,14,8,0,-10,-8),
  cheer:P(0,-6,-14,158,170,-156,-172,14,-6,-12,-14),carry:P(-2,-6,4,52,104,44,98,10,-4,-14,-20),climb:P(0,8,-20,166,176,120,164,62,-24,-8,-46,0,36),
  arms:P(0,-4,2,38,112,30,104,8,0,-10,-8),point:P(0,2,-2,84,88,-12,10,14,0,-12,-14),bow:P(-2,48,30,30,40,20,30,6,-6,2,-10),kneeling:P(0,10,14,28,76,18,66,70,-20,-16,-88),lean:P(-6,-14,6,22,96,14,90,26,8,-4,-6)
 }
 const D=PI/180
 const reach=(t,s)=>18*cos(t*D)+18*cos(s*D)
 const hipOf=c=>c[12]||max(9,reach(c[7],c[8]),reach(c[9],c[10]))
 const mix=(a,b,k)=>a.map((v,i)=>i===12?hipOf(a)+(hipOf(b)-hipOf(a))*k:v+(b[i]-v)*k)
 const ease=k=>k*k*(3-2*k),unit=k=>max(0,min(1,k)),bound=(v,m)=>max(-m,min(m,v)),half=v=>((v+180)%360+360)%360-180

 // ---- Who somebody is, told by the way they stand, move and wait. One table on top of the shared keyframes.
 // body: length of legs, torso, arms, head · stand: the stance · beat, sway, hop: rhythm of the idle body
 // run: stride length, lean, lift of the foot, bounce, swing of the arms, arms carried [upper, fore] ×2
 // off: where the hand that does not strike goes · wind: size of the wind-up · tilt: spine during a blow · weight: how deep a landing sinks
 // fidget, enter, win, lose: [pose, ticks, …], the last pose of enter, win and lose stays
 const vary=(p,o)=>{
  const q=[...p],put=(i,v)=>{q[i]=v[0];q[i+1]=v[1]}
  for(const k in o)k==='a'?put(3,o[k]):k==='b'?put(5,o[k]):k==='l'?put(7,o[k]):k==='r'?put(9,o[k]):q[{shift:0,spine:1,head:2,roll:11,hip:12}[k]]=o[k]
  return q
 }
 const plain={
  body:[1,1,1,1],stand:idle,beat:13,sway:1,hop:0,run:[1,23,18,4.6,54,4,92,4,92],off:[20,118],wind:1.2,tilt:0,weight:1,every:430,
  fidget:s=>[vary(s,{a:[70,150],b:[-30,-100],head:-14,spine:4}),16,vary(s,{a:[96,60],b:[-50,-30],spine:0,head:-6}),16,vary(s,{b:[-20,40]}),14],
  // The other habit: a hand to the knot of the scarf, a look up at the sky, a breath.
  habit:s=>[vary(s,{a:[36,158],head:-4,spine:4}),18,vary(s,{a:[44,166],head:-26,spine:-4}),34,vary(s,{a:[30,60],head:4}),14],
  // Fist into palm, a short bow.
  enter:s=>[vary(s,{spine:2,head:0,a:[52,122],b:[46,112],l:[10,-2],r:[-10,-14],hip:35}),52,vary(s,{spine:28,head:16,a:[60,118],b:[54,112],l:[10,-4],r:[-10,-18],hip:34}),26,vary(s,{spine:2,a:[52,122],b:[46,112],l:[10,-2],r:[-10,-14]}),14],
  win:s=>[vary(s,{spine:22,head:18,a:[30,96],hip:29}),12,vary(s,{spine:-8,head:-14,a:[166,176],b:[-18,58],l:[14,2],r:[-16,-20],hip:35}),1],
  lose:s=>[vary(states.kneel,{a:[24,10],b:[-14,-4]}),1]
 }
 const make=o=>{const q={...plain,...o};q.stand=q.stand.map((v,i)=>i===12?hipOf(q.stand):v);for(const k of ['habit','fidget','enter','win','lose'])q[k]=q[k](q.stand).map((v,i)=>i%2?v:v.map((w,j)=>j===12?hipOf(v):w));return q}
 const bull={
  body:[.86,1.06,1.16,.96],stand:P(3,27,-16,26,62,-30,34,50,2,-38,-60,0,28),beat:21,sway:1.7,run:[.8,25,13,4.4,26,14,64,-6,46],off:[-34,30],wind:1.3,tilt:8,weight:1.7,every:380,
  // Paws the ground with one hoof.
  fidget:s=>[vary(s,{spine:42,head:-18,r:[-8,-40]}),10,vary(s,{spine:42,head:-18,r:[-50,-82]}),9,vary(s,{spine:42,head:-18,r:[-6,-44]}),8,vary(s,{spine:42,head:-18,r:[-52,-84]}),9],
  // Rolls the neck, one shoulder after the other.
  habit:s=>[vary(s,{head:26,spine:30,a:[40,66]}),16,vary(s,{head:-38,spine:16,b:[-52,14]}),16,vary(s,{head:20,spine:30}),12],
  enter:s=>[vary(s,{spine:12,a:[60,118],b:[-64,-10]}),20,vary(s,{spine:32,a:[66,112],b:[58,100]}),12,vary(s,{spine:12,a:[60,118],b:[-64,-10]}),16,vary(s,{spine:32,a:[66,112],b:[58,100]}),40],
  win:s=>[vary(s,{spine:26,a:[10,60],b:[-10,50]}),14,vary(s,{spine:-10,head:-16,a:[102,196],b:[-102,-196],hip:29}),1],
  lose:s=>[P(-4,-6,46,34,24,-20,-12,100,40,84,54,0,11),1]
 }
 const fox={
  body:[1,.9,.95,.98],stand:P(-5,25,-10,66,100,-62,-24,56,-6,-20,-66,0,25),beat:9,sway:.9,hop:1.6,run:[1.12,36,19,2.4,7,-62,-78,-74,-92],off:[-66,-40],wind:.85,tilt:4,weight:.7,every:300,trick:'flip',
  // Looks over the shoulder, quick as a bird.
  fidget:s=>[vary(s,{spine:6,head:-34,hip:29,a:[34,70]}),16,vary(s,{spine:30,head:10}),9,vary(s,{spine:10,head:-30,hip:28}),12],
  // Nose to the ground: sniffs, freezes, sniffs again.
  habit:s=>[vary(s,{spine:62,head:-10,hip:18,a:[30,20]}),12,vary(s,{spine:66,head:2,hip:17,a:[26,16]}),6,vary(s,{spine:62,head:-10,hip:18,a:[30,20]}),6,vary(s,{spine:66,head:2,hip:17,a:[26,16]}),6,vary(s,{spine:20,head:-20,hip:28}),20],
  enter:s=>[vary(s,{spine:64,head:-34,a:[24,14],b:[-104,-120],l:[84,-8],r:[-20,-92],hip:17}),1],
  win:s=>[vary(s,{spine:44,hip:20}),10,vary(s,{spine:-14,head:-4,a:[138,288],b:[128,280],l:[28,-22],r:[-8,-12],hip:35}),1],
  lose:s=>[P(0,46,38,34,-8,20,-14,112,8,96,20,0,10),1]
 }
 const crane={
  body:[1.14,.98,1.1,.92],stand:P(-2,-3,4,78,64,-96,-128,46,-12,-7,-13,0,34),beat:27,sway:1.2,run:[1.22,4,14,2,9,58,42,-66,-94],off:[-98,-130],wind:1.1,tilt:-7,weight:.8,every:360,trick:'glide',
  // Stands on one leg, wings open.
  fidget:s=>[vary(s,{spine:-2,a:[104,86],b:[-108,-88],l:[98,-14],r:[-2,-4],hip:35.6}),58,vary(s,{l:[60,20]}),8],
  // Slow water with both hands.
  habit:s=>[vary(s,{a:[96,84],b:[60,70],spine:4}),30,vary(s,{a:[50,20],b:[-60,-30],spine:-6}),34,vary(s,{a:[110,128],b:[-104,-126]}),26],
  enter:s=>[vary(s,{spine:0,head:-4,a:[128,104],b:[-128,-104],l:[104,-10],r:[-2,-3],hip:35.8}),1],
  win:s=>[vary(s,{spine:-4,a:[104,186],b:[-30,-14],l:[8,2],r:[-8,-10],hip:35.6}),30,vary(s,{spine:36,head:22,a:[104,170],b:[-70,-60],l:[8,0],r:[-8,-14],hip:35}),1],
  lose:s=>[P(0,28,30,18,8,10,0,86,-10,14,-84,0,19),1]
 }
 const spark={
  body:[1,.92,.98,1.06],stand:P(1,15,-2,60,160,40,150,24,-14,-18,-46,0,31),beat:6,sway:.6,hop:3.4,run:[.86,7,24,5.6,56,14,122,14,122],off:[46,152],wind:.85,tilt:0,weight:.75,every:250,trick:'spin',
  // A burst of shadow boxing.
  fidget:s=>[vary(s,{a:[88,90],spine:20}),6,vary(s,{b:[84,88],spine:24}),6,s,5,vary(s,{b:[60,120],spine:26,hip:28}),5,vary(s,{b:[128,168],spine:-6}),10],
  // Shakes the hands loose, two hops on the toes.
  habit:s=>[vary(s,{a:[24,-14],b:[-20,30],hip:32}),5,vary(s,{a:[24,40],b:[-20,-20],hip:35}),5,vary(s,{a:[24,-14],b:[-20,30],hip:32}),5,vary(s,{a:[24,40],b:[-20,-20],hip:35}),5,vary(s,{spine:22,hip:25,a:[70,150]}),7,vary(s,{spine:0,hip:35.6}),7],
  enter:s=>[vary(s,{a:[20,40],b:[-20,10],spine:0,head:14}),12,vary(s,{a:[30,66],b:[-32,-8],spine:4,head:-14}),8,vary(s,{a:[20,40],b:[-20,10],spine:0,head:14}),12,vary(s,{a:[88,90],spine:20}),7,vary(s,{b:[84,88],spine:24}),7],
  win:s=>[vary(s,{spine:20,hip:24}),8,vary(s,{spine:-6,head:-16,a:[160,186],b:[-160,-186],l:[10,-20],r:[-12,-34],hip:35}),16,vary(s,{spine:12,head:6,a:[140,190],b:[-140,-190],hip:27}),9,vary(s,{spine:-6,head:-16,a:[164,176],b:[-164,-176],l:[10,-14],r:[-12,-30],hip:35}),1],
  lose:s=>[P(2,70,24,18,0,6,-10,70,-24,-8,-96,0,16),1]
 }
 const wall={
  body:[.93,1.06,1,1],stand:P(0,-2,6,62,166,-36,56,26,8,-24,-22,0,32.5),beat:31,sway:.7,run:[.86,3,11,1.8,14,62,160,-20,64],off:[-34,60],wind:1.05,tilt:-4,weight:1.35,every:460,
  // Two knocks on the shield.
  fidget:s=>[vary(s,{b:[34,96]}),9,vary(s,{b:[60,142],spine:2}),7,vary(s,{b:[34,96]}),8,vary(s,{b:[60,142],spine:2}),7],
  // Wipes the shield with a forearm and checks the shine.
  habit:s=>[vary(s,{b:[50,120],spine:6}),10,vary(s,{b:[66,96],spine:8}),10,vary(s,{b:[50,120],spine:6}),10,vary(s,{a:[84,150],head:16,spine:-8}),30],
  enter:s=>[vary(s,{spine:-5,head:4,a:[30,124],b:[22,104],l:[16,6],r:[-16,-10],hip:34}),1],
  win:s=>[vary(s,{spine:2,a:[78,170],b:[60,150]}),16,vary(s,{spine:-7,head:-4,a:[30,124],b:[22,104],l:[16,6],r:[-16,-10],hip:34}),1],
  lose:s=>[P(0,20,30,58,-20,-16,10,90,2,12,-84,0,19),1]
 }
 const thug={stand:P(4,17,22,6,30,-16,16,22,-2,-20,-34),body:[.97,1.02,1.06,1],beat:19,sway:1.6,run:[.92,16,13,3.4,30,2,50,2,50],off:[-26,16],every:310,fidget:s=>[vary(s,{head:-20}),14,vary(s,{head:40}),14],enter:s=>[s,1]}
 const knife={stand:P(-4,36,-20,24,86,-48,-86,56,-6,-26,-72,0,23),body:[.98,.94,1,1],beat:10,sway:1.2,run:[1.05,38,15,2.2,12,20,70,-56,-90],off:[-50,-90],enter:s=>[s,1]}
 const rattled={stand:P(-2,2,14,40,140,26,132,12,-10,-12,-28),body:[1,.98,.94,1.05],beat:4,sway:.55,run:[.8,-4,18,4,18,60,150,40,140],off:[30,140],enter:s=>[s,1]}
 const heron={stand:P(-2,24,-22,-46,-76,-74,-104,40,-14,-22,-52,0,28),body:[1.12,.94,1.04,.95],beat:8,sway:1,hop:2,run:[1.3,34,16,2,6,-58,-84,-76,-104],off:[-80,-110],trick:'glide',every:300,
  fidget:s=>[vary(s,{spine:-6,a:[120,96],b:[-120,-96],l:[96,-20],r:[-2,-6],hip:35}),44],enter:s=>[vary(s,{spine:-6,a:[120,96],b:[-120,-96],l:[96,-20],r:[-2,-6],hip:35}),1],win:s=>[vary(s,{spine:-10,a:[132,112],b:[-132,-112],hip:35}),1]}
 const blade={stand:P(-1,13,15,10,38,-26,-12,22,-6,-22,-38,0,32),body:[1.05,1,1.06,.97],beat:24,sway:1,run:[1.12,30,14,2,8,-34,-20,-48,-60],off:[-40,-30],tilt:3,every:500,
  fidget:s=>[vary(s,{head:-12,spine:4,a:[40,76]}),30,vary(s,{a:[4,20]}),16],enter:s=>[vary(s,{spine:0,head:20,a:[4,18]}),1],win:s=>[vary(s,{spine:-2,head:24,a:[4,12],b:[-10,0],l:[6,0],r:[-6,-8],hip:35.5}),1]}
 const ruler={stand:P(0,-5,-6,22,44,-44,34,9,1,-11,-13,0,35.4),body:[1.04,1.05,1.04,.96],beat:38,sway:.6,run:[1,-2,9,1,7,26,46,-44,34],off:[-46,30],tilt:-6,weight:1.2,every:520,
  fidget:s=>[vary(s,{a:[78,84],head:-12}),36],enter:s=>[s,1],win:s=>[vary(s,{a:[92,92],head:-14}),1]}
 const heavy={weight:1.8,wind:1.25,enter:s=>[s,1]}
 const styles={
  '':plain,horns:bull,ninja:fox,straw:crane,plume:spark,helm:wall,mask:thug,hood:knife,cap:rattled,crow:blade,crown:ruler,scarf:plain,
  kat:{...heavy,stand:P(-2,7,2,48,164,-24,26,28,6,-28,-38,0,31),body:[1,1.06,1.04,.94],beat:26,run:[.9,9,12,3.6,9,50,160,-20,30],off:[-40,20],every:400,fidget:s=>[vary(s,{a:[60,140],head:14}),12,vary(s,{a:[44,176]}),14]},
  sokol:heron,
  masz:{...heavy,stand:P(3,-9,12,26,142,-10,72,14,4,-16,-18,0,34),body:[.95,1.08,1,1],beat:30,sway:.8,run:[.78,-3,10,2.6,16,30,136,0,60],off:[-20,60],every:260,
   // Checks the watch.
   fidget:s=>[vary(s,{b:[34,136],head:34,spine:0}),40,vary(s,{b:[34,136],head:-6}),14]},
  kowal:{...heavy,stand:P(4,30,-14,18,34,-34,28,46,4,-38,-60,0,27),body:[.88,1.08,1.14,.9],beat:34,sway:1.8,run:[.78,28,10,4.6,14,10,30,-20,30],off:[-40,20],every:360,fidget:s=>[vary(s,{spine:16,a:[52,120]}),20,vary(s,{spine:36,a:[30,40]}),18]},
  jodla:{...crane,stand:P(-3,22,-8,-16,50,8,62,52,4,-36,-64,0,26),body:[1.08,.98,1.04,.95],beat:40,sway:.5,off:[-30,20],fidget:s=>[vary(s,{spine:26,a:[-24,40]}),50],enter:s=>[s,1],win:s=>[vary(s,{spine:2,l:[8,0],r:[-8,-10],hip:35}),1]},
  rdza:{...heavy,stand:P(0,-6,-2,30,128,-52,46,30,8,-26,-24,0,32),body:[.94,1.06,1.06,.94],beat:15,sway:3.4,run:[.92,2,12,3.4,18,34,124,-50,46],off:[-50,40],every:330,fidget:s=>[vary(s,{spine:-14,head:-20}),12,vary(s,{spine:2,head:8}),10,vary(s,{spine:-14,head:-20}),12]},
  zbieracz:{...ruler,stand:P(-1,-3,10,30,80,-46,30,16,0,-14,-20,0,34.8),every:300,fidget:s=>[vary(s,{a:[70,130],head:20}),44]},
  // People who do not fight.
  bun:{stand:P(0,10,8,26,84,20,78,6,-2,-6,-12),body:[.94,.96,.94,1],beat:18},kid:{stand:P(0,3,-10,14,40,-14,16,10,-4,-10,-20),body:[.9,.86,.9,1.05],beat:8,hop:1.6},beard:{stand:P(2,30,-14,-34,30,-42,24,10,-8,-8,-24),body:[.92,.98,1,1],beat:26}
 }
 for(const k in styles)styles[k]=make(styles[k])
 const styleOf=(hat,kind)=>kind&&styles[kind]||styles[hat]||styles['']
 // Which pose of a clip belongs to a moment.
 function clip(c,q,loop){
  let all=0;for(let i=1;i<c.length;i+=2)all+=c[i]
  if(loop)q%=all
  for(let i=0;i<c.length;i+=2){if(q<c[i+1])return c[i];q-=c[i+1]}
  return loop===undefined?c[c.length-2]:null
 }

 // ---- Standing, running
 // Fatigue shows below a quarter of health, pride when nobody has touched them.
 function stance(r,p,t){
  const st=r.st,w=r.tired,b=sin(t/(st.beat*(1-w*.35))+p.id*2)*st.sway*(1+w*1.6),h=st.hop*(1-w)*(.5-.5*cos(t/st.beat*2)),q=[...st.stand],up=r.proud*4
  q[1]+=b*1.8+w*15-up;q[2]+=w*15-up-b*.8;q[3]+=b*3-w*10;q[4]-=b*4+w*38;q[5]-=b*3;q[6]+=b*4-w*30;q[12]-=w*2.5+.5+b*.5+h
  const z=sin(t/71+p.id*3)*(1-w);q[0]+=z*2.6;q[1]-=z*2.2;q[2]+=z*1.6;q[12]-=abs(z)*.8
  return q
 }
 const frac=v=>v-Math.floor(v)
 // Angles of thigh and shin that put the foot at a place below the hip. Knees always bend forward.
 function bendLeg(x,y,l=18){
  const d=min(l*1.998,max(4,hypot(x,y))),a=atan2(x,y)/D,k=Math.acos(d/2/l)/D
  return [a+k,a-k]
 }
 // Contact, passing, flight. A foot on the ground travels exactly as fast as the body, so it does not slide.
 const stride=(st,pace)=>(56+66*pace)*st.run[0],share=pace=>.62-.34*pace
 function gait(r,p){
  const st=r.st,[,lean,lift,bob,swing,...arms]=st.run,back=p.vx*p.f<0,pace=r.pace,L=stride(st,pace)/st.body[0],d=share(pace),S=d*L*.98,on=[],legs=[],u=r.cycle
  // The hips are never higher than the standing leg is long, and lowest in the middle of a step.
  const H=min(33.4-pace-(back?1:0),sqrt(max(400,1190-(S/2+pace*2)**2))),hip=H-bob*pace*(.5+.5*cos((u-d/2)*4*PI))+pace*.6
  for(const o of [0,.5]){
   const w=frac(u+o),ground=w<d,t=(w-d)/(1-d);on.push(ground)
   const x=ground?S*(.5-w/d):S*(ease(t)-.5)-9*pace*sin(2*PI*t),y=ground?0:lift*(.45+.55*pace)*sin(PI*t**.72)*(1.3-.5*t)
   legs.push(...bendLeg(x+pace*2,max(5,hip-y)))
  }
  const s=cos((u-d/2+.1)*2*PI)*swing*(.45+.55*pace),c=max(0,s)*.5
  const q=P(back?-1:2*pace,back?st.stand[1]-6:lean*(.35+.65*pace)+sin(u*4*PI)*2.6*pace,back?2:-lean*.35,arms[0]-s,arms[1]-s*.92+c,arms[2]+s,arms[3]+s*.92,...legs,0,hip)
  if(back)for(const i of [3,4,5,6])q[i]+=(st.stand[i]-q[i])*.75
  return {q,on}
 }

 // ---- Blows
 // A blow travels through the body like a whip: hips and back lead, thigh or upper arm next, shin or fist last.
 // For each angle: when it starts and when it arrives, as a share of the snap.
 const whip=[[0,.6],[0,.65],[.15,.8],[.1,.8],[.42,1],[.1,.8],[.42,1],[.05,.72],[.45,1],[0,.6],[0,.7],[0,1],[0,1]]
 const loose=[[0,.7],[0,.75],[.1,.9],[.12,.95],[0,.8],[.12,.95],[0,.8],[.1,.9],[0,.75],[.2,1],[.2,1],[0,1],[0,.9]]
 const part=(k,[a,b])=>min(1,max(0,(k-a)/(b-a)))
 const flow=(a,b,k,order)=>a.map((v,i)=>{const e=ease(part(k,order[i]));return i===12?hipOf(a)+(hipOf(b)-hipOf(a))*e:v+(b[i]-v)*e})
 const out=k=>1-(1-k)**3
 // Which limb strikes. The other arm and the back carry the character of the fighter.
 const limb={jab1:4,jab2:6,hook:6,body:6,upper:6,back:4,air:6,katana:4,hammer:4,spin:8,knee:7,axe:8,launch:8,sweep:8,flash:8,drop:8,air2:8,slam:10}
 function flavour(k,c,st,w){
  if(!w||st===styles[''])return c
  const at=limb[k],q=[...c],turn=(i,u,f,m)=>{q[i]+=(u-q[i])*m*w;q[i+1]+=(f-q[i+1])*m*w}
  q[1]+=st.tilt*w
  if(at===4||at===7||at===8)turn(5,...st.off,at===4?.7:.45)
  if(at===6)turn(3,...st.off.map(v=>v*.6+c[3]*.4),.5)
  return q
 }
 // Starts from the pose the body is in, so one blow pours into the next. The age may be a fraction.
 function strike(k,m,q,from=idle,st=styles[''],home=idle){
  const [w0,h,f]=moves[k]
  if(k==='slam')return q<9?mix(from,w0,out(min(1,q/6))):mix(w0,h,ease(min(1,(q-8)/4)))
  const w=w0.map((v,i)=>i<2?v*st.wind:v),snap=max(3,m[0]*.45),rest=m[1]+3
  const c=q<m[0]-snap?mix(from,w,out(max(0,q)/(m[0]-snap))):q<=m[0]?flow(w,h,(q-m[0]+snap)/snap,whip):q<=rest?mix(h,f,out((q-m[0])/(rest-m[0]))):flow(f,home,min(1,(q-rest)/max(1,m[2]-rest)),loose)
  return flavour(k,c,st,unit(q/5)*(1-ease(unit((q-rest)/max(1,m[2]-rest)))))
 }
 // Spins and somersaults belong to the blow as well.
 function whirl(k,m,q){
  const kind=moves[k][3],u=max(0,min(1,(q-1)/m[0]))
  return {turn:kind==='turn'?ease(u)*360:0,roll:kind==='flip'?-360*ease(max(0,min(1,(q-4)/(m[2]-14)))):0}
 }

 // ---- What the body wants to do. key names the reason: a new reason never makes the body jump.
 // Whichever side is nearer to the floor when the body comes down is the side it lies on. No turning in mid-air to get there.
 function settleDown(r){
  const a=half(r.cur[11]+r.roll);r.prone=a>10&&a<170;r.cur=[...r.cur];r.cur[11]=r.prone?a:half(a+88)-88;r.roll=0
 }
 function fallen(p,r){
  const u=p.down,home=r.st.stand
  if(r.key!=='lie'&&u>30)settleDown(r)
  if(u>30)return {key:'lie',pose:r.prone?states.prone:states.lie,rate:.4,roll:null,free:1}
  if(r.prone)return u>17?{key:'press',pose:states.press,rate:.3,free:1}:{key:'push',pose:u>8?states.push:mix(home,states.push,u/9*.7),rate:u>8?.2:.3}
  return u>19?{key:'prop',pose:states.prop,rate:.34,free:1}:{key:'push',pose:u>8?states.push:mix(home,states.push,u/9*.7),rate:u>8?.17:.3}
 }
 function helpless(p,r,t,by){
  if(by?.act?.k!=='hold')return {key:'bound',pose:states.bound,rate:.5,free:1,roll:by?.act?.k==='whirl'?r.roll+by.act.spin*13:r.roll*.8}
  const q=by.act.age
  return {key:'held',pose:states.held,rate:.6,free:1,roll:q<13?-8:(by.act.back?-1:1)*-min(168,(q-13)*10)}
 }
 // A thrown body has no muscles: arms and legs trail behind the flight and flap, each at its own pace.
 function limp(p,r,t){
  const v=hypot(p.vx,p.vy),k=min(.75,v/16)*(p.vy<0?1:max(0,.6-p.vy*.12))*(p.kd>1?0:1),back=atan2(-p.vx*p.f,-p.vy)/D-r.roll,near=(a,b)=>a+half(b-a)*k,q=[...states.tumble]
  for(const [i,j,n] of [[3,4,0],[5,6,1.7],[7,8,3.1],[9,10,4.4]]){const flap=sin(t/2.7+n)*22*k,w=i>6?bound(half(back),68):back;q[i]=near(q[i],w+flap);q[j]=near(q[j],(i>6?bound(half(back),110)-20:back)+flap*1.7)}
  q[2]+=sin(t/3.3)*14*k;return q
 }
 function hurt(p,r,t){
  if(p.ground<0&&p.kd){
   // Going up the body turns freely, coming down it finds its back.
   const s=p.zone==='gut'?-1:1,left=((r.roll*s+84)%360+360)%360
   return {key:'tumble',pose:limp(p,r,t),rate:.62,free:1,roll:r.roll-(p.kd>1?min(34,left*.3):p.vy<0?6:min(16,left*.14))*s}
  }
  if(p.stun>17&&p.zone==='gut'&&!r.nape)return {key:'fold',pose:mix(states.gut,states.kneel,.3+.1*sin(t/5)),rate:.8}
  if(p.zone==='trip')return {key:'trip',pose:vary(mix(states.trip,states.brake,.5+.5*sin(p.stun/4)),{a:[96+sin(t/3)*34,70+sin(t/3)*40]}),rate:.5}
  const k=r.nape?'nape':states[p.zone]?p.zone:'head'
  // A tap moves the head, a heavy blow the whole body; and the body comes back before the mind does.
  const force=r.force*(.35+.65*unit(p.stun/12));return {key:'hurt'+k,pose:mix(vary(r.st.stand,{hip:hipOf(r.st.stand)}),states[k],force),rate:.8,free:p.ground<0}
 }
 const grips={
  // Hanging: the arm points at the ring, the legs stay behind the way the body flies and shoot forward at the end.
  // The body lies along the rope, all the way round.
  swing:p=>{const u=(p.act.ang+(p.act.turns||0)*PI*2)*p.f/D,v=max(-32,min(32,p.act.spin*p.f*300));return {key:'swing',pose:P(0,-6-v*.35,-10,180,180,-40-v,-70-v,36-v*.8,-8-v,-6-v*.8,-60-v*.7,0,36),rate:.45,free:1,roll:-u}},
  leash:()=>({key:'leash',pose:states.haul,rate:.6}),
  whirl:p=>{const c=[...states.orbit],u=cos(p.act.ang)*p.f;c[3]+=u*-34;c[4]+=u*-46;c[1]+=u*-9;c[0]+=u*-4;return {key:'whirl',pose:c,rate:.8}},
  hold:p=>{const q=p.act.age;return {key:'hold',pose:q<12?moves.grab[1]:q<28?states.lift:mix(states.lift,moves.hook[1],.8),rate:.4}}
 }
 function dodge(p){
  if(p.chase>=0)return {key:'chase',pose:vary(states.roll,{hip:34}),rate:.6,roll:0,free:1}
  return p.dashDir===p.f?{key:'roll',pose:states.roll,rate:.7,roll:(9-p.dash)*40,free:1}:{key:'step',pose:states.step,rate:.6,free:1}
 }
 function aloft(p,r){
  if(p.tie===-2&&p.tied>12)return p.vy<-5?{key:'clamber',pose:states.clamber,rate:.6,free:1}:{key:'over',pose:vary(states.roll,{hip:30,a:[70,40],b:[60,30]}),rate:.45,free:1}
  if(p.wall)return {key:'wall',pose:states.wall,rate:.4,free:1}
  // Up with a knee and a fist, gathered at the top, open again for the ground.
  const q=p.vy<0?mix(states.rise,states.peak,ease(unit((p.vy+8)/8))):mix(states.peak,states.fall,ease(unit(p.vy/7))),k=r.st.trick,u=r.trick
  if(k==='glide'&&p.vy>-3){q[3]=112;q[4]=92;q[5]=-112;q[6]=-92}
  if(!u||!k||k==='glide')return {key:'air',pose:q,rate:.25,free:1}
  return k==='flip'?{key:'flip',pose:vary(states.roll,{hip:34}),rate:.5,free:1,roll:360*ease(1-u/18)}:{key:'twirl',pose:vary(q,{a:[150,170],b:[-150,-170]}),rate:.4,free:1,turn:360*ease(1-u/18)}
 }
 // Hands speak too. Two beats of every gesture, so nobody waves like a metronome.
 const talks={
  joy:u=>({spine:-4,head:-8,a:[74+u*44,128+u*30],b:[-40-u*30,40+u*20]}),anger:u=>({spine:13,head:4,a:[84+u*8,92+u*12],b:[-34,30+u*12]}),sad:u=>({spine:13,head:19+u*4,a:[10+u*8,18+u*14],b:[-8,4]}),
  fear:u=>({spine:-8,head:-4+u*5,a:[52+u*10,140+u*8],b:[40+u*8,132]}),awe:u=>({spine:-5,head:-12,a:[58+u*24,96+u*26],b:[-52-u*18,-22+u*30]}),sly:u=>({spine:7,head:8,a:[44+u*10,120-u*16],b:[-48,42]}),
  tired:u=>({spine:15,head:12,a:[16+u*18,40+u*22],b:[-10,8]}),ask:u=>({spine:6,head:-7+u*3,a:[44+u*16,92+u*18],b:[-16,20+u*10]}),proud:u=>({spine:-7,head:-5-u*4,a:[-34,58+u*8],b:[30,-52]}),focus:u=>({spine:9,head:2,a:[40+u*10,112+u*10],b:[-18,60+u*8]}),
  resign:u=>({spine:12,head:15+u*5,a:[26+u*20,64+u*26],b:[-30-u*14,-58-u*20]}),relief:u=>({spine:3-u*6,head:9-u*12,a:[34+u*5,142],b:[-6,8]}),hum:u=>({spine:1,head:-2+u*4,a:[32+u*30,82+u*34],b:[-22,14+u*10]})
 }
 const gesture=(s,m,t)=>vary(s,(talks[m]||talks.hum)(.5+.5*sin(t/11)*sin(t/29+1)))
 const listen=(s,m,t)=>vary(s,{spine:m==='anger'||m==='fear'?-5:4,head:(m==='sad'?10:-1)+4*max(0,sin(t/19)),a:[14,26],b:[-10,12]})
 function grounded(p,r,t,c){
  const v=abs(p.vx),home=stance(r,p,t)
  if(c.mood){const k=r.st[c.mood];return {key:c.mood,pose:clip(k,c.at||0),rate:.2}}
  if(r.heavy&&v<2.4)return {key:'dropped',pose:r.heavy>11?states.dropped:r.heavy>4?states.lifted:mix(states.lifted,home,.6),rate:r.heavy>11?.85:.26}
  if(p.run&&v>.6)return p.run*p.vx<0&&v>1.4&&p.run===p.f?{key:'turnabout',pose:states.turnabout,rate:.5,slide:1}:run(p,r)
  if(r.brake)return r.brake>9?{key:'brake',pose:brakeOf(r.st),rate:.42}:{key:'settle',pose:mix(home,states.settle,min(1,r.brake/7)),rate:.3}
  if(c.edge)return {key:'teeter',pose:totter(c.edge*p.f,t),rate:.34}
  if(c.say||c.hear)return {key:'speech',pose:c.say?gesture(home,c.say,t+(p.id||0)*13):listen(home,c.hear,t+(p.id||0)*13),rate:.13}
  if(p.warn>0)return {key:'coil',pose:mix(home,states.coil,.8),rate:.3}
  if(p.talk>0||r.still>r.st.every){const q=p.talk>0?clip(r.st.fidget,100-p.talk,p.talk>30):clip(r.turnBy%2?r.st.habit:r.st.fidget,r.still-r.st.every,null);if(q)return {key:'fidget',pose:q,rate:.3};if(r.still>r.st.every){r.still=0;r.turnBy++}}
  return {key:'idle',pose:home,rate:.22}
 }
 // Everybody stops in the own way: the light one sits low and leans, the tall one stays upright, the heavy one digs in.
 const brakes=new Map()
 function brakeOf(st){
  if(!brakes.has(st)){const w=st.weight,q=[...states.brake];q[1]=q[1]*(.6+w*.4)+st.stand[1]*.3;for(const i of [3,4,5,6])q[i]+=(st.stand[i]-q[i])*.4;q[7]+=(w-1)*8;q[12]=min(30,24.5+(1-w)*3+(st.body[0]-1)*16);brakes.set(st,q)}
  return brakes.get(st)
 }
 // On the edge the arms circle against each other; the side the drop is on decides which way the hips give.
 function totter(way,t){const u=sin(t/4.3),v=cos(t/4.3);return vary(states.teeter,{spine:way*-9+u*5,head:way*12-u*4,a:[104+u*46,132+v*34],b:[-96+v*46,-124+u*34],shift:way*-6+u*1.5})}
 function run(p,r){const {q,on}=gait(r,p);return {key:p.vx*p.f<0?'back':'run',pose:q,rate:.34,on,tol:16,lean:1}}
 // Where somebody was put by the story, and what the story does with them.
 const airs={
  fall:(p,t)=>({key:'flail',pose:P(0,-14,-26,130+sin(t/3)*36,150+sin(t/3+1)*30,-126+sin(t/3.4)*36,-150+sin(t/2.7)*30,38+sin(t/4)*22,-10,-22-sin(t/4)*22,-54,0,36),rate:.4,free:1,roll:sin(t/19)*22}),
  climb:(p,t)=>({key:'climb',pose:mix(states.climb,vary(states.climb,{hip:30}),.5+.5*sin(t/7)),rate:.3,free:1}),
  reel:()=>({key:'bound',pose:states.bound,rate:.5,free:1})
 }
 const manners={
  wave:t=>vary(states.wave,{a:[148,164+sin(t/6)*26]}),
  cheer:t=>{const u=sin(t/6)*12;return vary(states.cheer,{a:[158+u,170-u],b:[-156+u,-172-u]})},
  doze:t=>mix(states.sleep,states.sit,.12+.1*sin(t/40)),
  dance:t=>{const u=sin(t/9),v=sin(t/18);return P(v*8,v*7,-v*8,90+u*56,130+u*40,-(90-u*56),-(130-u*40),16+u*20,-6,-16+u*20,-22)},
  flail:t=>airs.fall(null,t).pose
 }
 const names={hold:'carry',kneel:'kneeling'}
 function manner(p,t){const k=names[p.pose]||p.pose,f=manners[k];if(!f&&!states[k])return null;if(k==='sleep')return {key:'asleep',pose:vary(states.lie,{a:[150,78+sin(t/40)*3],l:[24,-20]}),rate:.3,roll:null,free:1};return {key:'as'+k,pose:f?f(t):states[k],rate:.2,free:p.ground<0}}
 // The way out of a blow tells how it ended: a hit pushes back into the stance, thin air pulls the body on, a guard throws it back.
 function spent(c,a,m,q){
  if(!m[3]||q<=m[1]||a.hit)return c
  const u=sin(PI*unit((q-m[1])/(m[2]-m[1]))**.7),d=a.hits?.some(h=>typeof h==='number')?-1:1
  c=[...c];c[0]+=u*6*d;c[1]+=u*(d>0?15:-20);c[2]-=u*(d>0?12:-6);c[3]+=u*(d>0?-26:34);c[5]-=u*(d>0?30:-24);return c
 }
 // Target pose and how quickly the body should reach it.
 function target(p,r,t,m,by,c={}){
  const a=p.act
  if(p.part&&airs[p.part.st])return airs[p.part.st](p,t+p.id*31)
  if(p.held>=0)return helpless(p,r,t,by)
  if(p.down)return fallen(p,r)
  if(p.frozen)return {key:'ice',pose:states.frozen,rate:.3}
  if(p.stick)return {key:'splat',pose:states.splat,rate:1,free:1}
  if(p.stun>5||(p.splat||p.kd)&&p.stun)return hurt(p,r,t)
  if(grips[a?.k])return grips[a.k](p)
  if(a&&moves[a.k]&&!(p.gun&&!m[3]&&!['slam','fury','grab','scarf'].includes(a.k))){
   const q=a.age+(r.creep||0)
   return {key:a.k,pose:spent(strike(a.k,m,q,r.from,r.st,r.st.stand),a,m,q),exact:true,blow:a.age<=m[1]+3&&a.age>=m[0]*.5?limb[a.k]:0,kick:limb[a.k],before:(limb[a.k]>6?m[0]*.5:m[0])-a.age,...whirl(a.k,m,q)}
  }
  if(p.dash||p.chase>=0)return dodge(p)
  if(r.swat)return {key:'swat',pose:mix(states.meet,states.swat,ease(unit((14-r.swat)/5))),rate:1,snap:1}
  if(p.guard)return {key:'guard',pose:states.guard,rate:.6}
  if(p.pose&&(abs(p.vx)<.6||p.pose==='dance')){const q=manner(p,t+p.id*17);if(q)return q}
  if(p.palm&&p.ground>=0&&abs(p.vx)<.6)return {key:'palm',pose:states.point,rate:.3}
  return p.ground<0?aloft(p,r):grounded(p,r,t,c)
 }

 // ---- Forward kinematics. Turning uses real depth: shoulders and hips have width, so a spin never looks flat.
 // squash flattens or stretches the whole body, far lengthens the striking limb for the few frames of a snap.
 // Points 11 and 12 are the shoulders.
 const depth=[0,0,0,10,9,-10,-9,6,7,-6,-7,8,-8]
 // Point 13 is the waist: the back is a bow, not a board. bend: how much further the chest leans than the hips.
 const curl=c=>bound(c[1]*.3,17)
 function joints(c,p,turn,roll,squash=0,far=0,limbAt=0,[bl,bt,ba,bh]=plain.body,bend=curl(c)){
  const k=p.h/66,ct=cos(turn*D),st=sin(turn*D),out=[]
  const grow=(i,l)=>i===limbAt?l*(1+far):l
  const [shift,sp,hd,ua,fa,ub,fb,ta,sa,tb,sb,ro,hip]=c,T=27*bt,A=14*ba,L=18*bl
  const up=hip?hip*(1+(bl-1)*unit((hip-14)/14)):max(9,reach(ta,sa),reach(tb,sb))*bl
  const down=(o,a,l)=>[o[0]+sin(a*D)*l,o[1]+cos(a*D)*l]
  const h=[shift,-up],waist=[h[0]+sin((sp-bend)*D)*T*.5,h[1]-cos((sp-bend)*D)*T*.5],n=[waist[0]+sin((sp+bend)*D)*T*.5,waist[1]-cos((sp+bend)*D)*T*.5]
  const head=[n[0]+sin((sp*.5+hd)*D)*(9+6*bh),n[1]-cos((sp*.5+hd)*D)*(9+6*bh)]
  // The shoulder follows its arm, which twists the chest into a punch.
  const s1=[n[0]+2.5+4.5*sin(ua*D),n[1]+4-3*max(0,-cos(ua*D))],s2=[n[0]-3.5+7.5*max(0,sin(ub*D))+2*min(0,sin(ub*D)),n[1]+4-3*max(0,-cos(ub*D))]
  const e1=down(s1,ua,A),h1=down(e1,fa,grow(4,A)),e2=down(s2,ub,A),h2=down(e2,fb,grow(6,A))
  const k1=down(h,ta,L),f1=down(k1,sa,grow(8,L)),k2=down(h,tb,L),f2=down(k2,sb,grow(10,L))
  const w=(ro+roll)*D,cy=hip&&hip<12?h[1]:h[1]-8,cw=cos(w),sw=sin(w)
  const wide=1+squash*.7,tall=1-squash;[head,n,h,e1,h1,e2,h2,k1,f1,k2,f2,s1,s2,waist].forEach(([x,y],i)=>{
   const dx=x-h[0],dy=y-cy
   out.push([p.x+((h[0]+dx*cw-dy*sw)*ct+(depth[i]||0)*st)*p.f*k*wide,p.y+(cy+dx*sw+dy*cw)*k*tall])
  })
  return out
 }

 // ---- A living body: momentum between poses, feet that stay where they were put, weight in the knees.
 const zeros=()=>Array(13).fill(0)
 function rig(p,hat,kind){
  const st=styleOf(hat,kind),cur=[...st.stand],foot=()=>({x:p.x,y:p.y,on:false,t:-1,n:6,sx:0,sy:0,ox:0,oy:0,flat:1})
  return {st,k:p.h/66,cur,from:cur,goal:cur,key:'',vel:zeros(),off:zeros(),roll:0,yaw:0,turn:0,spun:0,squash:0,bounce:0,bend:0,bendV:0,look:0,creep:0,sink:0,sinkV:0,sway:0,swayV:0,hop:0,drop:0,lean:0,cycle:0,pace:0,air:0,fell:0,brake:0,turnBy:0,heavy:0,fast:0,prone:false,force:1,still:0,trick:0,jumps:0,tired:0,proud:0,nape:false,
   f:p.f,vx:p.vx,x:p.x,stun:0,runs:0,feet:[foot(),foot()],mark:'',markAge:0}
 }
 const legs=[[7,9],[8,10]]
 // Which leg is the front one is only a name. Changing the name keeps both feet on the ground during a turn.
 function swapLegs(r){
  r.feet.reverse();for(const f of r.feet)f.moved=true
  for(const a of [r.cur,r.vel,r.off])for(const [i,j] of legs)[a[i],a[j]]=[a[j],a[i]]
 }
 function fly(r,p){
  if(!r.air&&p.vy<-4&&!p.stun)r.bounce-=.05
  r.air++;r.fell=max(0,p.vy);r.still=0
  if(p.jumps>1&&p.jumps>r.jumps&&p.vy<0)r.trick=18
 }
 function touch(r){
  if(!r.air){if(r.heavy)r.heavy--;if(r.fast)r.fast--;return}
  if(r.air>3)r.sinkV+=min(6.5,(.8+r.fell*.36)*r.st.weight)
  if(r.air>9)r.bounce+=.05+min(.05,r.fell*.004)
  r.heavy=r.air>9&&r.fell>12?20:0;r.fast=r.air>6?12:0
  r.air=r.trick=0
 }
 // The blow travels through the whole body: the head snaps, the arms fly up a moment later.
 function jolt(r,p){const d=(p.vx*p.f<0?-1:1)*min(1.4,.5+abs(p.vx)*.09);r.vel[1]+=d*7;r.vel[2]+=d*12;for(const [i,v] of [[3,-9],[4,-20],[5,-11],[6,-22]])r.vel[i]+=d*v}
 // Things that happened since the last tick, read from the difference.
 function notice(r,p,c){
  if(p.f!==r.f){r.f=p.f;r.yaw=180-r.yaw;swapLegs(r)}
  if(p.act&&(r.actK!==p.act.k||p.act.age<r.actAge-5)){r.from=[...r.cur];const w=moves[p.act.k]?.[0];if(w)for(let i=3;i<7;i++)while(abs(r.from[i]-w[i])>200)r.from[i]+=r.from[i]<w[i]?360:-360}
  r.actK=p.act?.k;r.actAge=p.act?p.act.age:0
  if(p.stun>r.stun+3)r.force=min(1.12,.42+p.stun/42+abs(p.vx)*.025)
  if(p.act||p.stun||p.dash||p.guard)r.heavy=0
  if(p.stun>r.stun+3)r.nape=p.vx*p.f>1.5&&!p.kd
  if(p.stun>r.stun+3&&!c.hold||p.stun>r.stun+3&&!r.stun)jolt(r,p)
  r.stun=p.stun
  if(p.ripe>(r.ripe||0)+20&&!p.dash)r.swat=14
  if(p.act||p.stun||p.dash)r.swat=0
  r.ripe=p.ripe
  // In a dodge along the floor the simulation keeps the body floating; the picture remembers where it started.
  if(p.dash&&!r.dash)r.low=r.air<3
  r.dash=p.dash
  // A blow caught on the guard drives the whole body into its heels.
  if(p.guard&&p.stam<r.stam-4){r.vel[0]-=5;r.vel[1]-=9;r.vel[3]-=14;r.vel[5]-=14;r.sinkV+=2.4}
  r.stam=p.stam
  // During hit stop the blow keeps sinking in, slowly.
  r.creep=c.hold&&p.act?min(1.6,r.creep+.14):max(0,r.creep-.5)
  if(c.hold)return
  p.ground<0?fly(r,p):touch(r)
  r.jumps=p.jumps;if(r.trick)r.trick--;if(r.swat)r.swat--
  const v=abs(p.vx),calm=p.ground>=0&&!p.act&&!p.stun&&!p.guard&&v<.5
  if(p.run&&p.ground>=0&&!r.runs)r.cycle=p.vx*p.f<0?0:share(0)-.5
  if(r.runs&&!p.run&&p.ground>=0&&v>2.4&&!p.act&&!p.stun&&p.vx*p.f>0)r.brake=Math.round(14+6*r.st.weight)
  else if(r.brake)r.brake--
  if(p.run||p.act||p.stun||p.ground<0)r.brake=0
  r.runs=p.run;r.still=calm?r.still+1:0
  r.pace+=(min(1,v/5.3)-r.pace)*(r.runs?.2:1);r.cycle+=p.vx*p.f/(r.k*stride(r.st,r.pace))
  // The chest is heavy: it goes on when the hips stop and stays behind when they start.
  r.push=bound((p.vx-r.vx)*p.f*-5.5,16)*(p.act?.4:1)
  r.lean+=(bound((p.vx-r.vx)*p.f*8,13)*(p.stun||p.act?0:1)-r.lean)*.22;r.vx=p.vx
  const low=p.hp<p.max*.25&&!p.poiseMax?1:0;r.tired+=(low-r.tired)*.05;r.proud+=((p.hp>=p.max?1:0)-r.proud)*.05
  // Hair and hems follow a moment later and swing past.
  const pull=bound(-p.vx*p.f*3.4+p.vy*2.2,46)+sin(r.cycle*PI*2)*(p.run?7:0);r.swayV=(r.swayV+(pull-r.sway)*.13)*.82;r.sway+=r.swayV
  r.sinkV=(r.sinkV-r.sink*.2)*.74;r.sink=max(-3,min(15,r.sink+r.sinkV))
  r.bounce=(r.bounce-r.squash*.22)*.76;r.squash=max(-.12,min(.15,r.squash+r.bounce))
 }
 // The goal moves on its own; only the difference that is left over from the previous reason fades, like a spring.
 function pursue(r,q,hold){
  const goal=q.pose[12]?q.pose:[...q.pose];if(!goal[12])goal[12]=hipOf(goal)
  if(q.exact){r.vel=goal.map((v,i)=>bound((v-r.cur[i])*.55,26));r.off.fill(0);r.cur=goal}
  else{
   // A struck body still creeps in hit stop, a frozen one looks like cardboard.
   if(hold&&!q.snap&&r.beat++%3)return
   const fresh=q.key!==r.key,k0=.1+q.rate*.42,d0=q.rate>.7?.56:.64
   for(let i=0;i<13;i++){
    // The end of a limb comes later than its root and swings a little past the goal.
    const late=i===4||i===6||i===2,k=late?k0*.78:k0,d=late?d0+.09:i===3||i===5?d0+.05:d0
    if(fresh)r.off[i]=r.cur[i]-goal[i];else if(abs(r.goal[i]-goal[i])>12)r.off[i]+=r.goal[i]-goal[i]
    if(i>2&&i<7&&abs(r.off[i])>200)r.off[i]-=360*Math.sign(r.off[i])
    r.vel[i]=(r.vel[i]-r.off[i]*k)*d;r.off[i]+=r.vel[i]
   }
   r.cur=goal.map((v,i)=>v+r.off[i])
  }
  r.goal=goal;r.key=q.key
 }
 function rotate(r,p,q,hold){
  if(q.roll===undefined||q.roll===null){r.roll=half(r.roll);r.roll=abs(r.roll)<4?0:r.roll-bound(r.roll*.36,p.ground<0?20:32)}
  else if(!hold||p.act)r.roll+=bound(q.roll-r.roll,64)
  if(!q.turn&&r.spun){r.yaw=half(r.spun+r.yaw)}
  r.spun=q.turn||0
  if(!hold)r.yaw=abs(r.yaw)<6?0:r.yaw-Math.sign(r.yaw)*max(9,abs(r.yaw)*(p.act?.5:.27))
  r.turn=r.spun+r.yaw
 }
 // Body without the care for the feet. Used for the path of a fist as well.
 function shape(r,p,c,turn,roll,far,at){
  const pts=joints(c,p,turn,roll,r.squash,far,at,r.st.body,curl(c)+r.bend),d=p.ground<0||r.free?0:r.drop+r.sink*r.k
  if(d)for(const q of pts)q[1]+=d
  return pts
 }
 function foothold(r,p,q,D,i,k){
  const f=r.feet[i],o=r.feet[1-i],free=r.free||q.blow===8+i*2||q.blow===7&&!i,near=q.on?q.on[i]:p.y-D[1]<11*k,alone=!o.on&&o.t<0&&p.y-o.y>2*k||o.on&&p.y-o.y>2*k
  if(free||!near){
   if(f.on||f.t>=0||f.moved){f.ox=f.x-D[0];f.oy=f.y-D[1];f.on=f.moved=false;f.t=-1}
   f.ox*=.68;f.oy*=.68;f.x=D[0]+f.ox;f.y=D[1]+f.oy;return
  }
  if(q.slide){f.on=true;f.t=-1;f.x+=bound((D[0]-f.x)*.4,9*k)+p.vx*.7;f.y=p.y;return}
  if(f.t>=0)return advance(f,p,q,D,alone||o.t>f.t?0:k,k)
  if(!f.on){f.on=true;f.oy=0;if(p.y-f.y<3*k)f.y=p.y}
  f.y+=(p.y-f.y)*.6
  const e=abs(f.x-D[0]),tol=(q.tol||(q.exact?8:7))*k
  if(cos(r.turn*PI/180)<.6||r.wait||alone||q.before>0&&(q.kick===8+i*2||q.kick===7&&!i)||e<tol||o.t>=0&&e<tol*2.2)return
  Object.assign(f,{t:0,on:false,sx:f.x,sy:f.y,n:q.exact&&q.before>0?max(3,min(7,q.before)):max(4,Math.round(8-abs(p.vx)*.6))})
 }
 // One step: the foot leaves, passes and is put down a little ahead of a moving body.
 function advance(f,p,q,D,up,k){
  f.t+=1/f.n;const u=min(1,f.t),to=D[0]+bound(p.vx*2.4,14*k)
  f.x=f.sx+(to-f.sx)*ease(u);f.y=p.y-min(9*up,4*up+abs(to-f.sx)*.12)*sin(PI*u)
  if(u===1){f.on=true;f.t=-1;f.y=p.y}
 }
 function plant(r,p,q,pts,hold){
  const k=r.k,l=18*r.st.body[0]*k,hip=pts[2]
  r.free=!!(p.ground<0||q.free||abs(r.roll)>25||abs(r.cur[11])>30);r.wait=hold
  for(const i of [0,1])foothold(r,p,q,pts[8+i*2],i,k)
  // Legs have a length: when the feet are far apart the hips come down.
  let need=0
  if(!r.free)for(const f of r.feet)if(f.on){const dx=min(1.9*l,abs(f.x-hip[0]));need=max(need,p.y-hip[1]-sqrt((1.97*l)**2-dx*dx))}
  need=min(need,8.5*k,p.y-hip[1]-13*k);r.drop+=(max(0,need)-r.drop)*(need>r.drop?.6:.3)
  if(r.free)r.drop*=.6
  const low=r.free?0:min(r.drop+r.sink*k,max(0,p.y-hip[1]-10*k))
  if(low)for(let i=0;i<14;i++)if(i<7||i>10)pts[i][1]+=low
  for(const i of [0,1]){const f=r.feet[i];leg(r,p,pts,i,l,low);if(!hold)f.flat+=((f.on?1:0)-f.flat)*.45}
  if(p.ground>=0)for(let i=0;i<14;i++)pts[i][1]=min(pts[i][1],p.y-(i===8||i===10?0:i?2:7)*k)
  if(q.key==='roll'&&r.low)ball(p,pts,k)
 }
 // A rolling body touches the floor with whatever is lowest: never through it, never above it.
 function ball(p,pts,k){
  const d=p.y-max(...pts.map((a,i)=>a[1]+(i?3:15)*k));for(const a of pts)a[1]+=d
 }
 // Two bones between the hip and the foot. The knee bends the way the body looks.
 function leg(r,p,pts,i,l,low){
  const f=r.feet[i],K=7+i*2,F=8+i*2,h=pts[2]
  if(!f.on&&f.t<0){
   f.y+=low;if(p.ground>=0)f.y=min(f.y,p.y)
   if(abs(f.ox)+abs(f.oy)<1&&!low){pts[F]=[f.x,f.y];return}
  }
  let dx=f.x-h[0],dy=f.y-h[1];const d=hypot(dx,dy)||1
  // Out of reach: the foot is dragged along.
  if(f.on&&d>2.04*l){const m=sqrt(max(0,(2.04*l)**2-dy*dy));f.x=h[0]+bound(dx,m);dx=f.x-h[0]}
  const b=sqrt(max(0,l*l-d*d/4))*p.f*cos(r.turn*D)*(abs(r.roll)>90?-1:1)
  pts[F]=[f.x,f.y];pts[K]=[h[0]+dx/2+dy/d*b,h[1]+dy/2-dx/d*b]
 }
 // A back that whips: hips lead, the chest follows, swings past and settles.
 function bow(r){
  const aim=bound(-r.vel[1]*.9,15)
  r.bendV=(r.bendV+(aim-r.bend)*.24+(r.push||0)*.3)*.72;r.push=0;r.bend=bound(r.bend+r.bendV,20)
 }
 // Landing and stopping fold the whole body, not only the knees: chest over the thighs, chin up, arms fall and swing out.
 function weigh(r,p,q,pose){
  if(r.free||q.exact||p.ground<0)return
  if(r.fast&&p.run){const u=r.fast/12;pose[1]+=u*15;pose[2]-=u*8;pose[3]+=u*30;pose[5]-=u*36}
  const k=bound(r.sink,13);if(abs(k)<.4)return
  pose[1]+=k*1.7;pose[2]-=k*1.5;pose[3]-=k*1.4;pose[4]-=k*2.6;pose[5]-=k*2.2;pose[6]-=k*2.6
 }
 // One tick of a body. c: t, hold (hit stop), by (who holds them), m (the move), mood (enter, win, lose), at (its age), far, carry.
 function move(r,p,c){
  notice(r,p,c)
  if(c.carry)for(const f of r.feet){f.x+=c.carry;f.sx+=c.carry}
  const q=target(p,r,c.t,c.m,c.by,c)
  if(['run','back'].includes(r.key)&&q.key!==r.key&&p.ground>=0&&(r.feet[0].x-r.feet[1].x)*p.f<0)swapLegs(r)
  if(p.gun&&!p.act&&!p.stun&&!p.down&&p.held<0&&!c.mood)aim(q,r,p)
  pursue(r,q,c.hold);rotate(r,p,q,c.hold)
  const at=c.m&&limb[p.act?.k],far=q.exact&&at?.24*max(0,1-abs(p.act.age-c.m[0])/2.6):0,pose=[...r.cur];pose[1]+=r.lean*(q.exact?0:1)
  if(!c.hold)bow(r)
  weigh(r,p,q,pose)
  // The head turns to what matters before anything else moves.
  r.look+=((q.exact||r.free?0:c.look||0)-r.look)*.14;pose[2]-=r.look
  const pts=joints(pose,p,r.turn,r.roll,r.squash,far,at,r.st.body,curl(pose)+r.bend)
  plant(r,p,q,pts,c.hold);r.at=at;r.far=far;r.exact=!!q.exact;r.slide=!!q.slide
  return pts
 }
 function aim(q,r,p){
  const a=atan2(cos(p.aim)*p.f,sin(p.aim))/D,k=r.recoil||0;q.pose=[...q.pose]
  q.pose[3]=a-24+k*3;q.pose[4]=a+5+k*5;q.pose[5]=a-46;q.pose[6]=a+20
 }
 return {idle,target,strike,whirl,hipOf,joints,mix,limb,states,styles,styleOf,rig,move,shape,clip}
})()
if(typeof module!=='undefined')module.exports=Poses
