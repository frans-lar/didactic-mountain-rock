import { describe, expect, it } from 'vitest'
import { easterSunday, greetingFor, holidayFor, holidaysIn, imageCandidates } from './holidays'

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
    expect(namn(den(12, 10))).toBe('jul')
    expect(namn(den(12, 11))).toBe('lucia')
    expect(namn(den(12, 15))).toBe('lucia')
    expect(namn(den(12, 16))).toBe('jul')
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

  it('bara lucia och jul överlappar, och ingen dag kraschar', () => {
    for (let m = 1; m <= 12; m += 1) {
      for (let d = 1; d <= 31; d += 1) {
        const datum = den(m, d)
        if (datum.getMonth() + 1 !== m) continue // hoppa över 31 februari och liknande
        const träffar = holidaysIn(2026).filter((h) => holidayFor(datum, [h]) !== null)
        const ids = träffar.map((t) => t.id)
        const underLucia = m === 12 && d >= 11 && d <= 15
        if (underLucia) expect(ids).toEqual(['lucia', 'jul'])
        else expect(ids.length, `${m}/${d} matchade ${ids.join(', ')}`).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('påsk', () => {
  it('räknar ut rätt påskdag', () => {
    const kända: [number, number, number][] = [
      [2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2028, 4, 16], [2038, 4, 25],
    ]
    for (const [year, month, day] of kända) {
      expect(easterSunday(year)).toEqual(new Date(year, month - 1, day))
    }
  })

  it('gäller från palmsöndagen till annandagen, även över ett månadsskifte', () => {
    expect(namn(den(3, 28))).toBeNull()
    expect(namn(den(3, 29))).toBe('pask')
    expect(namn(den(4, 6))).toBe('pask')
    expect(namn(den(4, 7))).toBeNull()
  })
})

describe('greetingFor', () => {
  it('låter högtiden gå före årstiden', () => {
    expect(greetingFor(den(12, 22))).toBe('God jul!')
    expect(greetingFor(den(4, 5))).toBe('Glad påsk!')
    expect(greetingFor(den(6, 20))).toBe('Glad midsommar!')
  })

  it('följer årstiden däremellan', () => {
    expect(greetingFor(den(2, 10))).toBe('Trevlig vinter!')
    expect(greetingFor(den(5, 10))).toBe('Trevlig vår!')
    expect(greetingFor(den(7, 10))).toBe('Trevlig sommar!')
    expect(greetingFor(den(10, 10))).toBe('Trevlig höst!')
  })
})

describe('imageCandidates', () => {
  it('provar högtidens bild först, sedan den vanliga', () => {
    expect(imageCandidates(den(12, 24))).toEqual([
      'jul.jpg', 'jul.png', 'jul.webp',
      'vastergarden.jpg', 'vastergarden.png', 'vastergarden.webp',
    ])
  })

  it('visar julbilden från 1 december, men inte i november', () => {
    expect(imageCandidates(den(12, 1))[0]).toBe('jul.jpg')
    expect(imageCandidates(den(11, 30))[0]).toBe('vastergarden.jpg')
  })

  it('faller tillbaka på julbilden under lucia', () => {
    expect(imageCandidates(den(12, 13))).toEqual([
      'lucia.jpg', 'lucia.png', 'lucia.webp',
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
