const assert = require('node:assert/strict')
const {chromium} = require('playwright-core')

async function contactsFor(page,root=page) {
  const session = await page.context().newCDPSession(page)
  const contacts = new Map()
  async function send(type) {
    await session.send('Input.dispatchTouchEvent',{type,touchPoints:[...contacts.values()]})
  }
  return {
    async down(id,selector,offset=0) {
      const box = await root.locator(selector).boundingBox()
      contacts.set(id,{id,x:box.x+box.width/2+offset,y:box.y+box.height/2})
      await send('touchStart')
    },
    async move(id,distance) {
      contacts.get(id).x += distance
      await send('touchMove')
    },
    async up(id) {
      const contact = contacts.get(id)
      contacts.delete(id)
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[contact]})
    },
    async cancel() {
      contacts.clear()
      await send('touchCancel')
    }
  }
}

async function checkIdle(page,expected=[]) {
  const state = await page.evaluate(() => ({
    movement:joy!==null || !!keys.a || !!keys.d,
    attack:charging || !!keys.j || heldTime!==0 || force!==0,
    down:document.querySelectorAll('#pad .down').length,
    actions:queue.splice(0).map(action => action.k)
  }))
  assert.deepEqual(state,{movement:false,attack:false,down:0,actions:expected})
}

async function owner(page,input) {
  await input.down(1,'#punch')
  await page.evaluate(() => drive(.35))
  await input.down(2,'#punch',12)
  await input.up(2)
  assert.deepEqual(await page.evaluate(() => [charging,heldTime,punch.classList.contains('down')]),[true,.35,true])
  await input.up(1)
  await checkIdle(page,['q'])
  await input.down(1,'#punch')
  await input.down(2,'#punch',12)
  await input.up(1)
  await checkIdle(page,['j'])
  await input.up(2)
  await checkIdle(page)
  await input.down(1,'#stick',25)
  await input.down(2,'#punch')
  await input.up(2)
  assert.ok(await page.evaluate(() => keys.d && joy!==null))
  await input.up(1)
  await checkIdle(page,['j'])
}

async function pauseGesture(page,input) {
  await input.down(1,'#stick',25)
  await input.down(2,'#punch')
  assert.ok(await page.evaluate(() => { drive(.35); return keys.d && charging && force>0 }))
  await page.evaluate(() => pause.click())
  await checkIdle(page)
  await page.evaluate(() => go.click())
  await input.move(2,35)
  await input.move(1,-35)
  await input.up(1)
  await input.up(2)
  await checkIdle(page)
}

async function rotate(page,input,width,height) {
  await input.down(1,'#stick',25)
  await input.down(2,'#punch')
  await page.evaluate(() => drive(.35))
  await page.setViewportSize({width,height:height+5})
  await page.evaluate(() => resize())
  assert.ok(await page.evaluate(() => keys.d && charging && force>0))
  await page.setViewportSize({width:height,height:width})
  await page.evaluate(() => resize())
  await checkIdle(page)
  await input.move(2,-35)
  await input.move(1,-35)
  await input.up(2)
  await input.up(1)
  await checkIdle(page)
  await input.down(1,'#punch')
  await input.up(1)
  await checkIdle(page,['j'])
}

async function interruptions(page,input) {
  await input.down(1,'#punch')
  await input.move(1,32)
  await input.move(1,32)
  await input.up(1)
  await checkIdle(page,['i'])
  await input.down(1,'#punch')
  await input.down(2,'#stick',25)
  await input.cancel()
  await checkIdle(page)
  await page.evaluate(() => punch.addEventListener('gotpointercapture',event => {
    punch.releasePointerCapture(event.pointerId)
  },{once:true}))
  await input.down(1,'#punch')
  await input.move(1,3)
  await input.move(1,4)
  await checkIdle(page)
  await input.up(1)
  await checkIdle(page)
  await input.down(1,'#punch')
  await input.up(1)
  await checkIdle(page,['j'])
}

async function deviceCheck(page,fault) {
  await page.goto('http://127.0.0.1:8000/tests/touch.html')
  const game=page.frameLocator('iframe')
  const input=await contactsFor(page,game)
  const wait=text=>page.locator('output').filter({hasText:text}).waitFor({timeout:3000})
  await wait('Przytrzymaj')
  await page.setViewportSize({width:844,height:390})
  await wait('Przytrzymaj')
  if (fault==='rotation') await page.frames()[1].evaluate(() => { window.onresize=null })
  for (const pauseTrial of [false,true]) {
    await input.down(1,'#stick',25)
    await input.down(2,'#punch')
    await wait(pauseTrial?'automatycznej':'obróć')
    if (!pauseTrial) await page.setViewportSize({width:390,height:844})
    if (fault==='rotation') {
      await wait('BŁĄD')
      await input.cancel()
      return
    }
    await wait('Puść')
    await input.up(2)
    await input.up(1)
    if (pauseTrial) {
      await wait('WRÓĆ')
      await game.locator('#go').tap()
    }
    await wait('stuknij')
    if (fault==='attack' && pauseTrial) {
      await page.frames()[1].evaluate(() => {
        addEventListener('pointerup',()=>{ queue.length=0 },{once:true})
      })
    }
    await input.down(1,'#punch')
    await input.up(1)
    if (fault==='attack' && pauseTrial) return wait('BŁĄD')
    await wait(pauseTrial?'A03 OK':'pauza · Przytrzymaj')
  }
}

async function run() {
  const browser = await chromium.launch({executablePath:process.env.CHROME})
  try {
    const page = await browser.newPage({hasTouch:true})
    const errors = []
    page.on('pageerror',error => errors.push(error.message))
    await page.goto('http://127.0.0.1:8000/')
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0
      start(); $('pathA').click(); $('pathA').click()
    })
    const input = await contactsFor(page)
    for (const [width,height] of [[667,375],[844,390],[390,844],[430,932]]) {
      await page.setViewportSize({width,height})
      await page.evaluate(() => resize())
      for (let cycle=0; cycle<5; cycle++) {
        await owner(page,input)
        await pauseGesture(page,input)
        await interruptions(page,input)
      }
      await rotate(page,input,width,height)
      console.log(width,height,'OK')
    }
    await deviceCheck(page,'rotation')
    await deviceCheck(page,'attack')
    await deviceCheck(page)
    console.log('Device check: failure and success OK')
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
}

run().catch(error => { console.error(error); process.exitCode=1 })
