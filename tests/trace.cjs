const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function prepare(side,distance) {
  mute=true; tactile=false
  start(); $('pathA').click(); $('pathA').click()
  E=E.slice(0,2)
  p.f=side
  E.forEach((enemy,index)=>Object.assign(enemy,{x:p.x+(index?-side:side)*distance,f:index?side:-side,stun:2}))
  mark=E[0]
}

function prepareSpecial(action) {
  p.inv=0
  const enemy=E[0]
  const beast=['ram','bat','worm'].includes(action)
  Object.assign(enemy,{wind:.005,windMax:.5,move:action,travel:0,aimX:enemy.x,originX:enemy.x,
    stun:0,reach:176,beast,fromY:0})
  if (beast) enemy.role=action
}

function scenario({action,rate,repeat,observe,side,distance,special}) {
  window.effectSample=rate===30?.01:rate===120?.99:null
  prepare(side,distance)
  const throwing=action==='throw'
  const input=action.length===1?action:null
  if (special) prepareSpecial(action)
  if (['stone','miss','l'].includes(action)) {
    p.inv=0
    stones=[{owner:E[0],x:p.x+side*distance,y:F-88,age:0,dx:side*(action==='miss'?630:-630)}]
  }
  if (action==='jab') {
    p.inv=0
    Object.assign(E[0],{wind:.14,windMax:.5,move:'jab',reach:161,travel:47,stun:0,originX:E[0].x,aimX:p.x})
  }
  if (throwing) {
    p.x=W/2
    grab=E[0]; grabAge=.17
    E[1].x=p.x+side*distance
  }
  const trace=[],sounds=[],changes=[]
  const original=playImpact
  playImpact=strength=>{ sounds.push(strength); if (repeat) original(strength) }
  const health=()=>[p,...E].map(actor=>actor.hp)
  let before=health()
  try {
    const steps=throwing?120:48
    for (let step=1;step<=steps;step++) {
      if (input && step<=2) combatInput(input,step===1?'start':'end')
      tick(1/120)
      if (![p,...E].every(actor=>[actor.x,actor.y,actor.hp,actor.v,actor.dx].every(Number.isFinite))) throw Error('invalid actor')
      const after=health()
      if (after.some((hp,index)=>hp!==before[index])) changes.push([step,...after])
      before=after
      if (step%(120/rate)===0) for (let pass=0;pass<repeat;pass++) draw()
      if (!observe) continue
      const frame=combatTrace.read()
      if (frame.tick!==step || frame!==combatTrace.read()) throw Error('unstable step')
      const groups=[frame.intents,frame.contacts,frame.reactions,frame.cues]
      const values=[frame,...groups,...groups.flat()]
      if (!values.every(Object.isFrozen)) throw Error('mutable trace')
      if (frame.contacts.some(contact=>!Object.isFrozen(contact.point)||![contact.attackId,contact.impulse,...contact.point].every(Number.isFinite))) throw Error('contact')
      if (frame.cues.some(cue=>!cue.material || !Object.isFrozen(cue.worldPoint) || !cue.worldPoint.every(Number.isFinite))) throw Error('cue')
      if (groups.some(group=>group.length)) {
        trace.push({...frame,intents:frame.intents.map(({atMs,...intent})=>intent)})
      }
    }
    return {outcome:{changes,health:health(),score,combo,sounds,blocks:E[0].blocks||0,energy,stonesLeft:stones.length},trace}
  } finally { playImpact=original }
}

function strikeWindows() {
  const original=sampleContact
  let count=0
  try {
    sampleContact=()=>({point:[E[0].x,F-70],part:'body',vx:700,vy:0})
    for (const side of [-1,1]) for (const limit of [.2,.58]) for (const offset of [-1,0,1]) {
      prepare(side,52)
      E=E.slice(0,1)
      p.pose='jab'; p.duration=.19
      p.anim=p.duration-limit*p.duration-offset/120
      updateSkeleton(p,0)
      pendingBlow={...beginContact('light'),pose:'jab',old:0}
      campaignContact(1/120); campaignContact(1/120); combatTrace.finish()
      const expected=limit===.2?offset>=0:offset<=0
      if (combatTrace.read().contacts.length!==Number(expected) || E[0].hp!==(expected?66:75)) throw Error(`strike ${side} ${limit} ${offset}`)
      count++
    }
    return count
  } finally { sampleContact=original }
}

