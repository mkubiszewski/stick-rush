import { createReadStream, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, extname, relative, resolve } from 'node:path'
import type { Plugin } from 'vite'

const root = resolve(import.meta.dirname, '../..')
const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' }

/** The files of the first release, exactly as its own offline list names them. Nothing else can slip into a build. */
export function classicFiles(): string[] {
  const list = /const assets = \[([\s\S]*?)\]/.exec(readFileSync(resolve(root, 'sw.js'), 'utf8'))?.[1]
  if (!list) throw new Error('release: the offline list in sw.js changed shape')
  return ['index.html', 'sw.js', ...[...list.matchAll(/'([^']+)'/g)].map((m) => m[1]!).filter((f) => f !== './')]
}
/** Ships the first release under `classic/`, untouched, and writes the offline list of the new one. */
export function release(): Plugin {
  let out = ''
  return {
    name: 'release',
    configResolved(c) { out = resolve(c.root, c.build.outDir) },
    configureServer(server) {
      const files = new Set(classicFiles())
      server.middlewares.use('/classic', (req, res, next) => {
        const f = (req.url ?? '/').split('?')[0]!.slice(1) || 'index.html'
        if (!files.has(f)) return next()
        res.setHeader('Content-Type', types[extname(f)] ?? 'application/octet-stream'); createReadStream(resolve(root, f)).pipe(res)
      })
    },
    closeBundle() {
      if (!existsSync(out)) return
      for (const f of classicFiles()) { const to = resolve(out, 'classic', f); mkdirSync(dirname(to), { recursive: true }); cpSync(resolve(root, f), to) }
      const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = resolve(d, n); return statSync(p).isDirectory() ? walk(p) : [relative(out, p)] })
      const files = walk(out).filter((f) => !f.startsWith('classic/') && f !== 'sw.js' && !f.endsWith('.map')), hash = createHash('sha256')
      for (const f of files) hash.update(f).update(readFileSync(resolve(out, f)))
      const late = (f: string) => /^assets\/(fighter-\w+-\d\.webp|audio\/(tale-|w-))/.test(f), list = files.filter((f) => f !== 'index.html')
      const template = readFileSync(resolve(import.meta.dirname, 'sw.template.js'), 'utf8')
      writeFileSync(resolve(out, 'sw.js'), template.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('[/* files */]', JSON.stringify(['./', ...list.filter((f) => !late(f))])).replace('[/* later */]', JSON.stringify(list.filter(late))))
    },
  }
}
