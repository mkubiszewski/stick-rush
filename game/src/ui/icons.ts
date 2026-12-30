/** Brush icons in one 48-unit grid. */
const i = (d: string, extra = ''): string => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>${extra}</svg>`
export const icons = {
  hit: i('M14 22c0-4 5-5 6-1 0-6 7-6 7 0 1-5 7-4 7 1 2-2 6-1 6 3v6c0 6-5 9-12 9s-12-3-13-9l-4-6c-1-3 1-5 3-3Z', '<path d="M20 21v5M27 21v5M34 22v4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
  heavy: i('M8 32c9 5 15 3 19-3l12-17M39 12l-9 1M39 12l1 9M9 40h30'),
  jump: i('M24 38V12M13 22l11-11 11 11M14 42h20'),
  guard: i('M24 7c5 4 10 5 15 5 0 14-5 23-15 29C14 35 9 26 9 12c5 0 10-1 15-5ZM24 14v20'),
  scarf: i('M7 15c9-8 14 7 22 1s9-6 12-3M7 15c4 4 5 9 3 16M10 31c7-6 12 5 19 0s8-5 12-2M41 13c2 5 2 11 0 16'),
  fury: i('M25 6c2 9 12 12 12 23 0 8-6 13-13 13S11 37 11 29c0-6 4-9 6-13 2 3 3 4 4 7 3-5 5-10 4-17Z'),
  pause: i('M17 11v26M31 11v26'),
  back: i('M28 10 14 24l14 14'),
}
