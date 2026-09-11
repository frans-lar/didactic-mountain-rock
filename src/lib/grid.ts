import type { Field } from '../data/types'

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
