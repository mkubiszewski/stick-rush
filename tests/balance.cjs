const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function setup(stance,position,side=1) {
  mute=true; tactile=false
  start(); $('pathA').click(); $('pathA').click()
  E=[]; reserve=[]; serial=0; road=1; attackGap=0
  if (side<0) {
    for (const drop of floorGear) {drop.x=W-drop.x; drop.dx=-drop.dx}
    for (const prop of [parkour.ahead(0,1,W),parkour.ahead(W,-1,W)]) prop.at=1-prop.at
  }
  p.x=position==='wall'?(side>0?55:W-55):W/2
  p.inv=0; p.f=side
  spawnFoe(stance==='giant'?4:5)
  Object.assign(E[0],{x:p.x+side*90,f:-side,cd:0})
  if (position==='partner') {
    spawnFoe(1)
    Object.assign(E[1],{x:p.x-side*90,f:side,cd:0,tactic:null})
  }
  mark=E[0]
  return E.slice()
}

function handoff(side) {
  const [heavy,partner]=setup('giant','partner',side)
  let end,begin,overlap=0
  for (let step=0;step<240;step++) {
    tick(1/120)
    if (heavy.wind>0 && partner.wind>0) overlap++
    if (heavy.pattern && heavy.wind<=0) end??=clock
    if (partner.pattern) begin??=clock
    if (end && begin) break
  }
  return {overlap,gap:Math.round((begin-end)*1000)}
}

function leadChecks() {
  const [heavy,partner]=setup('giant','partner')
  startWind(heavy,'slam',176,.75,22)
  attackGap=0
  Object.assign(partner,{tactic:'fencer',weapon:gear(0)})
  if (!defend(partner,{kind:'light',pose:'jab'}) || partner.wind>0) throw Error('deflection took lead')
  partner.tactic='hunter'; partner.cd=0; partner.weapon=null
  pendingBlow={kind:'light'}
  if (!flank(partner,1/120) || partner.wind>0) throw Error('flank took lead')
  pendingBlow=null; partner.shield=2
  hit(partner,9,'light')
  if (partner.shield!==1 || partner.wind>0) throw Error('shield took lead')
  heavy.wind=0; heavy.hold=.19
  if (canLead(partner)) throw Error('throw interrupted')
  heavy.hold=0; heavy.hp=0; heavy.wind=.4
  if (!canLead(partner)) throw Error('fallen leader retained turn')
  for (const side of [-1,1]) {
    const [enemy]=setup('fencer','center',side)
    enemy.x=side>0?W-20:20
    p.x=enemy.x-side*90
    for (let step=0;step<30 && !enemy.wind;step++) driveFoe(enemy,1/120)
    if (!enemy.wind || enemy.originX<40 || enemy.originX>W-40) throw Error('edge entry')
  }
  road=3
  if (usesInitiative()) throw Error('outside preview')
  road=1; pathRun.reset(true)
  if (usesInitiative()) throw Error('daily preview')
}

function stanceChecks(side) {
  for (const stance of ['fencer','giant']) {
    const [enemy]=setup(stance,'center',side)
    tick(1/120)
    const wind=enemy.wind
    for (const part of ['head','body']) {
      const attack=beginContact('light')
      attack.pose='jab'
      applyContact(enemy,attack,{part,point:[enemy.x,F-70],vx:side*450,vy:0})
      if (enemy.hp!==enemy.max || enemy.wind!==wind || stopT!==.022) throw Error('frontal guard')
    }
    enemy.f=side
    if (defend(enemy,{kind:'light'})) throw Error('back guarded')
    enemy.f=-side
    if (stance==='fencer') disarm(enemy,side)
    else {p.y=70; resolveFoe(enemy); p.y=0}
    if (defend(enemy,{kind:'light'})) throw Error('opening guarded')
    const [target]=setup(stance,'center',side)
    combatInput('s','start'); combatInput('s','end')
    for (let step=0;step<24;step++) tick(1/120)
    if (!target.fall || target.wind>0 || target.weapon || target.hp>=target.max) throw Error('sweep')
    labBalance(target,target.fall)
    bodyReaction(target,'leg',400,400)
    if (target.fall) throw Error('repeat knockdown')
  }
  setup('giant','center',side)
  E[0].x=p.x+side*350
  act('q')
  for (let step=0;step<40 && pendingBlow;step++) tick(1/120)
  if (stopT || p.cd<.27 || pathRun.canBlink()) throw Error('heavy miss')
  for (let step=0;step<36;step++) tick(1/120)
  if (!pathRun.canBlink()) throw Error('miss recovery')
  impact(p.x,F,3); impact(p.x,F,1)
  if (stopT!==.078) throw Error('stacked pause')
}

