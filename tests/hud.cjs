const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')

function inspect({position,wind}) {
  const controls = [...document.querySelectorAll('nav button,#pad button,#stick')]
    .filter(button => button.offsetWidth).map(button => ({id:button.id,...button.getBoundingClientRect().toJSON()}))
  const issues = controls.filter(box => box.width<44 || box.height<44).map(box => box.id+' <44')
  for (const box of controls) {
    for (const other of controls) {
      if (box.id<other.id && box.left<other.right && box.right>other.left && box.top<other.bottom && box.bottom>other.top)
        issues.push(box.id+' / '+other.id)
    }
  }
  const enemy = E[0]
  enemy.x = position*W
  p.x = enemy.x + (position>.5 ? -80 : 80)
  Object.assign(enemy,{move:'jab',wind,windMax:.6,connected:false,originX:enemy.x,aimX:p.x})
  score = 1234567
  const original = g.fillText
  const boxes = []
  g.fillText = function(text,horizontal,vertical,...rest) {
    original.call(this,text,horizontal,vertical,...rest)
    const metrics = this.measureText(text)
    const transform = this.getTransform()
    const point = transform.transformPoint({x:horizontal,y:vertical})
    const scale = innerWidth/c.width
    const id = text===campaign.name()?'name':text.endsWith(' PKT')?'score':
      text===places[wave-1].toUpperCase()?'title':text.startsWith('DOTKNIJ')?'help':
      ['»','!'].includes(text)?'warning':null
    if (!id) return
    const radius = id==='warning'?17:0
    const halfWidth = id==='title'?122:radius
    const compression = Math.min(1,(rest[0]??Infinity)/metrics.width)
    boxes.push({id,left:(point.x-transform.a*Math.max(halfWidth,metrics.actualBoundingBoxLeft*compression))*scale,
      right:(point.x+transform.a*Math.max(halfWidth,metrics.actualBoundingBoxRight*compression))*scale,
      top:(point.y-transform.d*Math.max(radius+7,metrics.actualBoundingBoxAscent))*scale,
      bottom:(point.y+transform.d*Math.max(radius-7,metrics.actualBoundingBoxDescent))*scale})
  }
  try { draw() } finally { g.fillText = original }
  for (const id of ['name','score','title','warning',...touch&&H>W?['help']:[]]) {
    if (!boxes.some(box => box.id===id)) issues.push('missing '+id)
  }
  for (const box of boxes) {
    if (box.left<0 || box.right>innerWidth || box.top<0 || box.bottom>innerHeight) issues.push(box.id+' clipped')
    for (const other of [...controls,...boxes]) {
      if (box!==other && box.left<other.right && box.right>other.left && box.top<other.bottom && box.bottom>other.top)
        issues.push(box.id+' / '+other.id)
    }
  }
  return issues
}

async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROME})
  const failures = new Set()
  try {
    for (const hasTouch of [true,false]) {
      const page = await browser.newPage({hasTouch})
      page.on('pageerror',error => failures.add(error.message))
      await page.goto('http://127.0.0.1:8000/')
      await page.evaluate(() => {
        window.requestAnimationFrame = () => 0
        start(); $('pathA').click(); $('pathA').click()
        E = [E[0]]
      })
      for (const [width,height] of hasTouch?[[667,375],[844,390],[390,844],[430,932]]:[[1280,720]]) {
        await page.setViewportSize({width,height})
        for (const inset of [0,44,-44]) {
          await page.evaluate(value => {
            document.documentElement.style.setProperty('--safe-top',innerHeight>innerWidth && value?'44px':'0px')
            document.documentElement.style.setProperty('--safe-left',Math.max(value,0)+'px')
            document.documentElement.style.setProperty('--safe-right',Math.max(-value,0)+'px')
            resize()
          },inset)
          for (const position of [.05,.5,.78,.95]) for (const wind of [.15,.5]) {
            const issues = await page.evaluate(inspect,{position,wind})
            for (const issue of issues) failures.add(`${width}: ${issue}`)
            if (process.env.SHOTS && !inset && position===.78 && wind===.15)
              await page.screenshot({path:`${process.env.SHOTS}/hud-${width}.png`})
          }
        }
      }
      await page.close()
    }
    assert.deepEqual([...failures],[])
    console.log('HUD OK: 120 scenes')
  } finally { await browser.close() }
}

run().catch(error => { console.error(error); process.exitCode=1 })
