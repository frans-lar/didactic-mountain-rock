import { describe, expect, it } from 'vitest'
import { HOLIDAYS, holidayFor, imageCandidates } from './holidays'

const den = (month: number, day: number, year = 2026) => new Date(year, month - 1, day)
const namn = (d: Date) => holidayFor(d)?.id ?? null

describe('holidayFor', () => {
  it('känner igen jul', () => {
    expect(namn(den(12, 20))).toBe('jul')
    expect(namn(den(12, 24))).toBe('jul')
  })

  it('följer med över årsskiftet', () => {
    expect(namn(den(12, 31))).toBe('jul')
    expect(namn(den(1, 1, 2027))).toBe('jul')
    expect(namn(den(1, 6, 2027))).toBe('jul')
  })

  it('släpper julen när den är över', () => {
    expect(namn(den(1, 7, 2027))).toBeNull()
    expect(namn(den(2, 1, 2027))).toBeNull()
  })

  it('tar lucia före jul, eftersom lucia står först', () => {
    expect(namn(den(12, 13))).toBe('lucia')
    expect(namn(den(12, 14))).toBe('lucia')
    expect(namn(den(12, 15))).toBe('jul')
  })

  it('känner igen midsommar', () => {
    expect(namn(den(6, 19))).toBe('midsommar')
    expect(namn(den(6, 26))).toBe('midsommar')
    expect(namn(den(6, 28))).toBeNull()
  })

  it('ger null en helt vanlig dag', () => {
    expect(namn(den(3, 14))).toBeNull()
    expect(namn(den(9, 1))).toBeNull()
    expect(namn(den(11, 30))).toBeNull()
  })

  it('tar med en hälsning', () => {
    expect(holidayFor(den(12, 24))?.greeting).toBe('God jul!')
    expect(holidayFor(den(12, 13))?.greeting).toBe('Glad Lucia!')
  })

  it('går att ge en egen lista', () => {
    const egna = [{ id: 'test', greeting: 'Hej!', from: [5, 1] as [number, number], to: [5, 2] as [number, number] }]
    expect(holidayFor(den(5, 1), egna)?.id).toBe('test')
    expect(holidayFor(den(5, 3), egna)).toBeNull()
  })

  it('varje dag på året ger högst en högtid, och ingen krasch', () => {
    for (let m = 1; m <= 12; m += 1) {
      for (let d = 1; d <= 31; d += 1) {
        const datum = den(m, d)
        if (datum.getMonth() + 1 !== m) continue // hoppa över 31 februari och liknande
        const träffar = HOLIDAYS.filter((h) => holidayFor(datum, [h]) !== null)
        expect(träffar.length, `${m}/${d} matchade ${träffar.map((t) => t.id).join(', ')}`)
          .toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('imageCandidates', () => {
  it('provar högtidens bild först, sedan den vanliga', () => {
    expect(imageCandidates(den(12, 24))).toEqual([
      'jul.jpg', 'jul.png', 'jul.webp',
      'vastergarden.jpg', 'vastergarden.png', 'vastergarden.webp',
    ])
  })

  it('provar bara den vanliga en vanlig dag', () => {
    expect(imageCandidates(den(3, 14))).toEqual([
      'vastergarden.jpg', 'vastergarden.png', 'vastergarden.webp',
    ])
  })
})
