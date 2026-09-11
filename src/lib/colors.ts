/**
 * Jordnära färger som går att skilja åt även för den som har svårt med rött
 * och grönt: gröna, blå, lila, bruna och ockra toner blandas medvetet.
 * Alla är mörka nog för vit text (kontrast minst 4.5:1).
 */
export const palette = [
  { value: '#4f6b3a', name: 'mossgrön' },
  { value: '#a04c24', name: 'tegelröd' },
  { value: '#2f6069', name: 'sjöblå' },
  { value: '#7b4a78', name: 'plommon' },
  { value: '#7a5c18', name: 'ockra' },
  { value: '#6b4a32', name: 'jordbrun' },
  { value: '#3c5a8a', name: 'blåklint' },
  { value: '#8a4455', name: 'rosenröd' },
  { value: '#44684f', name: 'granbarr' },
  { value: '#6a6030', name: 'lingul' },
] as const

export type PaletteColor = (typeof palette)[number]['value']

/**
 * Första färgen i paletten som inte redan används, så att nya familjer och
 * sorter får olika färg utan att någon behöver välja. Är paletten slut
 * börjar den om från början.
 */
export function nextColor(used: string[]): string {
  const taken = new Set(used.map((c) => c.toLowerCase()))
  const free = palette.find((c) => !taken.has(c.value))
  return (free ?? palette[used.length % palette.length]).value
}

/** Namnet på färgen, för skärmläsare och hjälptexter. */
export function colorName(value: string): string {
  return palette.find((c) => c.value.toLowerCase() === value.toLowerCase())?.name ?? 'egen färg'
}

/**
 * Bokstaven som skrivs i rutorna på åkerkartan, så att färgen aldrig är
 * enda sättet att se vilken sort som står var.
 */
export function initialOf(name: string): string {
  const trimmed = name.trim()
  return trimmed ? trimmed[0].toLocaleUpperCase('sv') : '?'
}
