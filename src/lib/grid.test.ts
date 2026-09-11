import { describe, expect, it } from 'vitest'
import type { Field, Rotation } from '../data/types'
import {
  ROTATIONS,
  cellCounts,
  cellsLostByResize,
  clampSize,
  clearVariety,
  emptyCells,
  emptyCount,
  fillRow,
  normalizeCells,
  displaySize,
  handlePlacement,
  nextRotation,
  normalizeRotation,
  plantingRowForTrack,
  resizeCells,
  rotationLabel,
  setCell,
  storedCoord,
} from './grid'

const field = (cells: (string | null)[][]): Field => ({
  id: 'f1',
  name: 'Övre åkern',
  rows: cells.length,
  cols: cells[0]?.length ?? 0,
  cells,
  rotation: 0,
  position: 0,
})

describe('emptyCells', () => {
  it('ger rätt storlek och bara tomma rutor', () => {
    const cells = emptyCells(2, 3)
    expect(cells).toEqual([
      [null, null, null],
      [null, null, null],
    ])
  })

  it('ger rader som inte delar referens', () => {
    const cells = emptyCells(2, 2)
    cells[0][0] = 'x'
    expect(cells[1][0]).toBeNull()
  })
})

describe('resizeCells', () => {
  const cells = [
    ['a', 'b'],
    ['c', 'd'],
  ]

  it('behåller det som ryms och fyller nytt med tomt', () => {
    expect(resizeCells(cells, 3, 3)).toEqual([
      ['a', 'b', null],
      ['c', 'd', null],
      [null, null, null],
    ])
  })

  it('klipper bort det som hamnar utanför', () => {
    expect(resizeCells(cells, 1, 1)).toEqual([['a']])
  })
})

describe('normalizeCells', () => {
  it('rättar upp skeva rutnät från databasen', () => {
    expect(normalizeCells([['a']], 2, 2)).toEqual([
      ['a', null],
      [null, null],
    ])
  })

  it('tål skräp istället för matris', () => {
    expect(normalizeCells(null, 1, 2)).toEqual([[null, null]])
    expect(normalizeCells('nej', 1, 2)).toEqual([[null, null]])
    expect(normalizeCells([['a', 7, {}]], 1, 3)).toEqual([['a', null, null]])
  })
})

describe('fillRow', () => {
  it('fyller hela raden och lämnar övriga rader orörda', () => {
    const f = field([
      ['a', 'a'],
      [null, 'b'],
    ])
    expect(fillRow(f, 1, 'c')).toEqual([
      ['a', 'a'],
      ['c', 'c'],
    ])
  })

  it('suddar raden med null', () => {
    const f = field([['a', 'a']])
    expect(fillRow(f, 0, null)).toEqual([[null, null]])
  })
})

describe('setCell', () => {
  it('ändrar bara den utpekade rutan', () => {
    const f = field([
      ['a', 'a'],
      ['a', 'a'],
    ])
    expect(setCell(f, 0, 1, 'b')).toEqual([
      ['a', 'b'],
      ['a', 'a'],
    ])
  })
})

describe('clearVariety', () => {
  it('tömmer bara rutorna för den sorten', () => {
    const f = field([
      ['a', 'b'],
      ['a', null],
    ])
    expect(clearVariety(f, 'a')).toEqual([
      [null, 'b'],
      [null, null],
    ])
  })
})

describe('cellCounts och emptyCount', () => {
  it('räknar rutor per sort', () => {
    const f = field([
      ['a', 'b', null],
      ['a', 'a', 'b'],
    ])
    expect(cellCounts(f).get('a')).toBe(3)
    expect(cellCounts(f).get('b')).toBe(2)
    expect(emptyCount(f)).toBe(1)
  })
})

describe('clampSize', () => {
  it('håller sig inom rimliga gränser', () => {
    expect(clampSize(0)).toBe(1)
    expect(clampSize(-5)).toBe(1)
    expect(clampSize(12)).toBe(12)
    expect(clampSize(99)).toBe(40)
    expect(clampSize(3.6)).toBe(4)
    expect(clampSize(Number.NaN)).toBe(1)
  })
})

describe('cellsLostByResize', () => {
  it('räknar bara ifyllda rutor som hamnar utanför', () => {
    const f = field([
      ['a', 'b'],
      ['c', null],
    ])
    expect(cellsLostByResize(f, 1, 2)).toBe(1)
    expect(cellsLostByResize(f, 2, 1)).toBe(1)
    expect(cellsLostByResize(f, 1, 1)).toBe(2)
    expect(cellsLostByResize(f, 2, 2)).toBe(0)
    expect(cellsLostByResize(f, 5, 5)).toBe(0)
  })
})

