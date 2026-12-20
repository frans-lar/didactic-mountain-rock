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
 * Påsk saknas med flit: den flyttar sig mellan slutet av mars och slutet av
 * april och kräver en egen uträkning, inte ett fast datum.
 */
export const HOLIDAYS: Holiday[] = [
  { id: 'lucia', greeting: 'Glad Lucia!', from: [12, 10], to: [12, 14] },
  { id: 'jul', greeting: 'God jul!', from: [12, 15], to: [1, 6] },
  { id: 'midsommar', greeting: 'Glad midsommar!', from: [6, 19], to: [6, 27] },
]

/** Månad och dag som ett jämförbart tal, t.ex. 20 december → 1220. */
const key = (month: number, day: number) => month * 100 + day

/**
 * Högtiden som gäller för datumet, eller null för en helt vanlig dag.
 *
 * Perioder som sträcker sig över ett årsskifte hanteras genom att jämförelsen
 * vänds: 15 december–6 januari är "från och med 1215 eller till och med 0106".
 */
export function holidayFor(date: Date, holidays: Holiday[] = HOLIDAYS): Holiday | null {
  const today = key(date.getMonth() + 1, date.getDate())

  return (
    holidays.find((holiday) => {
      const from = key(holiday.from[0], holiday.from[1])
      const to = key(holiday.to[0], holiday.to[1])
      return from <= to ? today >= from && today <= to : today >= from || today <= to
    }) ?? null
  )
}

/** Filnamnen att prova, i tur och ordning, för dagens datum. */
export function imageCandidates(date: Date, holidays: Holiday[] = HOLIDAYS): string[] {
  const holiday = holidayFor(date, holidays)
  const stems = holiday ? [holiday.id, 'vastergarden'] : ['vastergarden']
  return stems.flatMap((stem) => ['jpg', 'png', 'webp'].map((ext) => `${stem}.${ext}`))
}
