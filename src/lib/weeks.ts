import {
  addDays,
  addWeeks,
  format,
  getISOWeek,
  getISOWeekYear,
  getISOWeeksInYear,
  startOfISOWeek,
} from 'date-fns'
import { sv } from 'date-fns/locale'

/** En vecka identifierad med ISO-veckoår och ISO-veckonummer. */
export interface WeekKey {
  year: number
  week: number
}

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000

/** Veckan som innehåller `now`. */
export function currentWeek(now: Date = new Date()): WeekKey {
  return { year: getISOWeekYear(now), week: getISOWeek(now) }
}

/**
 * Måndagen i veckan. Bygger på att 4 januari alltid ligger i ISO-vecka 1,
 * vilket gör uträkningen riktig även kring årsskiften.
 */
export function weekStart(key: WeekKey): Date {
  return addWeeks(startOfISOWeek(new Date(key.year, 0, 4)), key.week - 1)
}

/** Söndagen i veckan. */
export function weekEnd(key: WeekKey): Date {
  return addDays(weekStart(key), 6)
}

/** Antal veckor från `from` till `to`. Negativt om `to` ligger tidigare. */
export function weeksBetween(from: WeekKey, to: WeekKey): number {
  const diff = startOfISOWeek(weekStart(to)).getTime() - startOfISOWeek(weekStart(from)).getTime()
  // Avrundning behövs eftersom sommartidsskiften gör vissa veckor 167 eller 169 timmar.
  return Math.round(diff / MS_PER_WEEK)
}

/** Veckan `count` veckor efter `key`. Negativt `count` går bakåt. */
export function addWeeksToKey(key: WeekKey, count: number): WeekKey {
  const date = addWeeks(weekStart(key), count)
  return { year: getISOWeekYear(date), week: getISOWeek(date) }
}

/** 52 eller 53, beroende på år. */
export function weeksInYear(year: number): number {
  return getISOWeeksInYear(new Date(year, 5, 1))
}

export function sameWeek(a: WeekKey, b: WeekKey): boolean {
  return a.year === b.year && a.week === b.week
}

/** Stabil nyckel för uppslag i Map, t.ex. "2026-W07". */
export function weekId(key: WeekKey): string {
  return `${key.year}-W${String(key.week).padStart(2, '0')}`
}

/** "15–21 september", "29 september–5 oktober", "28 december 2026–3 januari 2027". */
export function formatWeekRange(key: WeekKey): string {
  const start = weekStart(key)
  const end = weekEnd(key)
  const opts = { locale: sv } as const

  if (start.getFullYear() !== end.getFullYear()) {
    return `${format(start, 'd MMMM yyyy', opts)}–${format(end, 'd MMMM yyyy', opts)}`
  }
  if (start.getMonth() !== end.getMonth()) {
    return `${format(start, 'd MMMM', opts)}–${format(end, 'd MMMM', opts)}`
  }
  return `${format(start, 'd', opts)}–${format(end, 'd MMMM', opts)}`
}

/** "12 maj 2026" — för planteringsdatum. */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return isoDate
  return format(new Date(year, month - 1, day), 'd MMMM yyyy', { locale: sv })
}

/** En sammanhängande lista med veckor, `count` långa, som börjar på `start`. */
export function weekRange(start: WeekKey, count: number): WeekKey[] {
  return Array.from({ length: count }, (_, i) => addWeeksToKey(start, i))
}
