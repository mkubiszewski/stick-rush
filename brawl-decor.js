// Backgrounds of the walled arenas. Drawn in world units behind the fighters.
const Decor=(()=>{
 const {sin,cos,PI}=Math
 let g,line,circle,ink,cream,t
 const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function lantern(x,y,c){
  const d=sin(t/60+x)*5
  line(ink,3,x,y-60,x+d,y);g.globalAlpha=.25;circle(x+d,y+20,46,c);g.globalAlpha=1
  g.fillStyle=c;g.beginPath();g.ellipse(x+d,y+20,18,23,0,0,PI*2);g.fill();box(ink,x+d-9,y-5,18,5);box(ink,x+d-9,y+40,18,5)
 }
 function petals(c,n){for(let i=0;i<n;i++)circle(120+(i*173+t*(.5+i%3*.2))%1040,(i*89+t*(.7+i%4*.2))%620-20,2.5+i%2,c)}
 const scenes={
  dojo(){
   box('#2a1626',120,250,1040,350)
   for(let i=0;i<6;i++){box('#f3dcb5',150+i*170,290,130,240);for(let j=1;j<3;j++)box('#5b3040',150+i*170+j*43,290,4,240);for(let j=1;j<4;j++)box('#5b3040',150+i*170,290+j*60,130,4)}
   box('#4a2430',120,236,1040,22);box('#7a3535',120,258,1040,8);box('#3b1c28',120,540,1040,60)
   g.fillStyle='#c4102f';g.beginPath();g.arc(640,405,72,0,PI*2);g.fill();line(cream,9,602,440,640,360,680,442);line(cream,9,616,412,666,412)
   for(const x of [235,470,810,1045])lantern(x,250,'#ff8b4a')
   petals('#ffc2cf',22)
  },
  ring(){
   box('#1b1424',120,190,1040,410)
   for(let r=0;r<3;r++)for(let i=0;i<27;i++){const b=sin(t/9+i*2.1+r)*5,x=130+i*40+r*17;circle(x,392+r*44+b,15,['#33253f','#3f2d4c','#4d375b'][r]);box(['#33253f','#3f2d4c','#4d375b'][r],x-17,404+r*44+b,34,60)}
   for(const x of [300,640,980]){g.globalAlpha=.13;g.fillStyle='#fff3c4';g.beginPath();g.moveTo(x-20,190);g.lineTo(x+20,190);g.lineTo(x+150,600);g.lineTo(x-150,600);g.fill();g.globalAlpha=1;box(ink,x-26,176,52,18);box('#fff3c4',x-19,192,38,5)}
   for(const [y,c] of [[480,'#ff5a3c'],[515,cream],[550,'#43dcf0']])line(c,6,130,y,1150,y)
   for(const x of [135,1145]){box(ink,x-13,455,26,145);box('#c4102f',x-13,455,26,16)}
  },
  neon(){
   for(let i=0;i<9;i++){const h=170+(i*83)%190;box('#120e2b',130+i*118,600-h,104,h);for(let a=0;a<4;a++)for(let b=0;b<(h/34|0);b++)if((i*7+a*3+b*5)%4)box((i+a+b)%3?'#ffd27a88':'#43dcf088',142+i*118+a*23,612-h+b*32,12,16)}
   const on=t%190>7
   box(ink,470,250,340,92);g.strokeStyle=on?'#ff4fa3':'#6a2c50';g.lineWidth=6;g.strokeRect(478,258,324,76)
   g.font='italic 900 46px system-ui';g.textAlign='center';g.fillStyle=on?'#ffd1ea':'#7a4560';g.fillText('STICK RUSH',640,313)
   box('#0d0a20',120,560,1040,40);for(let i=0;i<34;i++){const x=120+(i*61+t*2)%1040,y=(i*97+t*11)%600;line('#a9c8ff55',2,x,y,x-4,y+18)}
  },
  forge(){
   box('#200d18',120,200,1040,400)
   for(let i=0;i<5;i++){box('#34162a',170+i*200,230,120,300);box('#ff7a2e',186+i*200,430,88,80);g.globalAlpha=.5+.3*sin(t/11+i);box('#ffd04a',200+i*200,455,60,55);g.globalAlpha=1}
   for(const [x,y,r,d] of [[330,300,64,1],[438,340,46,-1.4],[880,290,74,-1]]){g.save();g.translate(x,y);g.rotate(t/80*d);for(let i=0;i<10;i++){g.rotate(PI/5);box('#54303a',r-6,-10,20,20)}circle(0,0,r,'#54303a');circle(0,0,r*.62,'#200d18');g.restore()}
   for(let i=0;i<16;i++)circle(130+(i*211)%1020,600-(i*67+t*1.6)%380,2+i%2,'#ffb33d')
   for(const y of [214,232])line('#7a3d2e',9,120,y,1160,y)
  },
  shrine(){
   for(let i=0;i<11;i++){const x=130+i*104,h=290+(i*57)%130;box('#17384a',x,600-h,26,h);circle(x+13,600-h,70,'#1d4a58');circle(x+45,630-h,52,'#245867')}
   box('#a32b2f',430,290,30,310);box('#a32b2f',820,290,30,310);box('#c43a35',380,262,520,30);box('#7c1f29',396,322,488,18);box(ink,372,250,536,13)
   for(const x of [240,1040]){box('#56707a',x-20,470,40,130);box('#7b98a0',x-36,440,72,36);circle(x,458,11+sin(t/14)*2,'#ffd27a')}
   for(let i=0;i<18;i++){g.globalAlpha=.4+.5*sin(t/22+i);circle(140+(i*137+sin(t/60+i)*30)%1000,300+(i*71)%270,3,'#e8ff9c')}g.globalAlpha=1
  },
  dock(){
   box('#d9775744',120,470,1040,130);for(let i=0;i<13;i++)line('#ffd7a066',3,130+(i*140+t*.4)%1000,480+i*8,190+(i*140+t*.4)%1000,480+i*8)
   for(const [x,d] of [[330,1],[960,-1]]){line('#2a1a35',15,x,600,x,250);line('#2a1a35',12,x-50*d,262,x+240*d,262);line('#2a1a35',5,x-46*d,262,x,205,x+230*d,262);const y=380+sin(t/70+x)*22;line('#2a1a35',4,x+170*d,262,x+170*d,y);box('#8a3d35',x+170*d-36,y,72,40)}
   const c=['#a8453a','#3e7a86','#b98a3b'];for(let i=0;i<6;i++){box(c[i%3],480+(i%3)*108,512-(i/3|0)*50,104,48);for(let j=0;j<6;j++)box('#00000030',488+(i%3)*108+j*16,516-(i/3|0)*50,5,40)}
   box('#2a1a35',120,562,1040,38)
  }
 }
 function back(ctx,map,ticks,kit){
  g=ctx;t=ticks;({line,circle,ink,cream}=kit)
  scenes[map.decor]?.()
 }
 return {back}
})()
