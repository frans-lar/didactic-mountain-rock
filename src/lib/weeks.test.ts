import { describe, expect, it } from 'vitest'
import {
  addWeeksToKey,
  currentWeek,
  formatWeekRange,
  weekEnd,
  weekId,
  weekStart,
  weeksBetween,
  weeksInYear,
  weekRange,
} from './weeks'

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

describe('weekStart', () => {
  it('börjar på måndag', () => {
    expect(weekStart({ year: 2026, week: 38 }).getDay()).toBe(1)
    expect(iso(weekStart({ year: 2026, week: 38 }))).toBe('2026-09-14')
  })

  it('hanterar vecka 1 när året börjar mitt i veckan', () => {
    // 1 januari 2026 är en torsdag, så vecka 1 börjar 29 december 2025.
    expect(iso(weekStart({ year: 2026, week: 1 }))).toBe('2025-12-29')
    // 1 januari 2027 är en fredag: vecka 1 börjar 4 januari 2027,
    // och 1–3 januari tillhör 2026 års vecka 53.
    expect(iso(weekStart({ year: 2027, week: 1 }))).toBe('2027-01-04')
    expect(iso(weekStart({ year: 2026, week: 53 }))).toBe('2026-12-28')
  })

  it('ger söndag som sista dag', () => {
    expect(iso(weekEnd({ year: 2026, week: 38 }))).toBe('2026-09-20')
    expect(weekEnd({ year: 2026, week: 38 }).getDay()).toBe(0)
  })
})

describe('currentWeek', () => {
  it('läser av ISO-veckoår, inte kalenderår, vid årsskiften', () => {
    // 1 januari 2027 ligger i 2026 års vecka 53.
    expect(currentWeek(new Date(2027, 0, 1))).toEqual({ year: 2026, week: 53 })
    // 31 december 2025 ligger i 2026 års vecka 1.
    expect(currentWeek(new Date(2025, 11, 31))).toEqual({ year: 2026, week: 1 })
    expect(currentWeek(new Date(2026, 8, 16))).toEqual({ year: 2026, week: 38 })
  })
})

describe('weeksInYear', () => {
  it('känner igen långa år', () => {
    expect(weeksInYear(2026)).toBe(53)
    expect(weeksInYear(2025)).toBe(52)
    expect(weeksInYear(2027)).toBe(52)
  })
})

describe('weeksBetween', () => {
  it('räknar framåt och bakåt', () => {
    expect(weeksBetween({ year: 2026, week: 10 }, { year: 2026, week: 14 })).toBe(4)
    expect(weeksBetween({ year: 2026, week: 14 }, { year: 2026, week: 10 })).toBe(-4)
    expect(weeksBetween({ year: 2026, week: 10 }, { year: 2026, week: 10 })).toBe(0)
  })

  it('räknar rätt över ett 53-veckorsår', () => {
    expect(weeksBetween({ year: 2026, week: 1 }, { year: 2027, week: 1 })).toBe(53)
    expect(weeksBetween({ year: 2025, week: 1 }, { year: 2026, week: 1 })).toBe(52)
  })

  it('påverkas inte av sommartidsskiften', () => {
    // Sommartiden börjar 29 mars 2026 och slutar 25 oktober 2026.
    expect(weeksBetween({ year: 2026, week: 12 }, { year: 2026, week: 15 })).toBe(3)
    expect(weeksBetween({ year: 2026, week: 42 }, { year: 2026, week: 45 })).toBe(3)
    expect(weeksBetween({ year: 2026, week: 10 }, { year: 2026, week: 50 })).toBe(40)
  })
})

describe('addWeeksToKey', () => {
  it('rullar över till nästa veckoår', () => {
    expect(addWeeksToKey({ year: 2026, week: 53 }, 1)).toEqual({ year: 2027, week: 1 })
    expect(addWeeksToKey({ year: 2027, week: 1 }, -1)).toEqual({ year: 2026, week: 53 })
    expect(addWeeksToKey({ year: 2025, week: 52 }, 1)).toEqual({ year: 2026, week: 1 })
  })

  it('är omvändningen till weeksBetween', () => {
    const start = { year: 2026, week: 47 }
    for (const n of [-60, -53, -1, 0, 1, 53, 60]) {
      expect(weeksBetween(start, addWeeksToKey(start, n))).toBe(n)
    }
  })
})

describe('weekRange', () => {
  it('ger sammanhängande veckor över ett årsskifte', () => {
    expect(weekRange({ year: 2026, week: 52 }, 3)).toEqual([
      { year: 2026, week: 52 },
      { year: 2026, week: 53 },
      { year: 2027, week: 1 },
    ])
  })
})

describe('weekId', () => {
  it('nollutfyller veckonummret så nycklarna blir jämförbara', () => {
    expect(weekId({ year: 2026, week: 7 })).toBe('2026-W07')
    expect(weekId({ year: 2026, week: 38 })).toBe('2026-W38')
  })
})

describe('formatWeekRange', () => {
  it('skriver ut månaden en gång när veckan ligger inom en månad', () => {
    expect(formatWeekRange({ year: 2026, week: 38 })).toBe('14–20 september')
  })

  it('skriver ut båda månaderna när veckan delas av ett månadsskifte', () => {
    expect(formatWeekRange({ year: 2026, week: 40 })).toBe('28 september–4 oktober')
  })

  it('tar med årtal när veckan delas av ett årsskifte', () => {
    expect(formatWeekRange({ year: 2026, week: 53 })).toBe('28 december 2026–3 januari 2027')
  })
})