function specialReactions() {
  prepare(1,65)
  p.inv=0
  enemyThrow(E[0]); p.stun=0; finishThrow(E[0],.2); combatTrace.finish()
  const interrupted=combatTrace.read()
  if (p.hp!==100 || E[0].hold || interrupted.contacts.length || interrupted.reactions[0]?.kind!=='hold') throw Error('interrupted throw')
  for (const [state,kind,damage] of [[{shield:2},'block',0],[{tactic:'boxer'},'slip',0],
    [{tactic:'fencer',weapon:gear(0)},'deflect',0],[{role:'brute',wind:.2},'absorb',5],[{role:'glutton',wind:.2},'absorb',3]]) {
    prepare(1,52)
    const enemy=Object.assign(E[0],{stun:0},state)
    p.pose='jab'
    const attack={...beginContact('light'),pose:'jab'}
    const hitPoint={point:[enemy.x,F-70],part:'body',vx:700,vy:0}
    applyContact(enemy,attack,hitPoint); applyContact(enemy,attack,hitPoint); combatTrace.finish()
    const {contacts,reactions}=combatTrace.read()
    if (reactions.length!==1 || reactions[0].kind!==kind || enemy.hp!==75-damage || contacts.length!==Number(damage>0)) throw Error(kind)
    if (damage && (contacts[0].attackId!==attack.attackId || contacts[0].targetId!==reactions[0].targetId)) throw Error('absorbed contact')
  }
  for (const manual of [true,false]) {
    prepare(1,52)
    const enemy=E[0]
    pathRun.spare(enemy,manual); pathRun.spare(enemy,manual); combatTrace.finish()
    const {contacts,reactions}=combatTrace.read()
    if (contacts.length || reactions.length!==1 || reactions[0].kind!=='release' || reactions[0].source!==(manual?'manual':'auto')) throw Error('release')
  }
}

function parryWindows() {
  let count=0
  for (const side of [-1,1]) for (const source of ['stone','jab']) for (const offset of [-1,0,1]) {
    prepare(side,90)
    p.x=W/2
    const enemy=E[0]
    enemy.x=p.x+side*90
    const rock={owner:enemy,x:p.x+side*(158+offset*630/120),y:F-88,age:0,dx:-side*630}
    if (source==='stone') stones=[rock]
    else Object.assign(enemy,{move:'jab',wind:.29+offset/120})
    const expected=source==='stone'?offset<0:offset<=0
    pathRun.hud(); pathRun.hud(); combatTrace.finish()
    const preview=combatTrace.read()
    if (rock.spent || preview.reactions.length || preview.contacts.length) throw Error('preview resolved threat')
    act('l'); act('l'); combatTrace.finish()
    const {contacts,reactions}=combatTrace.read()
    if (contacts.length || reactions.length!==Number(expected) || (enemy.blocks||0)!==Number(expected)) throw Error(`${source} ${side} ${offset}`)
    if (expected && (reactions[0].source!==source || reactions[0].tick!==2)) throw Error('reaction source')
    if (!!rock.spent!==(source==='stone' && expected)) throw Error('stone consumption')
    count++
  }
  return count
}

