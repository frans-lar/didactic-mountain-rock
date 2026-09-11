import { describe, expect, it } from 'vitest'
import type { Field } from '../data/types'
import {
  cellCounts,
  cellsLostByResize,
  clampSize,
  clearVariety,
  emptyCells,
  emptyCount,
  fillRow,
  normalizeCells,
  resizeCells,
  setCell,
} from './grid'

const field = (cells: (string | null)[][]): Field => ({
  id: 'f1',
  name: 'Övre åkern',
  rows: cells.length,
  cols: cells[0]?.length ?? 0,
  cells,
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
