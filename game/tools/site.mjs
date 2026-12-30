// Puts the finished build into play/, the folder the site serves. Run as `npm run site`, then commit play/.
import { cpSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const from = resolve(import.meta.dirname, '../dist'), to = resolve(import.meta.dirname, '../../play')
rmSync(to, { recursive: true, force: true }); cpSync(from, to, { recursive: true })
