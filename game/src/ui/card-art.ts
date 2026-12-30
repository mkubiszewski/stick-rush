/** Drawings on the cards: flat colour under one ink line, 64-unit grid, same palette as the arenas. */
const INK = '#1a1226', RED = '#c9382b', GOLD = '#e0a33a', BLUE = '#4f8fc0', TEAL = '#3f8f8a', PAPER = '#fff6e0', WOOD = '#8a5a3c', SMOKE = '#a99fb8', GREEN = '#6f9a4e', SKIN = '#dba07a', NIGHT = '#4a3a66'
const p = (fill: string, d: string, w = 3): string => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const l = (d: string, color = INK, w = 3): string => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const o = (fill: string, x: number, y: number, r: number, w = 3): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`
const dot = (x: number, y: number, r = 2.4, c = INK): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const fist = (x: number, y: number, k = 1): string => `<g transform="translate(${x} ${y}) scale(${k})">${p(SKIN, 'M-13 -8 C-13 -15 -5 -16 -4 -11 C-3 -17 6 -17 6 -11 C8 -15 15 -13 14 -7 L14 4 C13 12 6 15 -2 14 C-10 14 -14 9 -14 2 Z')}${l('M-4 -10 V-2 M5 -10 V-2 M-14 2 C-9 -2 -3 0 -1 4')}</g>`
const burst = (x: number, y: number, r: number, c = GOLD): string => p(c, Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, k = i % 2 ? r * 0.52 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}` }).join(' ') + ' Z')
const shot = (x: number, y: number, c = GOLD): string => p(c, `M${x - 9} ${y - 5} H${x + 3} C${x + 8} ${y - 4} ${x + 11} ${y} ${x + 11} ${y} C${x + 11} ${y} ${x + 8} ${y + 4} ${x + 3} ${y + 5} H${x - 9} Z`)

