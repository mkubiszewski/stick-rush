// The score of the campaign. Tunes are written out as notes (ABC style: C is middle C, c an octave up, numbers are lengths);
// chords, bass figures and wooden percussion are read bar by bar. Everything is synthesised here, no files.
const SagaMusic=(()=>{
 // A part is "instrument line moods volume pan shift". Lines: plain notes, "#" a figure over the chords, "%" percussion.
 // Figures: x chord, 1-5 chord tones upward, r root, f fifth, t third, - hold. Percussion: see `kit`.
 const tunes={
  tail:{bpm:104,key:'D',beats:4,form:'ABAC',g:.272,wet:.2,parts:['pluck lead 0-0 .5 -.1','whistle lead 0-0 .13 .2','reed lead 1-2 .34 0','harm cnt 0-2 .17 -.3','zither fig 0-2 .24 .3 55','tuba bass 0-2 .5 0 36','harm lead 2-2 .15 -.2 -12','- calm 0-0 .4 .2','- work 1-2 .62 0','- hard 2-2 .4 .3'],
   all:{fig:'#1.3.2.3.',bass:'#r-..f-..',calm:'%....h.......h...|....h.......h.h.',work:'%k...h.k.k...p.t.|k...h...k.k.p...|k...h.k.k...p.t.|k...h...s...p.h.',hard:'%b.bbb.bbb.bbb.bb'},
   A:{ch:'D,A G,D D,A Bm,A G D Em,A7 D',lead:'d2 ef a2 e2|b2 ag f3 A|d2 ef a2 e2|f2 ed e4|g2 gf g2 b2|a2 af d3 d|e2 ef g2 fe|d4 z3 A',cnt:'F4 E4|G4 F4|A4 c4|d4 c4|B4 d4|A4 F4|G4 c2 A2|F6 z2'},
   B:{ch:'Bm F#m G D Em Bm G,Em A',lead:'f3 e d2 B2|c3 d c2 A2|B2 dB g3 f|f2 ed A3 A|B2 ef g2 fe|f2 fe d3 d|B2 BA G2 AB|c2 de c3 A',cnt:'D4 F4|C4 F4|D4 G4|F4 D4|E4 G4|F4 D4|G4 E4|E4 C2 E2',fig:'#1.2.3.2.'},
   C:{ch:'G,A D,Bm G,A F#m,Bm Em,A7 D,G Em,A7 D',lead:'d2 ef a2 e2|f2 ef b3 a|b2 ag a2 e2|f2 ec d3 A|g2 fe a2 ge|f2 ed B3 d|e2 ge c2 de|d4 z3 A',cnt:'B4 c4|A4 d4|G4 c4|A4 F4|B4 c4|A4 G4|G4 E4|F6 z2',bass:'#r-.rf-r.'}},
  wagons:{bpm:132,key:'G',beats:4,form:'ABAC',g:.241,wet:.14,parts:['mando lead 0-1 .46 .1','reed lead 1-2 .3 -.05','whistle lead 2-2 .1 .25 12','harm cnt 0-0 .15 -.3','reed cnt 1-2 .13 -.3','mando fig 0-2 .2 .3 57','tuba bass 0-2 .5 0 36','- calm 0-0 .36 .1','- work 1-2 .58 0','- hard 2-2 .42 .3'],
   all:{fig:'#.2.3.2.3.2.3.2.3',bass:'#r-r-f-r-',calm:'%t.ttt.ttt.ttt.tt',work:'%k.ttp.ttk.ttp.tt|k.ttp.ttk.ktp.tt|k.ttp.ttk.ttp.tt|k.ttp.ttk.ktp.pp',hard:'%d.b.b.b.d.b.b.bb'},
   A:{ch:'Em,Bm C,G Em,Bm C,D C G Am,D B7',lead:'e2 fg b2 f2|g2 ed B3 B|e2 fg b2 f2|g2 ga f3 d|e2 eg c\'2 bg|b2 ag d3 d|c2 ce a2 gf|b2 af ^d3 B',cnt:'G4 F4|E4 D4|G4 F4|E4 F4|G4 E4|G4 B4|A4 F4|F4 ^D4'},
   B:{ch:'G D7 Am Em C G Am,D B7',lead:'gdgb d\'bgb|afad\' c\'afd|eac\'a e2 ce|gbe\'b g2 fe|e2 gc\' e\'2 c\'g|d\'2 bg d2 Bd|c2 ea f2 ad\'|b2 f^d B3 B',cnt:'B,4 D4|D4 F4|E4 A4|G4 E4|G4 c4|B4 G4|A4 F4|F4 ^D4'},
   C:{ch:'Em C G D C G,B7 Am B7',lead:'b6 ag|g6 ec|d4 g2 b2|a6 z2|c\'4 g2 e2|b4 ^d4|e4 c2 e2|f4 ^d3 B',cnt:'E2 GB e2 BG|E2 Gc e2 cG|D2 GB d2 BG|D2 FA d2 AF|C2 EG c2 GE|D2 GB ^D2 FB|C2 EA c2 AE|B,2 ^DF B2 FD',bass:'#r---f---'}},
  party:{bpm:112,key:'G',beats:3,form:'ABACDB',g:.242,wet:.18,parts:['reed lead 0-2 .33 0','mando lead 1-2 .22 .3 12','harm cnt 0-2 .17 -.3','zither fig 0-0 .3 .2 55','reed fig 1-2 .11 .25 55','tuba bass 0-2 .56 0 36','harm lead 2-2 .14 -.2 -12','- calm 0-0 .36 .1','- work 1-2 .62 0','- hard 2-2 .42 .3'],
   all:{fig:'#.xx',bass:'#r-.|f-.',calm:'%..t.t.',work:'%k.p.p.|k.p.p.|k.p.p.|k.p.pp',hard:'%d.btbt|d.btbb'},
   A:{ch:'G D Em D C G Am D7',lead:'G2 A2 B2|d4 A2|B4 GB|A4 D2|e4 dc|d4 cB|c2 BA E2|F2 A2 D2',cnt:'D4 G2|F4 D2|G4 E2|F4 A2|G4 E2|G4 D2|E4 A2|F4 C2'},
   B:{ch:'G C G D7 G C D7 G',lead:'b2 ab g2|e2 g2 c\'2|b2 ag d2|a4 f2|b2 ab g2|c\'2 ba g2|f2 ga f2|g4 D2',cnt:'d4 B2|c4 e2|d4 B2|c4 A2|d4 B2|e4 c2|c4 A2|B6'},
   C:{ch:'Em Bm C G Am Em A7 D7',lead:'e4 fg|f4 d2|e4 dc|d4 B2|c2 e2 c2|B2 g4|e2 ^c2 e2|d4 D2',cnt:'G4 B2|F4 B2|G4 E2|G4 D2|E4 A2|G4 E2|G4 E2|F4 C2'},
   D:{ch:'G D Em D C G D7 G',lead:'GBAcBd|dfed A2|Begfe B|Adfa f2|gecegc\'|bgdgbd\'|c\'afdcA|G4 D2',cnt:'D4 G2|F4 A2|G4 B2|F4 d2|E4 G2|D4 G2|F4 C2|B,6'}},
  under:{bpm:100,key:'F',beats:4,form:'ABAC',g:.404,wet:.24,parts:['pizz lead 0-2 .62 0','wood lead 1-2 .14 .25 12','whistle cnt 0-2 .085 .3','harm cnt 1-2 .13 -.3 -12','pizz fig 1-2 .24 -.3 50','tuba bass 0-2 .42 0 33','- calm 0-0 .4 .2','- work 1-2 .55 0','- hard 2-2 .42 .3'],
   all:{fig:'#..x...x.',bass:'#r...f...',calm:'%......n.......t.|......n...t.....',work:'%k..t..n.k..t..n.|k..t..n.k.t.n.tt',hard:'%d..bb.bbd..bb.bb'},
   A:{ch:'Dm,A7 Dm Gm A7 Dm Bb Gm,A7 Dm',lead:'D2 EF A2 E2|z2 F^G A2 z2|G2 AB d2 B2|^c2 BA G2 E2|D2 EF A2 d2|F2 ED B,2 D2|G2 B2 A2 ^C2|D2 z2 z3 A,',cnt:'z8|z4 a2 f2|z8|z4 g2 e2|z8|z4 f2 d2|b4 a2 g2|f4 z4'},
   B:{ch:'Gm Dm C7 F Bb Dm E7 A7',lead:'d2 zB G2 z2|A2 zF D2 z2|G2 zE C2 EG|A2 zc f2 z2|d2 zB F2 z2|A2 FA d2 z2|=B2 ^GB d2 z2|^c2 zA G2 EA,',cnt:'g8|f8|e4 b4|a8|f8|f4 a4|^g8|g4 e4'},
   C:{ch:'Dm Dm Gm Gm Bb A7 Dm A7',lead:'D2 z2 F2 z2|A2 ^GA F2 z2|B2 z2 G2 z2|d2 ^cd B2 z2|f2 z2 d2 z2|e2 ^ce A2 z2|F2 z2 D2 ^CD|E2 z2 ^C2 zA,',cnt:'a8|f8|g8|b8|b4 f4|g8|f4 a4|g4 e4',bass:'#r.....r.'}},
  lean:{bpm:120,key:'C',beats:3.5,form:'ABAC',g:.24,wet:.18,parts:['pluck lead 0-1 .5 .1','reed lead 1-2 .3 -.05','box lead 0-0 .1 .3 12','harm cnt 0-2 .17 -.3','zither fig 0-2 .22 .3 55','tuba bass 0-2 .5 0 36','harm lead 2-2 .15 -.2 -12','- calm 0-0 .42 .1','- work 1-2 .6 0','- hard 2-2 .42 .3'],
   all:{fig:'#..2.3.1',bass:'#r-f-r--',calm:'%n...t..|n...t.t',work:'%k.p.k.p|k.p.k.p|k.p.k.p|k.p.kpp',hard:'%dbbbdbb'},
   A:{ch:'C Bb C G Am F Dm G7',lead:'c2 de g2 d|f2 d2 _B2 d|c2 de g2 d|B2 d2 g2 g|a2 ge c2 e|f2 ec A2 c|d2 fa f2 e|d2 BG B2 G',cnt:'E4 G3|D4 F3|E4 G3|D4 G3|E4 A3|F4 A3|F4 A3|D4 F3'},
   B:{ch:'Am E F C Dm Am Bb G',lead:'a2 e2 c2 e|^g2 e2 B2 e|a2 f2 c2 f|g2 e2 c2 e|f2 d2 A2 d|e2 cA e2 a|f2 d2 _b2 f|g2 d2 B2 G',cnt:'E4 A3|E4 ^G3|F4 A3|E4 G3|F4 A3|E4 C3|D4 F3|D4 B,3'},
   C:{ch:'F C G Am F C D G7',lead:'A2 cf a2 f|g2 ec g2 e|d2 Bd g2 d|c2 BA e3|f2 ga c\'2 a|g2 e2 c2 G|^f2 a2 d2 f|g2 fd B2 G',cnt:'F4 A3|E4 G3|D4 G3|E4 C3|F4 A3|G4 E3|^F4 D3|D4 F3',bass:'#r-..f--'}},
  gale:{bpm:126,key:'F',beats:4,form:'ABAC',g:.204,wet:.24,sea:.5,parts:['reed lead 0-2 .33 0','harm lead 1-2 .2 -.2 -12','harm cnt 0-2 .22 .3','zither fig 1-2 .2 .3 50','tuba bass 0-2 .5 0 33','- calm 0-0 .6 0','- work 1-2 .75 0','- hard 2-2 .5 .2'],
   all:{fig:'#1.3.1.3.2.3.2.3.',bass:'#r---r-f-',calm:'%d.....d.........|d.....d.....d...',work:'%d..dk.d.d..dp.d.|d..dk.d.d.d.p.dd',hard:'%k.bbp.bbk.bbp.bb'},
   A:{ch:'Dm C,Bb F A Bb C Gm A',lead:'A4 d4|e4 f4|a8|e6 z2|f4 d4|g4 e4|b4 a2 g2|a6 z2',cnt:'F8|G4 F4|c8|^c8|d4 B4|e4 c4|d8|^c8'},
   B:{ch:'Dm Dm Bb Bb Gm Gm A A',lead:'d8|f6 ed|f8|d4 f4|g8|b4 g4|a8|a4 ^c\'4',cnt:'A8|A8|B8|B4 d4|B8|d8|^c8|e8',bass:'#r-r-r-r-'},
   C:{ch:'Dm Am Bb F Gm Dm E7 A',lead:'f6 ed|e6 dc|d6 cB|c4 A4|B4 d4|d4 f4|e4 ^g4|a4 e4',cnt:'A8|A8|F8|F8|G8|A8|=B8|^c8'}},
  front:{bpm:112,key:'Bb',beats:4,form:'ABAC',g:.247,wet:.2,dead:1,parts:['reed lead 0-2 .34 0','whistle lead 1-2 .1 .3 12','harm cnt 0-2 .19 -.3','harm fig 0-2 .11 .25 55','tuba bass 0-2 .58 0 34','harm lead 2-2 .16 -.2 -12','- calm 0-0 .4 0','- work 1-2 .6 0','- hard 2-2 .42 .25'],
   all:{fig:'#..x...x.',bass:'#r-..f-..',calm:'%k...r...k...r.rr',work:'%d...r.rrd...r.rr|d...r.rrd.d.r.rr|d...r.rrd...r.rr|d...r.rrd.r.rrrr',hard:'%b.b.p.b.b.b.p.bb'},
   A:{ch:'Bb F Gm Eb,F Bb Eb F7 Bb',lead:'B3 c d2 f2|c4 z2 cd|d3 e d2 B2|G2 B2 A2 cF|B3 c d2 f2|g4 z2 ge|f3 e c2 A2|B2 BB B2 zF',cnt:'D4 F4|F4 A4|G4 B4|G4 F4|F4 B4|G4 B4|A4 F4|D6 z2'},
   B:{ch:'Eb Bb Eb Bb Cm Gm C7 F',lead:'g4 e2 g2|f4 d2 B2|e3 f g2 b2|f6 z2|g4 e2 c2|d4 B2 d2|=e3 d c2 e2|f4 z3 F',cnt:'B4 G4|B4 F4|G4 B4|d4 B4|G4 c4|G4 B4|G4 B4|A4 F4'},
   C:{ch:'Bb Bb Eb F Gm Eb F7 F7',lead:'f2 ff b2 f2|d2 dd f2 d2|g2 gg b2 g2|a2 aa c\'2 a2|b4 g2 d2|e3 g b2 g2|f2 a2 c\'2 a2|f4 z3 F',cnt:'d4 B4|B4 F4|B4 e4|c4 A4|B4 d4|G4 B4|A4 e4|c4 A4',bass:'#r-r-f-r-'}},
  pier:{bpm:60,key:'D',beats:4,form:'ABC',g:.411,wet:.42,sea:.8,parts:['zither lead 0-2 .5 -.1','box lead 0-2 .16 .15','harm cnt 1-2 .13 -.2','tuba bass 2-2 .16 0 36'],
   all:{bass:'#r---....'},
   A:{ch:'D D A A G D Bm A',lead:'f2 z6|z8|a2 z2 e2 z2|z8|b2 z6|a2 z6|f2 z6|z8',cnt:'D8|z8|E8|z8|D8|z8|D8|C8'},
   B:{ch:'D D A D G A Bm A',lead:'z6 A2|d4 e2 f2|a4 e4|d8|z8|z6 A2|d4 e2 f2|a4 e4',cnt:'z8|F8|E8|F8|G8|E8|F8|E8'},
   C:{ch:'D D G A D A D D',lead:'d4 z4|z8|B2 z2 G2 z2|A4 z4|z4 f2 z2|e4 z4|d2 z6|z8',cnt:'F8|z8|G8|E8|F8|E8|F8|z8'}},
  rescue:{bpm:138,key:'F',beats:4,form:'ABAC',g:.305,wet:.12,parts:['wood lead 0-2 .42 .1','tuba solo 0-2 .5 0 -24','pizz lead 0-1 .3 -.2 -12','reed lead 1-2 .16 -.1','reed cnt 0-2 .13 -.3','slide trip 0-2 .12 .2','pizz fig 1-2 .24 .3 55','tuba bass 0-2 .46 0 36','- calm 0-0 .42 .1','- work 1-2 .58 0','- hard 2-2 .42 .3'],
   all:{fig:'#..x...x.',bass:'#r.f.r.f.',calm:'%n...t...n...t.t.',work:'%k.t.p.t.k.t.p.t.|k.t.p.t.k.t.p.pp|k.t.p.t.k.t.p.t.|k.t.p.t.k...h.hh',hard:'%b.bbb.bbb.bbb.bb',trip:'z8'},
   A:{ch:'F,C Bb,F F,C Dm,C Bb F Gm,C7 F',lead:'fzga c\'zgz|d\'z c\'b a2 zc|fzga c\'zgz|azgf g2 z2|bzba bzd\'z|c\'zc\'a f2 zf|gzga bzag|f2 z2 z3 c',cnt:'z2 A2 z2 G2|z2 B2 z2 A2|z2 A2 z2 G2|z2 F2 z2 E2|z2 d2 z2 B2|z2 A2 z2 c2|z2 B2 z2 B2|A2 z6',trip:'z8|z8|z8|z8|z8|z8|z8|z4 F3 z'},
   B:{ch:'Dm Am Bb F Gm Dm Bb,Gm C',lead:'z6 af|z6 ec|z6 fd|z6 ca|z6 bg|z6 fa|z6 gd|z6 ge',solo:'a3 g f2 d2|e3 f e2 c2|d2 fd b3 a|a2 gf c3 c|d2 ga b2 ag|a2 ag f3 f|d2 dc B2 cd|e2 fg e3 c',bass:'#........',cnt:'z2 A2 z2 A2|z2 A2 z2 A2|z2 B2 z2 B2|z2 A2 z2 A2|z2 B2 z2 G2|z2 A2 z2 A2|z2 B2 z2 G2|z2 G2 z2 E2'},
   C:{ch:'F F7 Bb Bdim F D7 G7 C7',lead:'c\'2 af c\'2 af|c\'2 a_e c\'2 ae|d\'2 bf d\'2 bf|d\'2 =bf d\'2 _af|c\'2 af a2 c\'2|a2 ^fa c\'2 fa|=b2 gf d2 f2|e2 gb c\'3 c',cnt:'z2 A2 z2 c2|z2 A2 z2 _e2|z2 B2 z2 d2|z2 =B2 z2 d2|z2 c2 z2 A2|z2 ^F2 z2 c2|z2 =B2 z2 F2|z2 E2 z2 B2',bass:'#r-.rf-r.'}},
  spur:{bpm:108,key:'D',beats:4,form:'ABCD',g:.246,wet:.24,sea:.25,parts:['reed lead 0-2 .33 0','pluck lead 0-0 .3 .15','whistle lead 1-2 .09 .3 12','pizz cnt 0-0 .4 -.3','reed cnt 1-2 .13 -.3','zither fig 0-2 .22 .3 57','tuba bass 0-2 .52 0 36','harm lead 2-2 .16 -.2 -12','- calm 0-0 .42 .1','- work 1-2 .62 0','- hard 2-2 .42 .3'],
   all:{fig:'#1.3.2.3.',bass:'#r-..f-..',calm:'%k.......h.......|k.......h...h...',work:'%d...h.k.d...p.rr|d...h.k.d.d.p.rr',hard:'%b.bbb.bbb.bbb.bb'},
   A:{ch:'D,A G,D D,A Bm,A G D Em,A7 D',lead:'d2 ef a2 e2|b2 ag f3 A|d2 ef a2 e2|f2 ed e4|g2 gf g2 b2|a2 af d3 d|e2 ef g2 fe|d4 z4',cnt:'F2 FF E2 E2|G2 GG A2 F2|F2 FF E2 E2|F2 FF E2 C2|G2 GG B2 d2|A2 AA F2 A2|G2 GB c2 A2|A4 F4'},
   B:{ch:'G D Em A G D Em A',lead:'b6 ag|a6 gf|g4 f2 e2|c2 e2 A4|b2 ab g2 d2|a2 ga f2 d2|g2 fg e2 B2|c2 de c4',cnt:'G2 B2 d2 B2|F2 A2 d2 A2|E2 G2 B2 G2|E2 A2 c2 A2|D2 G2 B2 G2|D2 F2 A2 F2|E2 G2 B2 G2|E2 A2 C2 E2'},
   C:{ch:'D A,D D A G D Em A7',lead:'A4 d4|e4 f4|a8|e6 z2|b4 g4|a4 f4|g4 f2 e2|c4 e2 A2',cnt:'D2 FA d2 AF|C2 EA D2 FA|d2 AF D2 FA|c2 AE C2 EA|B2 dB G2 B2|A2 dA F2 A2|G2 BG E2 G2|E2 AE C2 E2',bass:'#r---f---'},
   D:{ch:'D,A D Bm,A G G D Em,A7 D',lead:'d2 ef a2 e2|d6 zA|d2 ef a2 e2|d4 B4|b4 a2 g2|f4 a4|g2 fe a2 e2|d6 zA',cnt:'F4 E4|F2 A2 d2 A2|d4 c4|B4 G4|d4 B4|A4 d4|B4 c4|F8'}},
  lamp:{bpm:52,key:'D',beats:4,form:'AB',g:.359,wet:.5,parts:['box lead 0-2 .4 -.12','box far 1-2 .1 .5','harm pad 2-2 .1 0'],
   all:{},
   A:{ch:'D D A D D D D D',lead:'z6 A2|d4 e2 f2|a4 e4|d8|z8|z8|z8|z8',far:'z8|z8|z8|z8|z6 a2|d\'4 e\'2 f\'2|a\'4 e\'4|d\'8',pad:'z8|F8|E8|F8|z8|z8|z8|z8'},
   B:{ch:'D Bm A D D D D D',lead:'z6 A2|d4 e2 f2|a4 e4|z8|d8|z8|z8|z8',far:'z8|z8|z8|z8|z8|z6 a2|d\'8|z8',pad:'z8|D8|E8|z8|F8|z8|z8|z8'}},
  inn:{bpm:144,key:'G',beats:4,form:'ABAC',g:.275,wet:.12,parts:['reed lead 0-2 .33 0','mando lead 1-2 .22 .3','harm cnt 0-2 .17 -.3','reed fig 0-2 .1 .25 55','tuba bass 0-2 .56 0 36','whistle lead 2-2 .09 .3 12','- calm 0-0 .46 0','- work 1-2 .64 0','- hard 2-2 .42 .3'],
   all:{fig:'#.x.x.x.x',bass:'#r.f.r.f.',calm:'%k...n...k...n.t.',work:'%k.t.p.t.k.t.p.t.|k.t.p.t.k.k.p.pp',hard:'%d.bbb.bbd.bbb.bb'},
   A:{ch:'G,D C,G G,D A7,D C G Am,D7 G',lead:'G2 AB d2 A2|e2 dc B2 zD|G2 AB d2 A2|^c2 ee d2 z2|e2 ee e2 dc|d2 dd d2 cB|c2 BA F2 AF|G2 GG G2 zD',cnt:'D4 F4|G4 D4|D4 F4|G4 F4|G4 E4|G4 D4|E4 C4|B,4 D4'},
   B:{ch:'C G D7 G C G A7 D',lead:'e2 g2 e2 c2|d2 g2 d2 B2|c2 a2 f2 d2|g2 dB G2 z2|egeg c\'2 g2|dgdg b2 g2|ae^ce a2 g2|f2 a2 d2 zD',cnt:'G4 E4|G4 D4|F4 A4|G4 D4|G4 e4|G4 d4|G4 ^c4|A4 F4'},
   C:{ch:'Em Bm C G Em Bm A7 D',lead:'e2 ef g2 e2|f2 fg f2 d2|e2 ed c2 e2|d2 dc B2 D2|e2 ef g2 b2|b2 af d2 f2|a2 ge ^c2 e2|d4 z3 D',cnt:'G4 B4|F4 B4|G4 E4|G4 D4|G4 B4|F4 B4|G4 E4|F4 D4',bass:'#r...f...'}},
  goose:{bpm:76,key:'Bb',beats:4,form:'ABAC',g:.193,wet:.36,parts:['reed lead 0-2 .33 0','harm cnt 0-2 .22 -.3','pizz fig 0-2 .3 .3 55','tuba bass 0-2 .56 0 31','harm lead 1-2 .15 .2 -12','- calm 0-0 .55 0','- work 1-2 .7 0','- hard 2-2 .5 .2'],
   all:{fig:'#..x...x.',bass:'#r---f---',calm:'%d...........d.d.',work:'%d.....d.d...d.dd|d.....d.d..rr.rr',hard:'%k.b.b.b.k.b.b.bb'},
   A:{ch:'Gm,D Gm Cm D Gm Eb Cm,D7 Gm',lead:'G2 AB d2 A2|B3 A G4|c3 d e2 c2|d3 c A2 ^F2|G2 AB d2 g2|g3 f e2 B2|c2 ec A2 ^F2|G6 zD',cnt:'D4 ^F4|G4 D4|E4 G4|^F4 D4|B,4 D4|B4 G4|G4 C4|B,8'},
   B:{ch:'Eb Bb Cm Gm Ab Eb A7 D',lead:'g4 b3 g|f4 d4|e4 g3 e|d4 B4|c4 _a3 c|B4 g4|=e4 ^c4|d6 zD',cnt:'B4 G4|B4 F4|G4 c4|B4 G4|_A4 E4|G4 B4|G4 =E4|^F8'},
   C:{ch:'Gm Cm F Bb Eb Cm D D7',lead:'b4 a2 g2|e4 g4|a4 f4|f4 d4|g4 f2 e2|c4 e4|d4 ^f4|a4 d3 D',cnt:'d8|c4 G4|c4 A4|B4 F4|B4 G4|G4 c4|A4 d4|c4 A4'}},
  menu:{bpm:80,key:'D',beats:4,form:'ABAC',g:.346,wet:.34,sea:.45,parts:['pluck lead 0-2 .5 0','whistle lead 0-2 .07 .2','harm cnt 0-2 .17 -.3','zither fig 0-2 .24 .3 55','tuba bass 0-2 .4 0 36','- calm 0-2 .26 .2'],
   all:{fig:'#1.2.3.2.',bass:'#r---....',calm:'%........n.......|........n...t...'},
   A:{ch:'D,A G D,A Em G D Em A',lead:'d2 ef a2 e2|g4 d3 A|d2 ef a2 e2|g4 e4|b4 a2 g2|f4 d4|e4 g2 e2|c6 zA',cnt:'F4 E4|G4 B4|A4 c4|G4 B4|d8|A8|G4 B4|A4 E4'},
   B:{ch:'Bm F#m G D Em Bm G A',lead:'f4 d4|c4 A4|B4 d2 g2|f6 z2|e4 g4|f4 d4|B4 d4|c4 z3 A',cnt:'D8|C8|D8|F8|G8|F8|G8|E8'},
   C:{ch:'G A F#m Bm G D Em A',lead:'d4 g4|e4 a4|a4 f2 c2|d6 z2|g4 b4|a4 f4|g4 e4|c4 z3 A',cnt:'B8|c8|A8|F8|B8|A8|G8|E8'}},
  menu2:{bpm:76,key:'D',beats:4,form:'ABAC',g:.344,wet:.4,sea:.4,parts:['box lead 0-2 .22 .1','pluck lead 0-2 .42 -.1','reed cnt 0-2 .13 -.3','box far 0-2 .06 .5','zither fig 0-2 .24 .3 55','tuba bass 0-2 .4 0 36'],
   all:{fig:'#1.2.3.2.',bass:'#r---....',far:'z8'},
   A:{ch:'D,A D Bm,A G G D Em,A D',lead:'d2 ef a2 e2|d6 zA|d2 ef a2 e2|d4 z4|b4 a2 g2|f4 d4|g4 e4|d6 zA',cnt:'F4 E4|F8|d4 c4|B8|d8|A8|B4 c4|F8',far:'z8|z4 a2 f2|z8|z4 d\'2 b2|z8|z8|z8|z4 a2 z2'},
   B:{ch:'Bm F#m G D Em Bm G A',lead:'f4 d4|c4 A4|B4 d2 g2|f6 z2|e4 g4|f4 d4|B4 d4|c4 z3 A',cnt:'D8|C8|D8|F8|G8|F8|G8|E8'},
   C:{ch:'G A F#m Bm G D Em A',lead:'d4 g4|e4 a4|a4 f2 c2|d6 z2|g4 b4|a4 f4|g4 e4|c4 z3 A',cnt:'B8|c8|A8|F8|B8|A8|G8|E8'}}
 }
 // ---- Reading the score
 const steps={C:0,D:2,E:4,F:5,G:7,A:9,B:11},keys={C:{},G:{F:1},D:{F:1,C:1},F:{B:-1},Bb:{B:-1,E:-1}}
 const chords={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],dim:[0,3,6]},near=(n,lo)=>lo+((n-lo)%12+12)%12
 function chord(name){const m=/^([A-G])([#b]?)(.*)$/.exec(name),r=(steps[m[1]]+(m[2]==='#'?1:m[2]?-1:0)+12)%12;return{r,t:chords[m[3]].map(n=>(r+n)%12)}}
 // One bar of written notes. An accidental lasts to the end of the bar.
 function notes(text,key){
  const list=[],held={};let at=0
  for(const m of text.matchAll(/([_^=]?)([A-Ga-gz])([,']*)(\d*)/g)){
   const len=(+m[4]||1)/2
   if(m[2]!=='z'){
    const up=m[2].toUpperCase(),name=m[2]+m[3];if(m[1])held[name]={_:-1,'^':1,'=':0}[m[1]]
    const o=(m[2]===up?60:72)+[...m[3]].reduce((n,c)=>n+(c===','?-12:12),0)
    list.push({b:at,d:len,n:o+steps[up]+(held[name]??keys[key][up]??0)})
   }
   at+=len
  }
  return list
 }
 // The closest inversion to the previous one, so that the chords move by small steps.
 let hand=[]
 function voicing(c,lo){
  const base=c.t.length>3?[c.t[0],c.t[1],c.t[3]]:c.t,all=base.map((_,i)=>{let n=lo-1;return base.map((_,j)=>n=near(base[(i+j)%3],n+1))})
  const far=v=>hand.length?v.reduce((a,n,i)=>a+Math.abs(n-hand[i]),0):v[0]
  return hand=all.reduce((a,v)=>far(v)<far(a)?v:a)
 }
 function figure(text,names,beats,lo){
  const list=[],cell=beats/text.length;let was,v
  for(let i=0;i<text.length;i++){
   const k=text[i],name=names[Math.floor(i*names.length/text.length)],c=chord(name)
   if(name!==was){was=name;if(/[x1-5]/.test(text))v=voicing(c,lo)}
   if(k==='.'||k==='-')continue
   let len=1;while(text[i+len]==='-')len++
   const root=near(c.r,lo),low={r:root,t:near(c.t[1],lo),f:near(c.t[2],lo)}[k],row=k==='x'?v:[low??(v[(k-1)%3]+(k>3?12:0))]
   row.forEach((n,j)=>list.push({b:i*cell,d:cell*len,n,j}))
  }
  return list
 }
 const hits=(text,beats)=>[...text].flatMap((n,i)=>n==='.'?[]:[{b:i*beats/text.length,d:.5,n}])
 function part(text){const [inst,line,mood,v,pan,shift]=text.split(' ');return{inst,line,lo:+mood[0],hi:+mood[2],v:+v,pan:+pan,shift:+(shift||0)}}
 function bar(t,sec,i,p){
  const text=sec[p.line]??t.all[p.line];if(!text)return[]
  const kind=text[0],rows=(kind==='#'||kind==='%'?text.slice(1):text).split('|'),row=rows[i%rows.length]
  if(kind==='%')return hits(row,t.beats)
  if(kind==='#')return figure(row,sec.ch.split(' ')[i].split(','),t.beats,p.shift)
  return notes(row,t.key).map(o=>({...o,n:o.n+p.shift}))
 }
 const read={}
 // The whole tune as bars of events, in the order they sound.
 function score(id){
  if(read[id])return read[id]
  const t=tunes[id],parts=t.parts.map(part),bars=[...t.form].flatMap(k=>t[k].ch.split(' ').map((_,i)=>({sec:t[k],i,list:[]})))
  for(const p of parts){hand=[];for(const b of bars)for(const o of bar(t,b.sec,b.i,p))b.list.push({...o,p})}
  for(const b of bars)b.list.sort((a,c)=>a.b-c.b)
  return read[id]=bars.map(b=>b.list)
 }
 // ---- Instruments. Strings, tines and wood are computed once per few semitones and then replayed.
 let ctx,master,bus,send,room,sides,waves,seaway,seed=7,live=[],baked={}
 const hz=n=>440*2**((n-69)/12),rnd=()=>(seed=(seed*16807)%2147483647)/1073741823.5-1
 function bake(name,secs,fill){
  if(baked[name])return baked[name]
  const b=ctx.createBuffer(1,Math.ceil(secs*ctx.sampleRate),ctx.sampleRate),d=b.getChannelData(0);fill(d,ctx.sampleRate)
  let top=0;for(const x of d)top=Math.max(top,Math.abs(x))
  const tail=Math.min(d.length,ctx.sampleRate*.02|0);for(let i=0;i<d.length;i++)d[i]*=.9/(top||1)*Math.min(1,(d.length-1-i)/tail)
  return baked[name]=b
 }
 // A plucked string: a burst of noise running round a loop, a little duller on each lap. Returns the exact pitch through `rate`.
 const lap=(f,sr)=>Math.round(sr/f-.5)
 function string(d,sr,f,{ring,soft,pair}){
  for(let k=0;k<(pair?2:1);k++){
   const n=lap(f*(k?1.0035:1),sr),line=new Float32Array(n+1),keep=10**(-3/(f*ring));let x=0
   for(let i=0;i<=n;i++){x+=(rnd()-x)*soft;line[i]=x}
   const mean=line.reduce((a,v)=>a+v,0)/(n+1),pick=Math.max(1,n*.18|0),raw=line.map((v,i)=>v-mean-(line[(i+n+1-pick)%(n+1)]-mean)*.7)
   for(let i=0,a=0;i<d.length;i++){const b=(a+1)%(n+1),y=raw[a];raw[a]=keep*(y+raw[b])/2;a=b;d[i]+=y*(k?.7:1)*Math.min(1,i/70)}
  }
 }
 function modes(d,sr,list,bite=0){
  for(const [f,a,r] of list){const w=6.2832*f/sr,k=Math.exp(-6.9/r/sr),c=2*k*Math.cos(w),kk=k*k;let x=0,y=-a*Math.sin(w)/k;for(let i=0;i<d.length;i++){d[i]+=x;const z=c*x-kk*y;y=x;x=z}}
  const soft=.0006*sr;for(let i=0;i<soft*12&&i<d.length;i++)d[i]=(d[i]+rnd()*bite*Math.exp(-i/soft*.7))*Math.min(1,i/soft)
 }
 const strings={pluck:{ring:1.7,soft:.3},zither:{ring:2.6,soft:.36},mando:{ring:1.1,soft:.48,pair:1},pizz:{ring:.42,soft:.2}}
 const tines={box:f=>[2.6,[[f,1,2.4],[f*2.003,.16,1.1],[f*3.01,.1,.5],[f*6.27,.09,.16]],.02],wood:f=>[.5,[[f,1,.42],[f*3.01,.3,.12],[f*6.1,.12,.04]],.1]}
 function sample(kind,n){
  const base=Math.round(n/3)*3,f=hz(base),sr=ctx.sampleRate,q=strings[kind],b=q?bake(kind+base,Math.min(2,q.ring+.1),(d,sr)=>string(d,sr,f,q)):bake(kind+base,tines[kind](f)[0],(d,sr)=>modes(d,sr,...tines[kind](f).slice(1)))
  return{b,rate:hz(n)/(q?sr/(lap(f,sr)+.5):f)}
 }
 // Filtered noise for the kit: `lo` and `hi` are the edges of the band, `fall` the time it takes to die.
 function rasp(d,sr,lo,hi,fall,v,teeth=0){let a=0,b=0,env=1;const die=Math.exp(-6.9/fall/sr),h=1-Math.exp(-6.2832*hi/sr),l=1-Math.exp(-6.2832*lo/sr);for(let i=0;i<d.length;i++){const t=i/sr;a+=(rnd()-a)*h;b+=(a-b)*l;env*=die;d[i]+=(a-b)*v*Math.min(1,t*(teeth?25:1500))*env*(teeth?.35+.65*Math.abs(Math.sin(3.1416*teeth*t)):1)}}
 function thump(d,sr,from,to,drop,ring,v){let p=0,bend=1,env=v;const a=Math.exp(-1/drop/sr),b=Math.exp(-6.9/ring/sr);for(let i=0;i<d.length;i++){bend*=a;env*=b;p+=6.2832*(to+(from-to)*bend)/sr;d[i]+=env*Math.sin(p)*Math.min(1,i/60)}}
 const kit={
  k:[.95,.5,(d,sr)=>{thump(d,sr,150,62,.02,.36,1);rasp(d,sr,200,1400,.06,.8)}],
  d:[1,1.1,(d,sr)=>{thump(d,sr,120,52,.05,.95,1);rasp(d,sr,80,600,.14,.8)}],
  h:[.42,.3,(d,sr)=>{modes(d,sr,[[1240,.5,.14],[2890,.4,.1],[4710,.2,.05],[430,.8,.09]],.7)}],
  p:[.6,.3,(d,sr)=>{modes(d,sr,[[270,1,.12],[610,.6,.08],[1130,.3,.05]],.5);rasp(d,sr,500,3500,.1,1.2)}],
  n:[.5,.25,(d,sr)=>modes(d,sr,[[520,1,.12],[1330,.4,.06],[2150,.2,.03]],.2)],
  t:[.3,.14,(d,sr)=>modes(d,sr,[[1050,1,.07],[2640,.4,.03]],.25)],
  b:[.2,.12,(d,sr)=>rasp(d,sr,3500,9000,.09,1)],
  r:[.34,.22,(d,sr)=>{modes(d,sr,[[210,.35,.07],[340,.2,.05]],0);rasp(d,sr,1100,6500,.17,1.3)}],
  s:[.3,.42,(d,sr)=>rasp(d,sr,900,4200,.7,1,31)]
 }
 // What a tune will need is prepared a piece at a time, one piece per frame.
 let shelf=[],wet=false
 const drum=n=>bake('kit'+n,kit[n][1],kit[n][2])
 function stock(id){
  const seen={};shelf=[]
  if(tunes[id].sea&&!wet){wet=true;shelf.push(sea)}
  for(const b of score(id))for(const {p,n} of b){const k=p.inst==='-'?'kit'+n:p.inst+Math.round(n/3)*3;if(baked[k]||seen[k]||p.inst!=='-'&&!ring[p.inst])continue;seen[k]=1;shelf.push(()=>p.inst==='-'?drum(n):sample(p.inst,n))}
 }
 // ---- Voices
 const free=t=>{live=live.filter(e=>e>t);return live.length}
 function plug(node,t,e,pan){
  node.start(t);node.stop(e);live.push(e)
  return sides[pan<-.15?0:pan>.4?3:pan>.15?2:1]
 }
 function play(buffer,rate,t,d,v,pan){
  const n=ctx.createBufferSource(),e=ctx.createGain(),end=Math.min(t+buffer.duration/rate,t+d)
  n.buffer=buffer;n.playbackRate.value=rate;e.gain.setValueAtTime(v,t);e.gain.setValueAtTime(v,Math.max(t,end-.12));e.gain.linearRampToValueAtTime(0,end)
  n.connect(e).connect(plug(n,t,end+.01,pan))
 }
 // Free reeds: two that never quite agree, pressed by a bellows that swells and tires.
 function reed(n,t,d,v,p,dark){
  const pan=p.pan
  const e=ctx.createGain(),q=ctx.createBiquadFilter(),rise=dark?.07:.028,end=t+Math.max(rise+.05,d*.94),mid=t+Math.max(rise+.01,(end-t)*.45)
  q.type='lowpass';q.frequency.value=dark?1500:3100;q.Q.value=.4
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*.86,t+rise);e.gain.linearRampToValueAtTime(v,mid);e.gain.linearRampToValueAtTime(v*.8,end);e.gain.linearRampToValueAtTime(0,end+.07)
  let to
  for(const c of dark||p.v<.15?[3]:[-5,6]){const o=ctx.createOscillator();o.setPeriodicWave(waves.reed);o.frequency.value=hz(n);o.detune.value=c;to=plug(o,t,end+.08,pan);o.connect(q)}
  q.connect(e).connect(to)
 }
 function tuba(n,t,d,v,pan){
  const o=ctx.createOscillator(),q=ctx.createBiquadFilter(),e=ctx.createGain(),end=t+Math.max(.12,d*.8)
  o.setPeriodicWave(waves.tuba);o.frequency.setValueAtTime(hz(n)*.985,t);o.frequency.linearRampToValueAtTime(hz(n),t+.04)
  q.type='lowpass';q.frequency.setValueAtTime(260,t);q.frequency.linearRampToValueAtTime(900,t+.05);q.frequency.linearRampToValueAtTime(420,end)
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.025);e.gain.linearRampToValueAtTime(v*.6,end);e.gain.linearRampToValueAtTime(0,end+.08)
  o.connect(q).connect(e).connect(plug(o,t,end+.09,pan))
 }
 function whistle(n,t,d,v,pan,slide){
  const o=ctx.createOscillator(),e=ctx.createGain(),f=hz(n),end=t+Math.max(.1,d*.92)
  o.setPeriodicWave(waves.air)
  if(slide){o.frequency.setValueAtTime(f*2,t);o.frequency.exponentialRampToValueAtTime(f*.9,end)}
  else{o.frequency.setValueAtTime(f*.97,t);o.frequency.linearRampToValueAtTime(f,t+.05);for(let k=0,w=t+.22;w<end-.09;w+=.09)o.frequency.linearRampToValueAtTime(f*(k++%2?.994:1.006),w)}
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.04);e.gain.linearRampToValueAtTime(v*.75,end);e.gain.linearRampToValueAtTime(0,end+.06)
  o.connect(e).connect(plug(o,t,end+.07,pan))
 }
 const ring={pluck:1.6,zither:2,mando:.9,pizz:.45,box:2.6,wood:.5}
 function sound(o,t,spb,g){
  const p=o.p,busy=free(t),v=p.v*g*(o.b===0?1.06:o.b%1?.9:1),d=o.d*spb
  // Figures and ornaments give way first when the room is full.
  if(busy>21&&p.line!=='lead'&&p.line!=='bass'||busy>23)return
  if(p.inst==='-'){const [w,len]=kit[o.n];return play(drum(o.n),1,t,len,w*v,p.pan)}
  if(ring[p.inst]){const {b,rate}=sample(p.inst,o.n),lay=p.line==='fig'?.55:1;return play(b,rate,t+(o.j||0)*.012,Math.min(ring[p.inst],Math.max(d*1.6,.5))*lay+.1,v,p.pan)}
  if(p.inst==='tuba')return tuba(o.n,t,d,v,p.pan)
  if(p.inst==='whistle'||p.inst==='slide')return whistle(o.n,t,d,v,p.pan,p.inst==='slide')
  reed(o.n,t,d,v*.62,p,p.inst==='harm')
 }
 // ---- The desk
 function wave(list){return ctx.createPeriodicWave(new Float32Array(list.length+1),new Float32Array([0,...list]))}
 // Water at half the usual rate: a dull sound needs no more. The right side is the left one, seconds later.
 function sea(){
  const sr=22050,n=sr*7,x=sr,b=ctx.createBuffer(2,n,sr),d=b.getChannelData(0),raw=new Float32Array(n+x);let a=0,z=0,w=0
  for(let i=0;i<n+x;i++){if(i%64===0)w=.6+.4*Math.sin(12.5664*i/n);a+=(rnd()-a)*.09;z+=(a-z)*.008;raw[i]=(a-z)*w}
  for(let i=0;i<n;i++){const k=i/x;d[i]=k<1?raw[i]*Math.sqrt(k)+raw[n+i]*Math.sqrt(1-k):raw[i]}
  const r=b.getChannelData(1);r.set(d.subarray(sr*3));r.set(d.subarray(0,sr*3),n-sr*3)
  const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(seaway).connect(bus);s.start()
 }
 function hall(){
  const sr=ctx.sampleRate,n=sr*1.3|0,b=ctx.createBuffer(2,n,sr),die=Math.exp(-4.6/sr),dull=Math.exp(-2.5/sr)
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let a=0,e=1,k=.5;for(let i=0;i<n;i++){e*=die;k*=dull;a+=(rnd()-a)*(k+.06);d[i]=a*e*Math.min(1,i/sr*90,(n-i)/sr*20)}}
  const r=ctx.createConvolver();r.buffer=b;return r
 }
 function start(){
  try{
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   master=ctx.createGain();master.gain.value=0;bus=ctx.createGain();send=ctx.createGain();send.gain.value=.2;room=hall()
   const squash=ctx.createDynamicsCompressor();squash.threshold.value=-12;squash.knee.value=12;squash.ratio.value=5;squash.attack.value=.004;squash.release.value=.18
   bus.connect(master);bus.connect(send).connect(room).connect(master);master.connect(squash).connect(ctx.destination)
   sides=[-.35,0,.35,.65].map(x=>{const g=ctx.createGain();if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=x;g.connect(p).connect(bus)}else g.connect(bus);return g})
   waves={reed:wave([1,.62,.5,.36,.3,.2,.15,.12,.08,.06,.04,.03]),tuba:wave([1,.7,.42,.24,.12,.07,.04]),air:wave([1,.07,.03])}
   seaway=ctx.createGain();seaway.gain.value=0
   return true
  }catch{ctx=null;dead=true;return false}
 }
 // ---- The conductor. `beat` and `time` mark how far the music is already written; the next events follow from there.
 const ahead=.2,pace=[1,1.03,1.08],swell=[.8,1,1.12]
 let dead=false,playing=false,loud=-1,quiet=false,tune='',next='',at=0,beat=0,time=0,spot=0,bars=[],mood=0,spb=.5,fresh=true,gate=0
 let seen=-1,still=0,miss=0
 const lag=()=>Math.min(.2,ctx.outputLatency||0),wrap=x=>x-Math.round(x)
 function enter(id){tune=id;bars=score(id);at=0;const t=tunes[id],now=ctx.currentTime;send.gain.setTargetAtTime(t.wet,now,.3);seaway.gain.setTargetAtTime((t.sea||0)*.5*(t.g||1),now,.8)}
 // When the story sets the beat, beat n belongs to tick n*3600/bpm. Small errors are eaten by playing a little faster or slower.
 function follow(g){
  const t=tunes[tune],base=60/(g.bpm||t.bpm*pace[mood])
  still=g.time===seen?still+1:0;seen=g.time
  if(!g.bpm||still>5){miss=0;return base}
  const heard=beat-(time-ctx.currentTime-lag())/base
  miss+=wrap(wrap(g.time*g.bpm/3600-heard)-miss)*.2
  return base*(1-Math.max(-.25,Math.min(.25,miss*.8)))
 }
 // Where the first beat falls after silence, a pause or a hidden tab.
 function count(g){
  const now=ctx.currentTime;beat=0;spot=0;miss=0;time=now+.07
  if(!g.bpm)return
  const n=g.time*g.bpm/3600,len=60/g.bpm,by=fresh?Math.ceil(tunes[tune].beats):1,first=Math.ceil((n+(.07+lag())/len)/by)*by
  time=now+(first-n)*len-lag()
 }
 function line(g){
  at=(at+1)%bars.length;beat-=tunes[tune].beats;spot=0
  mood=gate;if(next!==tune)enter(next)
  spb=follow(g)
 }
 function write(g){
  const end=ctx.currentTime+ahead
  while(time<end){
   const o=bars[at][spot],to=o?o.b:tunes[tune].beats,when=time+(to-beat)*spb
   if(when>=end){beat+=(end-time)/spb;time=end;return}
   time=when;beat=to
   if(!o)line(g)
   else{spot++;if(mood>=o.p.lo&&mood<=o.p.hi)sound(o,Math.max(time,ctx.currentTime),spb,tunes[tune].g*swell[mood])}
  }
 }
 // A breath into the new tune.
 function breath(){
  const left=(tunes[tune].beats-beat)*spb+time-ctx.currentTime;if(left<.4||tunes[next].bpm<70||quiet)return
  const n=ctx.createBufferSource(),e=ctx.createGain(),t=ctx.currentTime,b=bake('breath',2.6,(d,sr)=>rasp(d,sr,600,3000,30,1))
  n.buffer=b;const d=Math.min(2.4,left);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.05,t+d);e.gain.linearRampToValueAtTime(0,t+d+.12)
  n.connect(e).connect(plug(n,t,t+d+.14,0))
 }
 const run=on=>{try{if(typeof SagaSound!=='undefined')SagaSound.run(on)}catch{}}
 function power(on){
  if(on===playing)return
  playing=on;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(on?.8*BrawlSound.level():0,ctx.currentTime,on?.2:.08);loud=BrawlSound.level();BrawlSound.tune(false)
  if(on)time=-9;else setTimeout(()=>{if(!playing&&ctx.state==='running')Promise.resolve(ctx.suspend()).catch(()=>{})},700)
 }
 function silence(v){
  if(v===quiet)return
  quiet=v;const now=ctx.currentTime,cut=tunes[tune]?.dead?.012:.4
  bus.gain.cancelScheduledValues(now);bus.gain.setTargetAtTime(v?0:1,now,v?cut:.06);if(!v){at=0;time=-9;fresh=true}
 }
 function conduct(g,on){
  if(on&&!ctx&&(dead||!start()))return
  if(!ctx)return
  power(on);if(!on)return
  if(ctx.state!=='running')Promise.resolve(ctx.resume()).catch(()=>{})
  if(loud!==BrawlSound.level()){loud=BrawlSound.level();master.gain.setTargetAtTime(.8*loud,ctx.currentTime,.1)}
  shelf.shift()?.();silence(!!g.hush)
  const id=Object.hasOwn(tunes,g.tune)?g.tune:'tail';gate=Math.max(0,Math.min(2,g.mood|0))
  if(!tune||fresh&&id!==tune)enter(id)
  if(id!==next){next=id;stock(id);if(!fresh&&id!==tune)breath()}
  if(quiet)return
  if(time<ctx.currentTime-.12){mood=gate;count(g);fresh=false}
  spb=follow(g);write(g)
 }
 function safe(g,on){try{conduct(g,on)}catch{}}
 function tick(s,on){run(!!on);safe(s?.saga||{},!!on)}
 // The title screen: 'menu' before the story, 'menu2' (or any other true value) after it.
 function menu(k,on){safe({tune:k&&k!=='menu'?'menu2':'menu',mood:0},!!on)}
 function stop(){
  run(false);try{if(typeof SagaSound!=='undefined')SagaSound.sea(0)}catch{}
  if(!playing)return
  try{power(false)}catch{}
  tune=next='';fresh=true
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)try{power(false)}catch{}})
 return {tick,stop,menu}
})()