function boundaries() {
  prepare(1,52)
  const projectile=E[0]
  Object.assign(projectile,{x:W/2,flight:.5,collided:new Set(),dx:640})
  E[1].x=projectile.x+30
  E.push(actor(projectile.x-30,1))
  physicsGear(1/120); physicsGear(1/120); combatTrace.finish()
  const hits=combatTrace.read().contacts
  if (hits.length!==2 || hits[0].attackId!==hits[1].attackId || hits[0].targetId===hits[1].targetId) throw Error('flight targets')
  prepare(1,52)
  walls[1]=1
  E[0].x=W-65
  wallThrow(E[0],1); combatTrace.finish()
  const wall=combatTrace.read().contacts
  if (E[0].hp!==20 || wall.length!==2 || wall[0].attackId===wall[1].attackId || wall[0].targetId!==wall[1].targetId) throw Error('wall phases')
  prepare(1,52)
  const enemy=E[0]
  p.pose='jab'
  const attack={...beginContact('light'),pose:'jab'}
  const contact={point:[enemy.x,F-70],part:'body',vx:700,vy:0}
  const initial=enemy.hp
  applyContact(enemy,attack,contact)
  applyContact(enemy,attack,contact)
  if (initial-enemy.hp!==9 || combo!==1) throw Error('duplicate damage')
  prepare(1,52)
  if (spinContacts([E[0],E[0]],13).length!==1 || combo!==1) throw Error('duplicate spin')
  prepare(1,52)
  combatInput('j','start',42); drive(.35); combatInput('j','cancel',42)
  tick(1/120)
  const frame=combatTrace.read()
  if (pendingBlow || queue.length || charging || frame.contacts.length) throw Error('cancelled strike')
  if (frame.intents[1].atMs<frame.intents[0].atMs) throw Error('time reversed')
  return frame.intents.map(intent=>[intent.source,intent.pointerId,intent.phase])
}

function checkTrace({trace,outcome},{action,distance,special}) {
  const contacts=trace.flatMap(frame=>frame.contacts)
  const cues=trace.flatMap(frame=>frame.cues)
  const reactions=trace.flatMap(frame=>frame.reactions)
  const inputs=action.length===1?[[action,'start'],[action,'end']]:[]
  assert.deepEqual(trace.flatMap(frame=>frame.intents).map(intent=>[intent.action,intent.phase]),inputs)
  assert.deepEqual(cues.map(cue=>cue.strength),outcome.sounds)
  assert.equal(new Set(cues.map(cue=>cue.eventId)).size,cues.length)
  assert.equal(new Set(contacts.map(contact=>`${contact.attackId}:${contact.targetId}`)).size,contacts.length)
  if (special) {
    const held=action==='grapple'
    const step=held?24:1
    assert.deepEqual(outcome.changes,[[step,special,75,75]])
    assert.deepEqual(contacts.map(hit=>hit.tick),[step])
    assert.deepEqual(reactions,held?[{tick:1,kind:'hold',source:'grapple',targetId:contacts[0].targetId}]:[])
    return
  }
  if (action==='l') {
    assert.deepEqual(reactions,[{tick:1,kind:'parry',targetId:1,source:'stone'}])
    assert.deepEqual([outcome.blocks,outcome.stonesLeft,outcome.health[0]],[1,0,100])
    assert.equal(cues.length,0)
  } else assert.deepEqual(reactions,[])
  if (distance===300 || action==='miss' || action==='l') {
    assert.deepEqual(outcome.changes,[])
    return assert.equal(contacts.length,0)
  }
  if (action==='stone') {
    assert.deepEqual(cues.map(cue=>cue.material),['stone'])
    assert.deepEqual(outcome.health,[91,75,75])
    assert.equal(outcome.stonesLeft,0)
    assert.deepEqual(contacts.map(hit=>[hit.tick,hit.material,hit.impulse]),[[15,'stone',321]])
    assert.deepEqual(outcome.changes,[[15,91,75,75]])
  }
  if (action==='jab' || action==='throw') {
    const count=action==='jab'?1:3
    if (action==='throw') {
      assert.deepEqual(outcome.changes[1].slice(1),[100,46,41])
      const material=contacts[2]?.material
      assert.ok(['w','m'].includes(material))
      assert.equal(cues.at(-1).material,material)
      assert.deepEqual(outcome.health,[100,material==='w'?33:29,41])
      assert.equal(contacts[0].targetId,contacts[2].targetId)
    } else assert.deepEqual(outcome.health,[92,75,75])
    assert.equal(contacts.length,count)
    assert.equal(new Set(contacts.map(contact=>contact.attackId)).size,count)
    assert.equal(new Set(contacts.map(contact=>contact.targetId)).size,action==='jab'?1:2)
    assert.deepEqual(contacts.map(contact=>contact.tick),outcome.changes.map(change=>change[0]))
  }
  assert.ok(cues.length && contacts.length)
  if (action==='i') {
    assert.equal(new Set(contacts.map(contact=>contact.attackId)).size,2)
    assert.equal(new Set(contacts.map(contact=>contact.targetId)).size,2)
  }
}

