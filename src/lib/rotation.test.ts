import { describe, expect, it } from 'vitest'
import type { Family, Settings } from '../data/types'
import { inRotationOrder, overrideMap, responsibleFor, rotationFor } from './rotation'

const families: Family[] = [
  { id: 'a', name: 'Andersson', color: '#4f6b3a', position: 0 },
  { id: 'b', name: 'Berg', color: '#b06c2c', position: 1 },
  { id: 'c', name: 'Carlsson', color: '#7b4a78', position: 2 },
]

const settings: Settings = { anchorYear: 2026, anchorWeek: 10 }

const name = (f: Family | null) => f?.name ?? null

describe('rotationFor', () => {
  it('börjar med första familjen på ankarveckan', () => {
    expect(name(rotationFor({ year: 2026, week: 10 }, families, settings))).toBe('Andersson')
  })

  it('går vidare en familj per vecka och börjar om', () => {
    const got = [11, 12, 13, 14].map((week) =>
      name(rotationFor({ year: 2026, week }, families, settings)),
    )
    expect(got).toEqual(['Berg', 'Carlsson', 'Andersson', 'Berg'])
  })

  it('räknar bakåt för veckor före ankaret', () => {
    const got = [9, 8, 7].map((week) => name(rotationFor({ year: 2026, week }, families, settings)))
    expect(got).toEqual(['Carlsson', 'Berg', 'Andersson'])
  })

  it('fortsätter obrutet över ett 53-veckorsår', () => {
    // 2026 har 53 veckor. Vecka 53 2026 ligger 43 veckor efter ankaret
    // (43 mod 3 = 1), och vecka 1 2027 ligger veckan därpå.
    expect(name(rotationFor({ year: 2026, week: 53 }, families, settings))).toBe('Berg')
    expect(name(rotationFor({ year: 2027, week: 1 }, families, settings))).toBe('Carlsson')
  })

  it('följer position, inte ordningen i listan', () => {
    const shuffled = [families[2], families[0], families[1]]
    expect(name(rotationFor({ year: 2026, week: 11 }, shuffled, settings))).toBe('Berg')
  })

  it('ger null när inga familjer finns', () => {
    expect(rotationFor({ year: 2026, week: 10 }, [], settings)).toBeNull()
  })
})

describe('inRotationOrder', () => {
  it('sorterar på position och lämnar originallistan orörd', () => {
    const input = [families[1], families[2], families[0]]
    expect(inRotationOrder(input).map((f) => f.name)).toEqual(['Andersson', 'Berg', 'Carlsson'])
    expect(input[0].name).toBe('Berg')
  })
})

describe('responsibleFor', () => {
  it('följer turordningen när inget ändrats', () => {
    const result = responsibleFor({ year: 2026, week: 11 }, families, settings, overrideMap([]))
    expect(name(result.family)).toBe('Berg')
    expect(result.changed).toBe(false)
  })

  it('låter en manuell ändring gå före turordningen', () => {
    const overrides = overrideMap([{ year: 2026, week: 11, familyId: 'c' }])
    const result = responsibleFor({ year: 2026, week: 11 }, families, settings, overrides)
    expect(name(result.family)).toBe('Carlsson')
    expect(result.changed).toBe(true)
  })

  it('påverkar inte veckorna runt omkring', () => {
    const overrides = overrideMap([{ year: 2026, week: 11, familyId: 'c' }])
    expect(name(responsibleFor({ year: 2026, week: 10 }, families, settings, overrides).family)).toBe(
      'Andersson',
    )
    expect(name(responsibleFor({ year: 2026, week: 12 }, families, settings, overrides).family)).toBe(
      'Carlsson',
    )
  })

  it('skiljer "ingen ansvarig" från att inget val gjorts', () => {
    const overrides = overrideMap([{ year: 2026, week: 11, familyId: null }])
    const result = responsibleFor({ year: 2026, week: 11 }, families, settings, overrides)
    expect(result.family).toBeNull()
    expect(result.changed).toBe(true)
  })

  it('behandlar en ändring som pekar på en borttagen familj som ingen ansvarig', () => {
    const overrides = overrideMap([{ year: 2026, week: 11, familyId: 'borttagen' }])
    const result = responsibleFor({ year: 2026, week: 11 }, families, settings, overrides)
    expect(result.family).toBeNull()
    expect(result.changed).toBe(true)
  })
})
