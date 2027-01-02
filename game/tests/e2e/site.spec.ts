import { expect, test } from '@playwright/test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Both Studio and the Version 2 workflow run Playwright after building the release.
// Compare the deployed directory, including stale chunks and the service worker.
test('GitHub Pages matches this build byte for byte', () => {
  // Manual Studio rounds apply an uncommitted source proposal to a scratch checkout.
  test.skip(process.env.GITHUB_EVENT_NAME === 'workflow_dispatch' && existsSync('../proposal/files.json'), 'Unpublished Studio proposal')
  const dist = resolve('dist'), live = resolve('../play')
  const files = (root: string) => readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(f => f.isFile()).map(f => resolve(f.parentPath, f.name).slice(root.length + 1)).sort()
  const built = files(dist), published = files(live)
  const hint = 'Run npm run site in game/ and commit play/ alongside the source.'
  expect(published, hint).toEqual(built)
  const stale = built.filter(path => !readFileSync(resolve(dist, path)).equals(readFileSync(resolve(live, path))))
  expect(stale, hint).toEqual([])
})
