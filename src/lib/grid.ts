import type { Field, Rotation } from '../data/types'

export const MIN_SIZE = 1
export const MAX_SIZE = 40

/** Tomt rutnät med angiven storlek. */
export function emptyCells(rows: number, cols: number): (string | null)[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => null))
}

/**
 * Anpassar ett rutnät till ny storlek: det som ryms behålls på sin plats,
 * nya rader och rutor blir tomma, och det som hamnar utanför försvinner.
 */
export function resizeCells(
  cells: (string | null)[][],
  rows: number,
  cols: number,
): (string | null)[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => cells[r]?.[c] ?? null),
  )
}

/**
 * Rättar upp ett rutnät som inte matchar åkerns angivna storlek. Behövs
 * eftersom `cells` kommer som fri JSON från databasen och kan vara skevt
 * om två personer ändrat storleken samtidigt.
 */
export function normalizeCells(raw: unknown, rows: number, cols: number): (string | null)[][] {
  const matrix = Array.isArray(raw) ? raw : []
  return Array.from({ length: rows }, (_, r) => {
    const row = Array.isArray(matrix[r]) ? (matrix[r] as unknown[]) : []
    return Array.from({ length: cols }, (_, c) => (typeof row[c] === 'string' ? (row[c] as string) : null))
  })
}

/** Rutnätet med hela raden `row` satt till `varietyId` (null suddar raden). */
export function fillRow(field: Field, row: number, varietyId: string | null): (string | null)[][] {
  return field.cells.map((cells, r) => (r === row ? cells.map(() => varietyId) : cells))
}

/** Rutnätet med en enskild ruta satt till `varietyId` (null suddar rutan). */
export function setCell(
  field: Field,
  row: number,
  col: number,
  varietyId: string | null,
): (string | null)[][] {
  return field.cells.map((cells, r) =>
    r === row ? cells.map((cell, c) => (c === col ? varietyId : cell)) : cells,
  )
}

/** Rutnätet med alla rutor som tillhör `varietyId` tömda. */
export function clearVariety(field: Field, varietyId: string): (string | null)[][] {
  return field.cells.map((cells) => cells.map((cell) => (cell === varietyId ? null : cell)))
}

/** Antal rutor per sort-id. */
export function cellCounts(field: Field): Map<string, number> {
  const counts = new Map<string, number>()
  for (const row of field.cells) {
    for (const cell of row) {
      if (cell) counts.set(cell, (counts.get(cell) ?? 0) + 1)
    }
  }
  return counts
}

/** Antal tomma rutor. */
export function emptyCount(field: Field): number {
  return field.cells.flat().filter((cell) => cell === null).length
}

/** Begränsar en storlek som skrivits in för hand till något rimligt. */
export function clampSize(value: number): number {
  if (!Number.isFinite(value)) return MIN_SIZE
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(value)))
}

/**
 * Hur många ifyllda rutor som försvinner om åkern krymps till `rows` × `cols`.
 * Används för att varna innan storleken ändras.
 */
export function cellsLostByResize(field: Field, rows: number, cols: number): number {
  let lost = 0
  field.cells.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell && (r >= rows || c >= cols)) lost += 1
    })
  })
  return lost
}

// ── Vridning ──────────────────────────────────────────────────────────────
//
// Åkern vrids på skärmen medan väderstrecken står stilla. Matrisen lagras
// alltid ovriden, så att en odlingsrad förblir en rad i matrisen hur åkern än
// ligger. Allt som skiljer är var rutorna ritas ut och var radhandtagen sitter.

/** De fyra lägena, i den ordning knappen går igenom dem. */
export const ROTATIONS: Rotation[] = [0, 90, 180, 270]

/** Tar emot vad som helst från databasen och ger ett giltigt läge. */
export function normalizeRotation(value: unknown): Rotation {
  const degrees = Number(value)
  return degrees === 90 || degrees === 180 || degrees === 270 ? degrees : 0
}

/** Nästa läge när man vrider ett kvarts varv medurs. */
export function nextRotation(rotation: Rotation): Rotation {
  return (((rotation + 90) % 360) as Rotation)
}

/** Rutnätets mått på skärmen. Ett kvarts varv byter plats på höjd och bredd. */
export function displaySize(field: Field): { rows: number; cols: number } {
  return field.rotation === 90 || field.rotation === 270
    ? { rows: field.cols, cols: field.rows }
    : { rows: field.rows, cols: field.cols }
}

/**
 * Var i den lagrade matrisen rutan på skärmplats (i, j) ligger. Det här är
 * enda stället som kan indexmatematiken — allt annat frågar den här.
 */
export function storedCoord(field: Field, i: number, j: number): { row: number; col: number } {
  switch (field.rotation) {
    case 90:
      return { row: field.rows - 1 - j, col: i }
    case 180:
      return { row: field.rows - 1 - i, col: field.cols - 1 - j }
    case 270:
      return { row: j, col: field.cols - 1 - i }
    default:
      return { row: i, col: j }
  }
}

/**
 * Var radhandtagen hamnar. Odlingsraderna följer med vridningen, så efter ett
 * kvarts varv löper de uppifrån och ner och handtagen flyttar upp.
 */
export function handlePlacement(field: Field): 'left' | 'top' {
  return field.rotation === 90 || field.rotation === 270 ? 'top' : 'left'
}

/** Vilken odlingsrad handtaget på plats `track` styr. */
export function plantingRowForTrack(field: Field, track: number): number {
  return handlePlacement(field) === 'left'
    ? storedCoord(field, track, 0).row
    : storedCoord(field, 0, track).row
}

/** Läget i ord, för åkerns rubrik. */
export function rotationLabel(rotation: Rotation): string | null {
  switch (rotation) {
    case 90:
      return 'vriden ett kvarts varv'
    case 180:
      return 'vriden ett halvt varv'
    case 270:
      return 'vriden tre kvarts varv'
    default:
      return null
  }
}
