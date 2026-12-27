const assert = require('node:assert/strict')
const {chromium} = require('playwright-core')
const baseURL = 'http://127.0.0.1:8000/'

async function gates(page) {
  await page.goto('tests/arena.html')
  await page.waitForFunction(() => document.querySelector('#result').textContent === 'OK', null, {timeout:30000})
  console.log('arena OK')
  await page.goto('tests/audio.html')
  await page.click('#run')
  await page.waitForFunction(() => document.querySelector('#log').textContent.endsWith('OK'), null, {timeout:20000})
  const log = await page.innerText('#log')
  console.log(log)
  assert.equal(log.match(/ [0-9]+\.\d{3}$/gm)?.length, 7)
}

async function enter(page) {
  await page.tap('#go')
  await page.tap('#pathA')
  await page.tap('#pathA')
  await page.waitForFunction(() => mode === 'play' && E.length)
}

async function sample(page) {
  console.log(await page.evaluate(async () => {
    const next = () => new Promise(resolve => requestAnimationFrame(resolve))
    const times = []
    let lastTime = await next()
    for (let frameIndex = 0; frameIndex < 120; frameIndex++) {
      if (frameIndex % 20 === 0) { press('j'); releaseKey('j') }
      const now = await next()
      times.push(now - lastTime)
      lastTime = now
    }
    times.sort((left,right) => left-right)
    return {frames:times.length, medianMs:(times[59]+times[60])/2, p95Ms:times[113]}
  }))
  for (const [width,height] of [[844,390],[390,844]]) {
    await page.setViewportSize({width,height})
    await page.waitForFunction(() => Math.abs(W/H-innerWidth/innerHeight)<.001)
    console.log(width,await page.locator('nav button,#pad button').evaluateAll(buttons =>
      buttons.map(button => [button.id,button.offsetWidth,button.offsetHeight])))
    if (process.env.SHOTS) await page.screenshot({path:`${process.env.SHOTS}/${width}.png`})
  }
}

async function smoke(page) {
  await page.tap('#pause')
  await page.waitForFunction(() => mode === 'pause' && music.paused)
  await page.tap('#go')
  await page.waitForFunction(() => mode === 'play' && !music.paused)
  await page.evaluate(() => { p.hp = 0 })
  await page.waitForFunction(() => mode === 'lost')
  await enter(page)
  for (const [button,condition] of [['legacy','duel'],['labEntry','!!lab'],['daily','!!pathRun.daily']]) {
    await page.goto('/?klasyka=1')
    await page.tap('#'+button)
    await page.waitForFunction(condition)
  }
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await page.context().setOffline(true)
  await page.reload()
  await enter(page)
  assert.ok(await page.evaluate(() => {
    const enemy = E[0]
    Object.assign(enemy,{x:p.x+75,wind:.15,windMax:.5,move:'jab',connected:false})
    act('l')
    if (!counter || !enemy.blocks) return false
    const health = enemy.hp
    for (let step=0; step<40; step++) tick(1/120)
    act('j')
    for (let step=0; step<36; step++) tick(1/120)
    return enemy.hp < health && counter <= 0
  }), 'parry + counter')
  console.log('smoke + offline OK',await page.evaluate(() => caches.keys()))
}

async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROME})
  try {
    console.log(browser.version())
    const page = await browser.newPage({baseURL,hasTouch:true,viewport:{width:844,height:390}})
    const errors = []
    page.on('pageerror',error => errors.push(error.message))
    page.on('response',response => { if (response.status()>=400) errors.push(response.url()) })
    page.on('console',message => { if (message.type()==='error') console.warn(message.text()) })
    await gates(page)
    await page.goto('/?klasyka=1')
    await enter(page)
    await sample(page)
    await smoke(page)
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
