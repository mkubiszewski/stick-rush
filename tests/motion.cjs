const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function sample({side,rate}){
 $('labMode').value='boxer'
 openLab(true)
 if(side<0)for(const body of [p,E[0]]){
  body.x=W-body.x;body.lastX=body.x;body.f*=-1
 }
 const direction=side>0?'d':'a'
 combatInput(direction,'start');combatInput('k','start');combatInput('k','end');combatInput(direction,'end')
 const heights=[],feet=[]
 for(let frame=0;frame<rate*.65;frame++){
  tick(1/rate)
  const state=JSON.stringify([p,E,clock,lab])
  const transform=g.getTransform().toString()
  draw();draw()
  if(state!==JSON.stringify([p,E,clock,lab]))throw Error('Drawing changed simulation')
  if(transform!==g.getTransform().toString())throw Error('Camera leaked')
  const bones=sparPose(p)
  if(![...bones,...bones.head,...bones.hip].every(Number.isFinite))throw Error('Invalid pose')
  heights.push(bones[17]);feet.push(bones[13])
  if(p.anim>0&&bones[11]>28)throw Error('Rear knee collapsed')
 }
 return [Math.min(...heights)<-25,heights.at(-1),Math.min(...feet),Math.max(...feet),E[0].hp]
}

function sharedMotion(scene){
 if(scene.startsWith('arena')){
  $('labMode').value='practice';openLab(scene==='arena-new')
 }else{
  start(scene==='duel',scene==='daily')
  if(!duel){$('pathA').click();$('pathA').click()}
 }
 const original=sparPose,seen=new Set()
 sparPose=(actor,...args)=>{
  const bones=original(actor,...args)
  if(bones===actor.rig||![...bones,...bones.head,...bones.hip].every(Number.isFinite))throw Error('Invalid display rig: '+scene)
  seen.add(actor)
  return bones
 }
 try{
  combatInput('j','start');combatInput('j','end')
  for(let frame=0;frame<45;frame++){
   tick(1/60);draw()
  }
  return [seen.has(p),E.some(enemy=>seen.has(enemy))]
 }finally{sparPose=original}
}

function reactionSample(side){
 $('labMode').value='boxer';openLab(true)
 const target=E[0]
 target.f=side;target.x=p.x-side*110
 const differences=[]
 for(const zone of ['head','body','leg']){
  const control={...target}
  bodyReaction(target,zone,-side*360,360)
  clock+=.06
  const pose=sparPose(target),rest=sparPose(control)
  differences.push([pose.head[0]-rest.head[0],pose[1]-rest[1],pose[15]-rest[15]])
  clock+=.24
  const settled=sparPose(target),expected=sparPose(control)
  if([...settled,...settled.head,...settled.hip].join()!==[...expected,...expected.head,...expected.hip].join())throw Error('Reaction did not settle')
 }
 return differences
}

function combination(side){
 $('labMode').value='boxer';openLab(true)
 if(side<0)for(const body of [p,E[0]]){
  body.x=W-body.x;body.lastX=body.x;body.f*=-1
 }
 const tap=key=>{combatInput(key,'start');combatInput(key,'end')}
 tap('j')
 for(let step=0;step<20;step++)tick(1/120)
 const before=sparPose(p)
 if(p.pose!=='jab'||!lab.attack?.linked)throw Error('Missing jab')
 tap('k');tick(1/120)
 if(p.pose!=='kick')throw Error('Missing kick')
 const after=sparPose(p)
 const jump=Math.hypot(after[8]-before[8],after[9]-before[9])
 for(let step=0;step<21;step++)tick(1/120)
 const peak=sparPose(p),single=sparPose({...p})
 return {jump,extension:peak[16]-single[16],hp:E[0].hp}
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const page=await browser.newPage({hasTouch:true})
  await page.addInitScript({content:'window.requestAnimationFrame=()=>0'})
  await page.goto('http://127.0.0.1:8000/')
  await page.evaluate(()=>{mute=true;tactile=false})
  for(const side of [-1,1]){
   const series=await page.evaluate(combination,side)
   console.log('J → K',side,series)
   assert.ok(series.jump<=6&&series.extension===0&&series.hp<91)
   const [head,body,leg]=await page.evaluate(reactionSample,side)
   assert.ok(head[0]<-6&&body[1]>5&&leg[2]<-5,'Distinct head, torso and knee reactions')
  }
  await page.evaluate(()=>$('leaveLab').click())
  for(const scene of ['campaign','daily','duel','arena-new','arena-old']){
   assert.deepEqual(await page.evaluate(sharedMotion,scene),[true,true],scene)
  }
  for(const [width,height] of [[844,390],[390,844]]){
   await page.setViewportSize({width,height});await page.evaluate(()=>resize())
   for(const side of [-1,1])for(const rate of [30,60,120]){
    assert.deepEqual(await page.evaluate(sample,{side,rate}),[true,47,47,47,79])
   }
  }
  console.log('Motion OK: planted foot, kick, recovery, camera, simulation unchanged')
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