function match({stance,position,strategy,rate,side}) {
  const targets=setup(stance,position,side)
  const direction=side>0?'d':'a'
  const script=[[0,'l','start'],[1,'l','end'],[22,direction,'start'],[38,direction,'end'],[48,'h','start'],[49,'h','end']]
  let nextPunch=0,overlap=0
  for (let step=0;step<720 && mode==='play' && targets.some(enemy=>enemy.hp>0);step++) {
    if (strategy==='spam' && step===Math.round(nextPunch*120*.18)) {
      combatInput('j','start'); combatInput('j','end'); nextPunch++
    }
    const double=strategy==='timed' && stance==='giant'
    if (double && (step===70 || step===71)) combatInput('l',step===70?'start':'end')
    const startStep=double?270:36
    if (strategy!=='spam') for (const [at,key,phase] of script) {
      if (step>=startStep && (step-startStep)%216===at) combatInput(key,phase)
    }
    tick(1/120)
    if (targets.filter(enemy=>enemy.hp>0 && enemy.wind>0).length>1) overlap++
    if (step%(120/rate)===0) draw()
    if (![p,...targets].every(actor=>[actor.hp,actor.x,actor.y,actor.dx,actor.v].every(Number.isFinite))) throw Error('invalid actor')
  }
  return {resolved:targets.filter(enemy=>enemy.hp<=0).length,hp:p.hp,overlap}
}

async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try {
    const page=await browser.newPage({viewport:{width:844,height:390}})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.addInitScript({content:`window.requestAnimationFrame=()=>0;window.setup=${setup.toString()}`})
    const base='http://127.0.0.1:8000/'
    for (const variant of ['', '?b02=1']) {
      await page.goto(base+variant)
      const handovers=[]
      if (variant) await page.evaluate(leadChecks)
      for (const side of [-1,1]) {
        if (variant) await page.evaluate(stanceChecks,side)
        handovers.push(await page.evaluate(handoff,side))
      }
      console.log(variant||'campaign',handovers)
      let wins=0
      for (const stance of ['fencer','giant']) for (const position of ['center','wall','partner']) {
        const results=[]
        for (const strategy of ['spam','plan','timed']) {
          const fixture={stance,position,strategy,side:1}
          const result=await page.evaluate(match,{...fixture,rate:60})
          if (variant) assert.equal(result.overlap,0)
          results.push(result)
          if (variant) {
            for (const rate of [30,120]) assert.deepEqual(await page.evaluate(match,{...fixture,rate}),result)
            assert.deepEqual(await page.evaluate(match,{...fixture,side:-1,rate:60}),result,JSON.stringify(fixture))
          }
        }
        const [spam,reference,plan]=results
        if (plan.resolved>spam.resolved || plan.resolved===spam.resolved && plan.hp>spam.hp) wins++
        console.log(stance,position,spam,reference,plan)
      }
      console.log('Plan wins',wins,'/ 6')
      if (variant) assert.ok(wins>=4)
      if (variant) for (const handover of handovers) {
        assert.equal(handover.overlap,0)
        assert.ok(handover.gap>=120 && handover.gap<250)
      }
    }
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
}
run().catch(error=>{console.error(error);process.exitCode=1})
