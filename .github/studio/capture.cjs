const { createRequire } = require('node:module')
const { chromium } = createRequire(process.cwd() + '/game/package.json')('@playwright/test')
const { mkdirSync } = require('node:fs')
const { spawn } = require('node:child_process')
const args = ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
async function run() {
  const server = spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{cwd:'game',stdio:'inherit'})
  let browser
  try {
    const url = 'http://127.0.0.1:4173/?probe'
    for(let i=0;i<80;i++) {
      if(server.exitCode!==null) throw Error('Preview exited')
      if(await fetch(url).then(r=>r.ok,()=>false)) break
      await new Promise(resolve=>setTimeout(resolve,250))
    }
    mkdirSync('evidence',{recursive:true})
    browser = await chromium.launch({args,executablePath:process.env.LOCAL_CHROMIUM || undefined})
    const page = await browser.newPage({recordVideo:{dir:'evidence',size:{width:844,height:390}},viewport:{width:844,height:390},hasTouch:true,isMobile:true,locale:'pl-PL'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const shot = name=>page.screenshot({path:'evidence/'+name+'.png'})
    const tap = name=>page.getByRole('button',{name}).tap()
    await page.goto(url)
    await page.waitForSelector('body[data-ready]',{timeout:45000})
    await shot('menu')
    await tap(/^Walcz/)
    await shot('setup')
    await tap(/^Do walki/)
    await page.waitForFunction(()=>window.game.peek().state?.phase==='fight',null,{timeout:45000})
    await page.keyboard.down('KeyD')
    await page.waitForTimeout(300)
    await shot('stride')
    await page.keyboard.up('KeyD')
    await page.keyboard.press('KeyJ')
    await shot('fight')
    await page.close()
    if(errors.length) throw Error(errors.join('\n'))
  } finally {server.kill(); await browser?.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
