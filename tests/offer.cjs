const assert = require('node:assert/strict')
const {chromium} = require('playwright-core')

function scenario({side,stride,choice}) {
  window.requestAnimationFrame = () => 0
  mute=true; tactile=false
  start(); $('pathA').click(); $('pathA').click()
  const enemy=E[0]
  E=[enemy]
  Object.assign(enemy,{x:p.x+side*52,f:-side,wind:.15,windMax:.5,move:'jab',connected:false})
  p.f=side
  act('l')
  const health=enemy.hp
  function hint() {
    const labels=[]
    const original=g.fillText
    g.fillText=text => labels.push(text)
    try { pathRun.hud() } finally { g.fillText=original }
    return labels.filter(text => /CZEKAJ|ROZBRÓJ|KONTRA/.test(text)).join('\n')
  }
  const initial=hint()
  if (!/^CZEKAJ \d,\d s.*ROZBRÓJ.*KONTRA$/.test(initial)) throw Error('offer: '+initial)
  let steps=0
  function advance() {
    tick(1/120)
    if (++steps%stride===0) draw()
  }
  while (steps<40) advance()
  if (initial===hint()) throw Error('timer frozen')
  if (choice==='retry') {
    p.hp=0; advance()
    if (mode!=='lost') throw Error('expected loss')
    $('go').click(); $('pathA').click(); $('pathA').click()
    if (mode!=='play' || hint() || pathRun.offered()) throw Error('stale retry')
    return {steps}
  }
  if (choice==='h') press('h')
  if (choice==='j') act('j')
  let expired=false
  while (enemy.offer>0 && steps<200) {
    if (counter<=0) {
      expired=true
      if (!hint().includes('ATAK') || hint().includes('KONTRA')) throw Error('expired counter')
    }
    advance()
  }
  if (hint() || enemy.offer>0) throw Error('stale offer')
  if (choice==='j' ? enemy.spared || enemy.hp>=health : !enemy.spared) throw Error(choice)
  if (choice==='wait' ? !expired : choice==='h' && steps!==40) throw Error('resolution timing')
  return {steps,hp:enemy.hp,spared:!!enemy.spared,player:p.hp,score}
}

async function run() {
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try {
    for (const hasTouch of [true,false]) {
      const page=await browser.newPage({hasTouch})
      await page.goto('http://127.0.0.1:8000/')
      for (const side of [-1,1]) for (const choice of ['wait','h','j','retry']) {
        let reference
        for (const stride of [4,2,1]) {
          const result=await page.evaluate(scenario,{side,stride,choice})
          reference??=result
          assert.deepEqual(result,reference)
        }
      }
      await page.close()
    }
    console.log('Offer: 48 scenarios OK')
  } finally { await browser.close() }
}

run().catch(error => { console.error(error); process.exitCode=1 })
