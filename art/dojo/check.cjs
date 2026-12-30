const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});try{
const p=await browser.newPage();await p.goto('file://'+__dirname+'/preview.html')
for(const [width,height] of [[844,390],[1280,720],[1024,768],[936,390],[740,360]]){
 await p.setViewportSize({width,height})
 for(const pos of [1,0.5,0]){
 await p.mouse.click(Math.min(width-1,pos*width),height*.4)
 const [bg,t,left,right,f]=await p.evaluate(()=>Array.from(document.images,s=>{if(!s.naturalWidth)throw Error('Missing layer');return s.getBoundingClientRect().toJSON()}))
 assert(bg.left<=0&&bg.top<=0&&bg.right>=width&&bg.bottom>=height)
 assert(f.left<=0&&f.right>=width&&f.bottom>=height)
 assert(Math.abs(f.top+f.height*34/212-height*.775)<1)
 assert(left.left<=0&&right.right>=width&&left.bottom>=f.top&&right.bottom>=f.top)
 assert(t.right>=width&&t.left+t.width*.78<width)
 await p.screenshot({path:'/tmp/dojo-'+width+'-'+pos+'.png'})
 }
 console.log(width,'ok')
}
}finally{await browser.close()}})()
