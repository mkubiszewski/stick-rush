import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { files, root, rules, swap } from './legacy-sim.ts'

/**
 * Serves the campaign as `virtual:legacy-story`: the same rules as the matches plus the scenario engine, every chapter
 * and, when a page asks for it, the chapters' own scenery. The scenery draws on a canvas-shaped object handed in by
 * the renderer, so nothing here knows about the screen. The chunk is loaded only when the campaign is opened.
 */
const id = 'virtual:legacy-story', wordsId = 'virtual:legacy-story-en'
const read = (f: string): string => readFileSync(resolve(root, f), 'utf8')
const tales = (): string[] => readdirSync(resolve(root, 'tale')).filter((f) => /^[a-z]+\d+\.js$/.test(f)).map((f) => f.slice(0, -3)).sort()
const logic = ['saga-cast.js', 'saga-minds.js', 'saga-toys.js', 'saga.js', 'tale/dream.js']
const scenery = ['look.js', 'brawl-pose.js', 'figure.js', 'saga-paint.js', 'saga-props.js', 'saga-life.js', 'saga-view.js', 'tale/dream-view.js']

function engine(): string {
  let code = read('saga.js')
  // Chapters name a walker by kind as often as they pass the body.
  code = swap(code, ' walk(p,x,v,f){if(p)p.go=', " walk(p,x,v,f){if(typeof p==='string')p=t.who(p);if(p)p.go=")
  // A launch written by a chapter owns the body for a moment; the new controller would steer out of it at once.
  return swap(code, 'push(p,vx,vy=0){if(!p)return;p.vx=vx;if(vy){', 'push(p,vx,vy=0){if(!p)return;p.vx=vx;if(vy){p.own=0;if(abs(vx)>3)p.shove=t.s.time+14;')
}
/** The opening: the crew still takes the road apart, but only out of sight. No floor leaves from under a player. */
function opening(): string {
  let code = read('tale/ch1.js')
  const crew = ' lift(t,Math.min(to,g.edge+(d>900?v*2.4:d>560?v*1.4:d<150?v*.45:v)))\n if(t.time%50===0&&d<700)'
  code = swap(code, crew, ' lift(t,Math.max(g.edge,Math.min(to,g.edge+v*2.4,...t.all.map(p=>p.x-1100))))\n if(t.time%50===0&&d<1400)')
  code = swap(code, 't.g.edge=Math.max(t.g.edge||0,1120);', '')
  code = swap(code, 't.g.edge=Math.max(t.g.edge||0,3200);', '')
  code = swap(code, 'set(t){gone(t,640);t.g.bare=1', 'set(t){gone(t,640,1);t.g.bare=1')
  code = swap(code, 'set(t){gone(t,800);', 'set(t){gone(t,800,1);')
  code = swap(code, "t.push(p,8.6,-9.5)", "t.push(p,5.2,-9.5)")
  return swap(code, "t.hide(6);t.emit('plank',1040,600,{n:6});b.m=0", 'b.m=0')
}
function paint(): string {
  // A soft light is the most common stroke of all; the renderer has one ready instead of a picture for every colour.
  return swap(read('saga-paint.js'), ' function soft(g,x,y,rx,ry,c,a=1){', ' function soft(g,x,y,rx,ry,c,a=1){if(g.soft)return g.soft(x,y,rx,ry,c,a);')
}
/** The scenery drew a whole old screen; the new one asks it for the parts it still paints. */
function view(): string {
  return swap(read('saga-view.js'), ' return {voice,head,', ' return {screen(c,w,h,ticks,s){g=c;W=w;H=h;t=ticks;v=tools();own(s).screen?.(v,s,s.saga.b)},bars:s=>!own(s).nobars?.(s,s.saga.b),mouthAt(s,who,by){const p=speaker(s,who,by);if(p)return [p.x,p.y-p.h-34];const o=s.saga.props.find(o=>o.who===who);return o?[o.x,o.y-(o.high??60)-30]:null},voice,head,')
}
/** Passers-by are the new figures as well. */
const people = 'Figure.paint = (old => (g, q, o) => g.soft ? page.figure(g, q, o) : old(g, q, o))(Figure.paint);'
/** Three chapters read their own picture back from the canvas. The new picture never leaves the graphics card, so they say what they want instead. */
const asks: Record<string, (code: string) => string> = {
  // Weak eyes: the far world goes soft.
  'tale/ch5-view.js': (code) => swap(code, ' if(k<=.02)return\n', ' v.g.fog=min(1,k);return\n'),
  // The finished picture turns over like a pancake.
  'tale/s3-view.js': (code) => swap(code, 'if(x===1&&y===1)return\n', 'g.turn.x=x;g.turn.y=y;return\n'),
  // A night with holes in it: darkness on its own layer, rubbed out where light falls.
  'tale/s4-view.js': (code) => swap(swap(swap(swap(code, "const {g}=v,c=g.canvas,keep=night.c||=document.createElement('canvas'),z=.5,w=Math.ceil(c.width*z),h=Math.ceil(c.height*z);if(keep.width!==w||keep.height!==h){keep.width=w;keep.height=h}", 'const {g}=v;'),
    "const q=keep.getContext('2d'),m=g.getTransform();q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);", 'const q=g.to(4);q.save();q.setTransform(1,0,0,1,0,0);'),
    "q.fillRect(0,0,w,h);q.setTransform(m.a*z,m.b*z,m.c*z,m.d*z,m.e*z,m.f*z);q.globalCompositeOperation='destination-out'", "q.fillRect(0,0,v.W,v.H);q.restore();q.globalCompositeOperation='destination-out'"),
    ' g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(keep,0,0,c.width,c.height);g.restore()', " g.globalCompositeOperation='source-over';g.to(5)"),
}
function views(): string {
  return tales().map((k) => {
    const f = `tale/${k}-view.js`
    return existsSync(resolve(root, f)) ? `/* ${k} */{${asks[f]?.(read(f)) ?? read(f)}\n}` : ''
  }).join('\n')
}
function wrap(): string {
  return `export function createStory(Math, mover, extraMaps = [], page = null) {
${rules()}
${logic.map((f) => (f === 'saga.js' ? engine() : read(f))).join('\n')}
${tales().map((k) => `{${k === 'ch1' ? opening() : read(`tale/${k}.js`)}\n}`).join('\n')}
let scene = null;
if (page) {
  const Math = globalThis.Math, { document, Lang, BrawlView } = page;
${scenery.map((f) => (f === 'saga-paint.js' ? paint() : f === 'saga-view.js' ? view() : f === 'figure.js' ? read(f) + people : read(f))).join('\n')}
${views()}
${read('saga-after.js').replace(/^'use strict'\n/, '')}
  scene = { World, Props, Life, SagaView };
}
return { Arenas, Gear, Brawl, Bot, Saga, SagaCast, scene };
}`
}
/** The dictionary of the first release with the page-watching half left asleep. */
function words(): string {
  const list = ['lang-en.js', ...tales().map((k) => `tale/${k}-en.js`)].filter((f) => existsSync(resolve(root, f)))
  return `export function createWords() {
const location = { search: '?lang=en', href: 'http://local/' }, navigator = { language: 'en' }, localStorage = {}, document = undefined;
${read('lang.js')}
${list.map(read).join('\n')}
${/Lang\.add\(String\.raw`[\s\S]*?`\)/.exec(read('saga-after.js'))?.[0] ?? ''}
return Lang;
}`
}
export function legacyStory(): Plugin {
  return {
    name: 'legacy-story',
    resolveId: (q) => (q === id || q === wordsId ? '\0' + q : null),
    load(q) {
      if (q === '\0' + wordsId) return words()
      if (q !== '\0' + id) return null
      for (const f of [...files, ...logic, ...scenery, 'saga-after.js', ...tales().flatMap((k) => [`tale/${k}.js`, `tale/${k}-view.js`])]) if (existsSync(resolve(root, f))) this.addWatchFile(resolve(root, f))
      return wrap()
    },
  }
}
