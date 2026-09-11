import type { Family, Settings, WeekOverride } from '../data/types'
import { type WeekKey, weekId, weeksBetween } from './weeks'

export interface Responsibility {
  /** Ansvarig familj, eller null när ingen är utsedd. */
  family: Family | null
  /** Sant när veckan ändrats manuellt och alltså avviker från turordningen. */
  changed: boolean
}

/** Familjerna i turordning. */
export function inRotationOrder(families: Family[]): Family[] {
  return [...families].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'sv'))
}

/** Slår upp avvikelser på veckonyckel. Att nyckeln finns betyder att ett val gjorts. */
export function overrideMap(overrides: WeekOverride[]): Map<string, string | null> {
  return new Map(overrides.map((o) => [weekId({ year: o.year, week: o.week }), o.familyId]))
}

/** Vem turordningen ger för en vecka, utan hänsyn till manuella ändringar. */
export function rotationFor(key: WeekKey, families: Family[], settings: Settings): Family | null {
  const ordered = inRotationOrder(families)
  if (ordered.length === 0) return null

  const diff = weeksBetween({ year: settings.anchorYear, week: settings.anchorWeek }, key)
  // Modulo i JavaScript behåller tecknet, så veckor före ankaret behöver justeras.
  const index = ((diff % ordered.length) + ordered.length) % ordered.length
  return ordered[index]
}

/** Vem som faktiskt har ansvaret: en manuell ändring går före turordningen. */
export function responsibleFor(
  key: WeekKey,
  families: Family[],
  settings: Settings,
  overrides: Map<string, string | null>,
): Responsibility {
  const id = weekId(key)
  if (overrides.has(id)) {
    const familyId = overrides.get(id) ?? null
    const family = familyId === null ? null : (families.find((f) => f.id === familyId) ?? null)
    // En ändring som pekar på en familj som tagits bort behandlas som "ingen ansvarig",
    // men räknas fortfarande som en ändring så att den syns och kan återställas.
    return { family, changed: true }
  }
  return { family: rotationFor(key, families, settings), changed: false }
}
