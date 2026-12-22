/**
 * En högtid som ger startsidan en egen bild och en hälsning.
 *
 * `id` är filnamnets stam: högtiden `jul` letar efter `public/jul.jpg` och
 * faller tillbaka på den vanliga gårdsbilden om filen inte finns. Hälsningen
 * visas oavsett, så sidan känns rätt även innan någon hunnit lägga in bilden.
 */
export interface Holiday {
  id: string
  greeting: string
  /** [månad, dag], där månad är 1–12. */
  from: [number, number]
  to: [number, number]
}

/**
 * Perioderna är tilltagna så att hälsningen hinner synas — en högtid som bara
 * gäller sin egen dag hade de flesta missat.
 *
 * Lucia ligger mitt i julen och står därför före den: första träffen vinner.
 *
 * Påsken flyttar sig från år till år och räknas ut i `holidaysIn`.
 */
export const HOLIDAYS: Holiday[] = [
  { id: 'lucia', greeting: 'Glad Lucia!', from: [12, 10], to: [12, 14] },
  { id: 'jul', greeting: 'God jul!', from: [12, 1], to: [1, 6] },
  { id: 'midsommar', greeting: 'Glad midsommar!', from: [6, 19], to: [6, 27] },
]

/** Påskdagen för ett år, enligt den gregorianska påskformeln (Meeus/Jones/Butcher). */
export function easterSunday(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1)
}

/** Årets alla högtider, med påsken från palmsöndagen till annandagen. */
export function holidaysIn(year: number): Holiday[] {
  const sunday = easterSunday(year)
  const monthDay = (offset: number): [number, number] => {
    const date = new Date(year, sunday.getMonth(), sunday.getDate() + offset)
    return [date.getMonth() + 1, date.getDate()]
  }
  return [...HOLIDAYS, { id: 'pask', greeting: 'Glad påsk!', from: monthDay(-7), to: monthDay(1) }]
}

/** Månad och dag som ett jämförbart tal, t.ex. 20 december → 1220. */
const key = (month: number, day: number) => month * 100 + day

/**
 * Alla högtider som pågår på datumet, den viktigaste först.
 *
 * Perioder som sträcker sig över ett årsskifte hanteras genom att jämförelsen
 * vänds: 1 december–6 januari är "från och med 1201 eller till och med 0106".
 */
function holidaysOn(date: Date, holidays: Holiday[]): Holiday[] {
  const today = key(date.getMonth() + 1, date.getDate())

  return holidays.filter((holiday) => {
    const from = key(holiday.from[0], holiday.from[1])
    const to = key(holiday.to[0], holiday.to[1])
    return from <= to ? today >= from && today <= to : today >= from || today <= to
  })
}

/** Högtiden som gäller för datumet, eller null för en helt vanlig dag. */
export function holidayFor(
  date: Date,
  holidays: Holiday[] = holidaysIn(date.getFullYear()),
): Holiday | null {
  return holidaysOn(date, holidays)[0] ?? null
}

/** Hälsningen på inloggningssidan: högtidens om det är en, annars årstidens. */
export function greetingFor(date: Date): string {
  const holiday = holidayFor(date)
  if (holiday) return holiday.greeting

  const month = date.getMonth() + 1
  if (month >= 3 && month <= 5) return 'Trevlig vår!'
  if (month >= 6 && month <= 8) return 'Trevlig sommar!'
  if (month >= 9 && month <= 11) return 'Trevlig höst!'
  return 'Trevlig vinter!'
}

/**
 * Filnamnen att prova, i tur och ordning, för dagens datum.
 *
 * Saknas luciabilden visas julbilden, eftersom julen pågår samtidigt — inte
 * den vanliga gårdsbilden mitt i december.
 */
export function imageCandidates(
  date: Date,
  holidays: Holiday[] = holidaysIn(date.getFullYear()),
): string[] {
  const stems = [...holidaysOn(date, holidays).map((holiday) => holiday.id), 'vastergarden']
  return stems.flatMap((stem) => ['jpg', 'png', 'webp'].map((ext) => `${stem}.${ext}`))
}