describe('vridning', () => {
  // 2 rader × 3 rutor, med unika markörer så att varje ruta går att följa.
  const f = (rotation: Rotation): Field => ({
    ...field([
      ['a', 'b', 'c'],
      ['d', 'e', 'f'],
    ]),
    rotation,
  })

  /** Ritar ut rutnätet så som skärmen skulle visa det. */
  const utritat = (fld: Field): string[][] => {
    const { rows, cols } = displaySize(fld)
    return Array.from({ length: rows }, (_, i) =>
      Array.from({ length: cols }, (_, j) => {
        const { row, col } = storedCoord(fld, i, j)
        return fld.cells[row][col] as string
      }),
    )
  }

  it('ovriden ritas rutnätet precis som det lagras', () => {
    expect(utritat(f(0))).toEqual([
      ['a', 'b', 'c'],
      ['d', 'e', 'f'],
    ])
  })

  it('ett kvarts varv medurs ställer första raden längst till höger', () => {
    // a b c        d a
    // d e f   →    e b
    //              f c
    expect(utritat(f(90))).toEqual([
      ['d', 'a'],
      ['e', 'b'],
      ['f', 'c'],
    ])
  })

  it('ett halvt varv vänder allt upp och ner', () => {
    expect(utritat(f(180))).toEqual([
      ['f', 'e', 'd'],
      ['c', 'b', 'a'],
    ])
  })

  it('tre kvarts varv är ett kvarts varv motsols', () => {
    expect(utritat(f(270))).toEqual([
      ['c', 'f'],
      ['b', 'e'],
      ['a', 'd'],
    ])
  })

  it('byter plats på höjd och bredd vid ett kvarts varv, men inte vid ett halvt', () => {
    expect(displaySize(f(0))).toEqual({ rows: 2, cols: 3 })
    expect(displaySize(f(90))).toEqual({ rows: 3, cols: 2 })
    expect(displaySize(f(180))).toEqual({ rows: 2, cols: 3 })
    expect(displaySize(f(270))).toEqual({ rows: 3, cols: 2 })
  })

  it('visar varje ruta exakt en gång, i alla lägen', () => {
    for (const rotation of ROTATIONS) {
      const fld = f(rotation)
      const { rows, cols } = displaySize(fld)
      const traffar = new Set<string>()
      for (let i = 0; i < rows; i += 1) {
        for (let j = 0; j < cols; j += 1) {
          const { row, col } = storedCoord(fld, i, j)
          expect(row, `rad utanför matrisen vid ${rotation}°`).toBeGreaterThanOrEqual(0)
          expect(row).toBeLessThan(fld.rows)
          expect(col, `kolumn utanför matrisen vid ${rotation}°`).toBeGreaterThanOrEqual(0)
          expect(col).toBeLessThan(fld.cols)
          traffar.add(`${row},${col}`)
        }
      }
      expect(traffar.size, `dubbletter eller tappade rutor vid ${rotation}°`).toBe(
        fld.rows * fld.cols,
      )
    }
  })

  it('fyra kvarts varv är tillbaka på ruta ett', () => {
    let rotation: Rotation = 0
    for (let i = 0; i < 4; i += 1) rotation = nextRotation(rotation)
    expect(rotation).toBe(0)
    expect(utritat(f(rotation))).toEqual(utritat(f(0)))
  })

  it('går igenom lägena i ordning', () => {
    expect([0, 90, 180, 270].map((r) => nextRotation(r as Rotation))).toEqual([90, 180, 270, 0])
  })

  it('flyttar radhandtagen när odlingsraderna byter riktning', () => {
    expect(handlePlacement(f(0))).toBe('left')
    expect(handlePlacement(f(90))).toBe('top')
    expect(handlePlacement(f(180))).toBe('left')
    expect(handlePlacement(f(270))).toBe('top')
  })

  it('låter varje handtag styra rätt odlingsrad i varje läge', () => {
    for (const rotation of ROTATIONS) {
      const fld = f(rotation)
      const { rows, cols } = displaySize(fld)
      const langsVanster = handlePlacement(fld) === 'left'

      // Ett handtag per spår: en per skärmrad när de sitter till vänster,
      // en per skärmkolumn när de sitter upptill.
      const antalHandtag = langsVanster ? rows : cols
      const styrda = Array.from({ length: antalHandtag }, (_, k) => plantingRowForTrack(fld, k))

      // Alla odlingsrader ska gå att nå, var och en från exakt ett handtag.
      expect(styrda.length, `fel antal handtag vid ${rotation}°`).toBe(fld.rows)
      expect([...styrda].sort(), `handtagen täcker inte raderna vid ${rotation}°`).toEqual([0, 1])

      // Och hela spåret handtaget sitter vid ska tillhöra just den odlingsraden,
      // annars fyller knappen något annat än den utger sig för.
      styrda.forEach((odlingsrad, k) => {
        const langdPaSparet = langsVanster ? cols : rows
        for (let n = 0; n < langdPaSparet; n += 1) {
          const { row } = langsVanster ? storedCoord(fld, k, n) : storedCoord(fld, n, k)
          expect(row, `handtag ${k + 1} pekar fel vid ${rotation}°`).toBe(odlingsrad)
        }
      })
    }
  })

  it('tål skräp i vridningen från databasen', () => {
    expect(normalizeRotation(90)).toBe(90)
    expect(normalizeRotation('180')).toBe(180)
    expect(normalizeRotation(45)).toBe(0)
    expect(normalizeRotation(null)).toBe(0)
    expect(normalizeRotation('nej')).toBe(0)
    expect(normalizeRotation(undefined)).toBe(0)
  })

  it('beskriver läget i ord', () => {
    expect(rotationLabel(0)).toBeNull()
    expect(rotationLabel(90)).toBe('vriden ett kvarts varv')
    expect(rotationLabel(180)).toBe('vriden ett halvt varv')
    expect(rotationLabel(270)).toBe('vriden tre kvarts varv')
  })
})