async function checkDevices(page) {
  await page.evaluate(()=>prepare(1,52))
  await page.keyboard.press('k')
  await page.tap('#punch')
  const stick=await page.locator('#stick').boundingBox()
  await page.touchscreen.tap(stick.x+stick.width*.75,stick.y+stick.height/2)
  const intents=await page.evaluate(()=>{tick(1/120);return combatTrace.read().intents})
  assert.deepEqual(intents.map(intent=>[intent.source,intent.action,intent.phase,intent.direction]),[
    ['keyboard','k','start',0],['keyboard','k','end',0],
    ['touch','j','start',0],['touch','j','end',0],
    ['touch','d','start',1],['touch','d','end',1]
  ])
  assert.deepEqual(intents.map(intent=>intent.seq),[1,2,3,4,5,6])
  assert.ok(intents[2].pointerId!==null && intents[2].pointerId===intents[3].pointerId)
}

async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try {
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.addInitScript(()=>{
      window.requestAnimationFrame=()=>0
      const sample=Math.random
      Math.random=()=>window.effectSample??sample()
    })
    await page.addInitScript({content:`window.prepare=${prepare.toString()};window.prepareSpecial=${prepareSpecial.toString()}`})
    const base='http://127.0.0.1:8000/'
    const fixtures=[]
    const cases=[['k',52],['k',300],['i',52],['jab',85],['jab',300],['throw',148],['stone',100],['miss',100],['l',100]]
    for (const side of [-1,1]) {
      for (const [action,distance] of cases) fixtures.push({side,action,distance})
      for (const [action,special] of Object.entries({hook:92,grapple:89,ram:84,bat:93,worm:90,slam:92})) fixtures.push({side,action,distance:65,special})
    }
    await page.goto(base)
    for (const fixture of fixtures) {
      fixture.original=(await page.evaluate(scenario,{...fixture,rate:60,repeat:1})).outcome
    }
    assert.ok(await page.evaluate(()=>combatTrace===null))
    await page.goto(base+'?b01=1')
    await checkDevices(page)
    assert.equal(await page.evaluate(strikeWindows),12)
    await page.evaluate(specialReactions)
    assert.equal(await page.evaluate(parryWindows),12)
    assert.deepEqual(await page.evaluate(boundaries),[['touch',42,'start'],['touch',42,'cancel']])
    for (const fixture of fixtures) {
      let reference
      for (const [rate,repeat,observe] of [[30,1,true],[60,1,true],[120,1,true],[60,2,true],[60,0,true],[60,1,false]]) {
        const result=await page.evaluate(scenario,{...fixture,rate,repeat,observe})
        assert.deepEqual(result.outcome,fixture.original)
        if (!observe) continue
        checkTrace(result,fixture)
        reference??=result.trace
        assert.deepEqual(result.trace,reference)
      }
    }
    assert.deepEqual(errors,[])
    console.log(`Trace OK: ${fixtures.length} campaign references, ${fixtures.length*6} comparisons, duplicate and cancel checks`)
  } finally { await browser.close() }
}
run().catch(error=>{ console.error(error); process.exitCode=1 })
