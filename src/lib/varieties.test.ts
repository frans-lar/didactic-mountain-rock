import { describe, expect, it } from 'vitest'
import type { VarietyType, Variety } from '../data/types'
import { fieldsUsingType, inCatalogueOrder, plantingsOnField, unplantedTypes } from './varieties'

const types: VarietyType[] = [
  { id: 't1', name: 'Snöboll', color: '#4f6b3a', note: '', position: 0 },
  { id: 't2', name: 'King Edward', color: '#a04c24', note: 'mjölig', position: 1 },
  { id: 't3', name: 'Amandine', color: '#2f6069', note: '', position: 2 },
]

const varieties: Variety[] = [
  { id: 'p1', fieldId: 'f1', typeId: 't2', plantedOn: '2026-05-20', note: '' },
  { id: 'p2', fieldId: 'f1', typeId: 't1', plantedOn: '2026-05-12', note: 'från Ekgården' },
  { id: 'p3', fieldId: 'f2', typeId: 't1', plantedOn: null, note: '' },
]

describe('plantingsOnField', () => {
  it('tar med sortens namn och färg', () => {
    const [first] = plantingsOnField('f1', varieties, types)
    expect(first.name).toBe('King Edward')
    expect(first.color).toBe('#a04c24')
    expect(first.plantedOn).toBe('2026-05-20')
  })

  it('behåller planteringens eget id, eftersom rutorna pekar på det', () => {
    expect(plantingsOnField('f2', varieties, types).map((p) => p.id)).toEqual(['p3'])
  })

  it('sorterar på namn', () => {
    expect(plantingsOnField('f1', varieties, types).map((p) => p.name)).toEqual([
      'King Edward',
      'Snöboll',
    ])
  })

  it('tar bara med planteringar på den åkern', () => {
    expect(plantingsOnField('f2', varieties, types)).toHaveLength(1)
    expect(plantingsOnField('okänd', varieties, types)).toEqual([])
  })

  it('hoppar över planteringar vars sort inte finns kvar', () => {
    const trasig = [...varieties, { id: 'p9', fieldId: 'f1', typeId: 'borta', plantedOn: null, note: '' }]
    expect(plantingsOnField('f1', trasig, types).map((p) => p.id)).toEqual(['p1', 'p2'])
  })

  it('håller isär samma sort på två åkrar', () => {
    const f1 = plantingsOnField('f1', varieties, types).find((p) => p.typeId === 't1')
    const f2 = plantingsOnField('f2', varieties, types).find((p) => p.typeId === 't1')
    expect(f1?.id).not.toBe(f2?.id)
    expect(f1?.plantedOn).toBe('2026-05-12')
    expect(f2?.plantedOn).toBeNull()
    expect(f1?.color).toBe(f2?.color)
  })
})

describe('inCatalogueOrder', () => {
  it('sorterar på position och lämnar originallistan orörd', () => {
    const blandad = [types[2], types[0], types[1]]
    expect(inCatalogueOrder(blandad).map((t) => t.name)).toEqual([
      'Snöboll',
      'King Edward',
      'Amandine',
    ])
    expect(blandad[0].name).toBe('Amandine')
  })
})

describe('unplantedTypes', () => {
  it('ger sorterna som inte redan står på åkern', () => {
    const plantings = plantingsOnField('f1', varieties, types)
    expect(unplantedTypes(types, plantings).map((t) => t.name)).toEqual(['Amandine'])
  })

  it('ger hela katalogen för en tom åker', () => {
    expect(unplantedTypes(types, []).map((t) => t.name)).toEqual([
      'Snöboll',
      'King Edward',
      'Amandine',
    ])
  })
})

describe('fieldsUsingType', () => {
  it('räknar upp åkrarna där sorten står, utan dubbletter', () => {
    expect(fieldsUsingType('t1', varieties).sort()).toEqual(['f1', 'f2'])
    expect(fieldsUsingType('t2', varieties)).toEqual(['f1'])
    expect(fieldsUsingType('t3', varieties)).toEqual([])
  })
})
