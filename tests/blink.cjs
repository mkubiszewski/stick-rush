const assert = require('node:assert/strict')
const {chromium} = require('playwright-core')

function scenarios() {
  window.requestAnimationFrame = () => 0
  mute=true; tactile=false
  start(); $('pathA').click(); $('pathA').click()
  const failures = []
  let count = 0
  const step = 1/120
  function setup(side,chase,obstacle) {
    const prop = W*(side>0?.74:.26)
    p=actor(obstacle?prop-side*70:W/2)
    const enemy=actor(p.x+side*90,1)
    const airborne=actor(p.x-side*135,1)
    Object.assign(airborne,{y:80,launched:chase})
    E=[enemy,airborne]; stones=[]; lock=airborne; follow=.5; mark=null
    keys={d:side>0,a:side<0}; counter=energy=0; queue=[]
    return {enemy,airborne}
  }
  function check(kind,side,chase,obstacle) {
    count++
    const {enemy,airborne}=setup(side,chase,obstacle)
    const rock={owner:enemy,x:p.x+side*157,dx:-side*630,age:0,y:F-88}
    if (kind==='melee') Object.assign(enemy,{wind:.29,move:'jab'})
    if (kind==='rock') stones=[rock]
    const expected=kind!=='none'
    pathRun.hud(); pathRun.hud()
    const cue=blink.classList.contains('parry')
    if (rock.spent || cue!==expected) failures.push([kind,'cue',side,chase,obstacle])
    act('l')
    const actual=counter>0?'parry':!airborne.launched&&chase?'chase':p.travelDash?.arc?'vault':'dash'
    const wanted=expected?'parry':chase?'chase':obstacle?'vault':'dash'
    if (actual!==wanted || !!rock.spent!==(kind==='rock') || expected && (mark!==enemy || enemy.blocks!==1 || energy!==12))
      failures.push([kind,side,chase,obstacle,wanted,actual])
  }
  for (const side of [-1,1]) for (const chase of [false,true]) for (const obstacle of [false,true]) {
    for (const kind of ['none','melee','rock']) check(kind,side,chase,obstacle)
  }
  if (failures.length) throw Error(JSON.stringify(failures))

  function expectThreat(expected) {
    count++
    const first=pathRun.peekThreat()
    const second=pathRun.peekThreat()
    if (first?.enemy!==expected || second?.enemy!==expected || first?.rock!==second?.rock)
      throw Error('threat mismatch '+count)
    pathRun.hud()
    if (blink.classList.contains('parry')!==!!expected) throw Error('cue mismatch '+count)
  }
  for (const side of [-1,1]) {
    const {enemy,airborne}=setup(side,true,true)
    for (const [move,limit] of [['jab',.29],['ram',.84]]) {
      for (const wind of [0,step,limit-step,limit,limit+step]) {
        Object.assign(enemy,{move,wind})
        expectThreat(wind>0 && wind<=limit?enemy:undefined)
      }
    }
    Object.assign(enemy,{wind:.1,move:'jab',connected:true})
    expectThreat(undefined)
    enemy.connected=false; airborne.wind=.08
    expectThreat(airborne)
    const rock={owner:enemy,x:p.x+side*158,dx:-side*630}
    stones=[rock]; expectThreat(airborne)
    rock.x-=side; expectThreat(enemy)
    if (rock.spent) throw Error('preview consumed projectile')
    for (const blocked of [{dash:.1},{anim:.2,lockedStrike:true}]) {
      Object.assign(p,blocked); expectThreat(undefined); act('l')
      if (rock.spent || counter || !airborne.launched) throw Error('blocked action')
      Object.assign(p,{dash:0,anim:0,lockedStrike:false})
    }
    airborne.wind=enemy.wind=0
    rock.dx*=-1; expectThreat(undefined)
    rock.dx*=-1; enemy.hp=0; expectThreat(undefined)
    enemy.hp=75; rock.spent=true; expectThreat(undefined)
    rock.spent=false; stones.push({...rock})
    act('l'); act('l')
    if (!rock.spent || stones[1].spent || enemy.blocks!==1) throw Error('duplicate parry')
  }
  return count
}

function afterLaunch({rate,kind,side}) {
  start(); $('pathA').click(); $('pathA').click()
  const [target,attacker]=E
  target.x=p.x+side*(kind==='miss'?300:52); target.stun=1; target.f=-side
  attacker.x=p.x-side*150; attacker.stun=1; attacker.f=side
  const health=target.hp
  p.f=side; mark=target
  let steps=0
  function advance() {
    tick(1/120)
    if (++steps%(120/rate)===0) draw()
  }
  press('k'); releaseKey('k')
  while (steps<120 && !(target.launched && target.y>=32 && stopT<=0)) advance()
  if (kind==='miss') {
    if (target.hp!==health || target.launched || follow>0) throw Error('unexpected contact')
    return {cue:false,parried:false,chased:false,health:target.hp,steps}
  }
  if (!target.launched || lock!==target || follow<=0 || target.hp!==health-18) throw Error('launch failed')
  if (kind==='melee') startWind(attacker,'jab',175,.2,0)
  if (kind==='rock') stones.push({owner:attacker,x:p.x-side*100,y:F-88,dx:side*630,age:0})
  draw()
  const cue=blink.classList.contains('parry')
  press('l'); releaseKey('l')
  for (let frame=0;frame<12;frame++) advance()
  return {cue,parried:mark===attacker && attacker.blocks===1 && counter>0,
    chased:!target.launched,health:[p.hp,target.hp,attacker.hp],steps}
}

async function checkLaunch(page) {
  for (const side of [-1,1]) for (const kind of ['none','melee','rock','miss']) {
    let reference
    for (const rate of [30,60,120]) {
      const result=await page.evaluate(afterLaunch,{rate,kind,side})
      assert.equal(result.cue,kind==='melee'||kind==='rock')
      assert.equal(result.parried,result.cue)
      assert.equal(result.chased,kind==='none')
      if (reference) assert.deepEqual(result,reference)
      reference=result
    }
  }
  console.log('K → L: 18 scenarios + 6 misses OK')
}

async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try {
    const page=await browser.newPage({hasTouch:true,viewport:{width:844,height:390}})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto('http://127.0.0.1:8000/')
    console.log('Blink checks:',await page.evaluate(scenarios))
    await checkLaunch(page)
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
}

run().catch(error=>{ console.error(error); process.exitCode=1 })
