import type { ArenaMap } from './types'

const S = 0, O = 1, B = 2
const screen = (x: number): ArenaMap['solids'] => [0, 1].map((i) => [x, 420 + i * 70, 16, 70, B])

/**
 * Arenas added by the new version. They are appended after the legacy list, so legacy indexes never move.
 * Taras Wiatru is the reference arena: a solid terrace over a drop, three eaves, two rings,
 * and two paper screens that a flying body tears through. Nothing underfoot ever gives way.
 */
export const newArenas: ArenaMap[] = [
  {
    name: 'Taras Wiatru', theme: 0, decor: 'terrace', level: 1,
    spawn: [[330, 540], [950, 540], [520, 540], [760, 540]],
    hooks: [[430, 262], [850, 262]],
    solids: [
      [110, 560, 1060, 170, S],
      [190, 418, 190, 16, O], [900, 418, 190, 16, O], [540, 330, 200, 16, O],
      ...screen(470), ...screen(794),
    ],
  },
]