const art: Record<string, string> = {
  'Twardziel': p(BLUE, 'M32 6 C40 12 49 13 56 13 C56 36 48 50 32 59 C16 50 8 36 8 13 C15 13 24 12 32 6 Z') + p(PAPER, 'M32 14 C38 18 44 19 49 19 C48 36 42 46 32 52 Z') + l('M32 14 V52'),
  'Mikrus': p(SMOKE, 'M12 44 C12 28 26 22 38 28 C48 31 56 40 57 45 C54 49 46 50 38 50 H18 C14 50 12 48 12 44 Z') + o(SKIN, 33, 24, 8) + l('M13 45 C4 44 4 34 10 32') + dot(46, 38) + dot(57, 45, 3, RED) + l('M20 50 V54 M38 50 V54'),
  'Wampir': p(NIGHT, 'M32 24 L27 16 L24 25 C16 14 8 16 4 20 C10 24 10 32 12 38 C17 34 21 36 23 42 C27 40 30 44 32 52 C34 44 37 40 41 42 C43 36 47 34 52 38 C54 32 54 24 60 20 C56 16 48 14 40 25 L37 16 Z') + dot(28, 29, 2.2, RED) + dot(36, 29, 2.2, RED) + p(PAPER, 'M29 34 L30.5 39 L32 34 Z M32 34 L33.5 39 L35 34 Z', 1.6),
  'Kangur': p(GOLD, 'M40 10 C46 8 53 12 54 17 C52 21 46 21 43 20 C44 30 42 40 34 45 L46 50 V55 H26 C20 50 18 44 20 38 C14 46 10 52 4 53 C10 46 13 36 20 30 C28 24 36 24 38 18 Z') + l('M40 11 L36 4 M44 9 L42 3') + dot(48, 15) + l('M34 28 L42 32') + l('M10 60 H26 M34 60 H54', RED),
  'Sprinter': p(RED, 'M10 24 L28 18 C32 28 40 32 52 34 C58 36 59 42 58 46 H14 C10 40 9 32 10 24 Z') + p(PAPER, 'M12 46 H58 C58 51 55 53 51 53 H18 C13 53 11 50 12 46 Z') + l('M30 28 L36 23 M36 32 L42 27', PAPER) + l('M2 26 H6 M1 35 H7 M2 44 H8'),
  'Ciężka ręka': burst(38, 28, 25) + fist(33, 33, 1.35),
  'Rykoszet': l('M6 52 L24 20 L38 46', INK, 2.6) + l('M4 57 H58 M10 12 H38', WOOD, 5) + burst(24, 17, 9, PAPER) + burst(38, 50, 9, PAPER) + `<g transform="rotate(-52 50 26)">${shot(50, 26, RED)}</g>`,
  'Dwa w cenie jednego': shot(38, 20) + shot(44, 42, RED) + l('M6 16 H20 M10 24 H22 M10 38 H26 M14 46 H28'),
  'Gruby kaliber': o(NIGHT, 30, 36, 21) + l('M18 30 C20 24 25 21 30 21', PAPER, 4) + p(WOOD, 'M42 14 L50 22 L45 27 L37 19 Z') + l('M46 17 C50 10 55 14 59 8', GOLD, 4),
  'Głębokie kieszenie': p(WOOD, 'M14 24 C14 12 50 12 50 24 L54 52 C54 57 50 58 46 58 H18 C14 58 10 57 10 52 Z') + p(GOLD, 'M18 36 H46 V52 H18 Z') + l('M18 42 H46 M32 40 V46') + l('M24 15 C24 5 40 5 40 15'),
  'Szybki palec': p(GOLD, 'M36 4 L14 34 H28 L22 60 L50 26 H35 Z') + l('M8 14 H18 M4 24 H12 M46 44 H56 M42 53 H50'),
  'Wybuchowy charakter': burst(40, 24, 21, RED) + burst(40, 24, 11, GOLD) + `<g transform="rotate(-40 18 46)">${shot(18, 46, SMOKE)}</g>`,
  'Samonaprowadzanie': o(PAPER, 42, 22, 17) + o(RED, 42, 22, 9) + dot(42, 22, 3, PAPER) + l('M42 1 V9 M63 22 H55 M42 43 V35 M21 22 H29') + l('M4 40 C12 60 30 60 32 42', INK, 2.6) + l('M26 46 L32 40 L37 47'),
  'Jeżozwierz': p(NIGHT, 'M6 46 L10 34 L6 26 L17 26 L16 14 L27 20 L32 8 L38 20 L48 16 L46 28 C54 32 59 40 60 46 C54 52 44 54 34 54 H14 C9 54 6 50 6 46 Z') + p(SKIN, 'M40 34 C50 34 58 40 60 46 C54 52 46 53 40 52 C35 46 36 38 40 34 Z') + dot(49, 42) + dot(60, 46, 3) + l('M20 54 V58 M36 54 V58'),
  'Druga szansa': p(PAPER, 'M30 36 C18 20 6 22 3 28 C8 30 8 34 12 36 C12 41 17 42 19 46 C24 48 28 46 30 44 Z M34 36 C46 20 58 22 61 28 C56 30 56 34 52 36 C52 41 47 42 45 46 C40 48 36 46 34 44 Z') + p(RED, 'M32 58 C22 50 18 44 20 38 C23 33 30 34 32 40 C34 34 41 33 44 38 C46 44 42 50 32 58 Z') + `<ellipse cx="32" cy="14" rx="14" ry="5" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="32" cy="14" rx="14" ry="5" fill="none" stroke="${GOLD}" stroke-width="3.4"/>`,
  'Regeneracja': l('M30 60 C31 48 32 38 34 26') + p(GREEN, 'M34 28 C28 18 32 8 44 4 C50 16 46 26 34 28 Z') + p(GREEN, 'M32 42 C20 42 12 34 10 24 C22 22 32 30 32 42 Z') + p(GREEN, 'M31 52 C36 42 46 38 56 42 C52 52 42 56 31 52 Z') + l('M34 27 L41 13 M31 41 L18 29 M33 51 L48 45', INK, 2),
  'Zbrojownia': p(WOOD, 'M8 28 H56 V56 H8 Z') + p(GOLD, 'M6 22 H58 V32 H6 Z') + l('M20 32 V56 M44 32 V56') + p(SMOKE, 'M26 22 L46 2 L52 8 L34 22 Z') + p(PAPER, 'M27 38 H37 V47 H27 Z'),
  'Kurnik': p(PAPER, 'M14 30 C10 24 8 18 10 14 C18 18 24 26 34 26 C36 18 38 12 44 12 C51 12 53 18 52 24 C52 40 44 50 32 50 C20 50 13 42 14 30 Z') + p(RED, 'M38 12 C38 5 43 6 44 9 C46 4 51 7 49 13 C46 11 42 11 38 12 Z') + p(GOLD, 'M52 19 L61 22 L52 26 Z') + dot(46, 19) + l('M26 50 V59 H32 M36 50 V59 H42') + l('M22 34 C26 40 32 40 36 34'),
  'Lotnia': p(RED, 'M4 26 C10 4 54 4 60 26 C54 21 48 21 42 26 C38 21 26 21 22 26 C16 21 10 21 4 26 Z') + p(GOLD, 'M22 26 C24 14 28 8 32 8 C36 8 40 14 42 26 C38 21 26 21 22 26 Z') + l('M5 26 L30 48 M22 26 L31 48 M42 26 L33 48 M59 26 L34 48', INK, 2) + o(SKIN, 32, 48, 5) + l('M32 53 V60'),
  'Taran': p(PAPER, 'M20 20 C28 12 40 14 46 22 C52 32 54 42 50 48 C46 54 38 54 34 48 C26 44 18 34 20 20 Z') + p(GOLD, 'M30 18 C16 8 4 18 8 32 C11 40 22 40 23 32 C24 27 18 25 16 29 C12 22 20 17 28 24 Z') + dot(40, 30) + l('M44 48 H49') + l('M54 16 H62 M56 26 H63', RED),
  'Zimne dłonie': l('M32 3 V61 M7 17 L57 47 M57 17 L7 47', BLUE, 5) + l('M25 8 L32 14 L39 8 M25 56 L32 50 L39 56 M8 26 L16 23 L15 14 M56 38 L48 41 L49 50 M56 26 L48 23 L49 14 M8 38 L16 41 L15 50', BLUE, 4) + fist(32, 32, 0.95),
  'Długie łapy': p(RED, 'M2 40 L6 26 C18 28 30 26 40 21 L46 32 C34 40 18 44 2 40 Z') + p(PAPER, 'M36 22 L43 19 L49 31 L42 35 Z') + fist(52, 23, 0.8) + l('M8 54 H54 M46 48 L54 54 L46 60', INK, 3),
  'Pożegnalny prezent': burst(32, 18, 16) + p(TEAL, 'M10 32 H54 V58 H10 Z') + p(TEAL, 'M7 24 H57 V34 H7 Z') + p(RED, 'M27 24 H37 V58 H27 Z') + p(RED, 'M32 24 C22 24 16 18 20 13 C25 9 31 16 32 24 C33 16 39 9 44 13 C48 18 42 24 32 24 Z'),
  'Klątwa mydła': p(TEAL, 'M8 36 C8 28 14 26 20 26 H46 C54 26 57 31 57 37 V44 C57 52 50 54 44 54 H20 C12 54 8 50 8 44 Z') + p(PAPER, 'M18 32 H46 C50 32 50 40 46 40 H18 C14 40 14 32 18 32 Z', 2.4) + o('#d6eef2', 20, 15, 7, 2.6) + o('#d6eef2', 36, 10, 5, 2.6) + o('#d6eef2', 49, 16, 6, 2.6) + l('M17 13 C18 11 19 11 20 11', PAPER, 2),
}
export const hasArt = (name: string): boolean => name in art
export const cardArt = (name: string): string => `<svg viewBox="0 0 64 64" aria-hidden="true">${art[name] ?? ''}</svg>`
