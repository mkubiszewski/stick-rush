const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')

function setup(stance,position,side=1) {
  mute=true; tactile=false
  start(); $('pathA').click(); $('pathA').click()
  E=[]; reserve=[]; serial=0; road=1; attackGap=0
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

function match({stance,position,strategy,rate,side}) {
  const targets=setup(stance,position,side)
  const direction=side>0?'d':'a'
  const script=[[0,'l','start'],[1,'l','end'],[22,direction,'start'],[38,direction,'end'],[48,'h','start'],[49,'h','end']]
  let nextPunch=0,overlap=0
  for (let step=0;step<720 && mode==='play' && targets.some(enemy=>enemy.hp>0);step++) {
    if (strategy==='spam' && step===Math.round(nextPunch*120*.18)) {
      combatInput('j','start'); combatInput('j','end'); nextPunch++
    }
    if (strategy==='plan') for (const [at,key,phase] of script) {
      if (step>=36 && (step-36)%216===at) combatInput(key,phase)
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
      for (const side of [-1,1]) handovers.push(await page.evaluate(handoff,side))
      console.log(variant||'campaign',handovers)
      let wins=0
      for (const stance of ['fencer','giant']) for (const position of ['center','wall','partner']) {
        const results=[]
        for (const strategy of ['spam','plan']) {
          const fixture={stance,position,strategy,side:1}
          const result=await page.evaluate(match,{...fixture,rate:60})
          if (variant) assert.equal(result.overlap,0)
          results.push(result)
          if (variant) for (const rate of [30,120]) assert.deepEqual(await page.evaluate(match,{...fixture,rate}),result)
        }
        const [spam,plan]=results
        if (plan.resolved>spam.resolved || plan.resolved===spam.resolved && plan.hp>spam.hp) wins++
        console.log(stance,position,spam,plan)
      }
      console.log('Plan wins',wins,'/ 6')
      if (variant) for (const handover of handovers) {
        assert.equal(handover.overlap,0)
        assert.ok(handover.gap>=120 && handover.gap<250)
      }
    }
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
}
run().catch(error=>{console.error(error);process.exitCode=1})
