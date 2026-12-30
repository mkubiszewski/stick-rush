import { expect, it } from 'vitest'
import { createSimulation } from '../src/sim/adapter'
import { hasArt } from '../src/ui/card-art'

it('every card has its own drawing', () => { expect(createSimulation().cards.map((c) => c.name).filter((n) => !hasArt(n))).toEqual([]) })
