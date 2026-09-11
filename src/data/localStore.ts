import { currentWeek } from '../lib/weeks'
import { normalizeCells, normalizeRotation } from '../lib/grid'
import type { Store } from './adapter'
import type { Family, Field, Settings, Snapshot, Variety, VarietyType } from './types'
import { emptySnapshot } from './types'

const KEY = 'vastergarden:v1'

/**
 * Reservlagring i webbläsaren, som används när sidan byggts utan
 * Supabase-nycklar. Den gör att sidan går att prova och utveckla direkt,
 * men datan stannar i den här webbläsaren och delas inte med någon annan.
 *
 * Samma regler gäller som i databasen: en borttagen familj tar med sig sina
 * veckoändringar, och en borttagen åker tar med sig sina sorter.
 */
class LocalStore implements Store {
  readonly kind = 'local' as const

  async load(): Promise<Snapshot> {
    return this.read()
  }

  /** Andra flikar i samma webbläsare får ändå se ändringar direkt. */
  subscribe(onChange: () => void): () => void {
    const listener = (event: StorageEvent) => {
      if (event.key === KEY) onChange()
    }
    window.addEventListener('storage', listener)
    return () => window.removeEventListener('storage', listener)
  }

  async saveFamily(family: Family): Promise<void> {
    this.update((s) => {
      const families = s.families.some((f) => f.id === family.id)
        ? s.families.map((f) => (f.id === family.id ? family : f))
        : [...s.families, family]
      return { ...s, families }
    })
  }

  async deleteFamily(id: string): Promise<void> {
    this.update((s) => ({
      ...s,
      families: s.families.filter((f) => f.id !== id),
      overrides: s.overrides.filter((o) => o.familyId !== id),
    }))
  }

  async reorderFamilies(families: Family[]): Promise<void> {
    this.update((s) => ({
      ...s,
      families: s.families.map((f) => families.find((n) => n.id === f.id) ?? f),
    }))
  }

  async saveSettings(settings: Settings): Promise<void> {
    this.update((s) => ({ ...s, settings }))
  }

  async setWeek(year: number, week: number, familyId: string | null): Promise<void> {
    this.update((s) => ({
      ...s,
      overrides: [
        ...s.overrides.filter((o) => !(o.year === year && o.week === week)),
        { year, week, familyId },
      ],
    }))
  }

  async clearWeek(year: number, week: number): Promise<void> {
    this.update((s) => ({
      ...s,
      overrides: s.overrides.filter((o) => !(o.year === year && o.week === week)),
    }))
  }

  async saveField(field: Field): Promise<void> {
    this.update((s) => {
      const fields = s.fields.some((f) => f.id === field.id)
        ? s.fields.map((f) => (f.id === field.id ? field : f))
        : [...s.fields, field]
      return { ...s, fields }
    })
  }

  async deleteField(id: string): Promise<void> {
    this.update((s) => ({
      ...s,
      fields: s.fields.filter((f) => f.id !== id),
      varieties: s.varieties.filter((v) => v.fieldId !== id),
    }))
  }

  async saveVarietyType(type: VarietyType): Promise<void> {
    this.update((s) => {
      const varietyTypes = s.varietyTypes.some((t) => t.id === type.id)
        ? s.varietyTypes.map((t) => (t.id === type.id ? type : t))
        : [...s.varietyTypes, type]
      return { ...s, varietyTypes }
    })
  }

  async deleteVarietyType(type: VarietyType, clearedFields: Field[]): Promise<void> {
    const cleared = new Map(clearedFields.map((f) => [f.id, f.cells]))
    this.update((s) => ({
      ...s,
      varietyTypes: s.varietyTypes.filter((t) => t.id !== type.id),
      // Speglar databasens kaskad: planteringarna följer med sorten ut.
      varieties: s.varieties.filter((v) => v.typeId !== type.id),
      fields: s.fields.map((f) => (cleared.has(f.id) ? { ...f, cells: cleared.get(f.id)! } : f)),
    }))
  }

  async saveVariety(variety: Variety): Promise<void> {
    this.update((s) => {
      const varieties = s.varieties.some((v) => v.id === variety.id)
        ? s.varieties.map((v) => (v.id === variety.id ? variety : v))
        : [...s.varieties, variety]
      return { ...s, varieties }
    })
  }

  async deleteVariety(variety: Variety, cells: (string | null)[][]): Promise<void> {
    this.update((s) => ({
      ...s,
      varieties: s.varieties.filter((v) => v.id !== variety.id),
      fields: s.fields.map((f) => (f.id === variety.fieldId ? { ...f, cells } : f)),
    }))
  }

  private read(): Snapshot {
    const fresh = emptySnapshot()
    const now = currentWeek()
    fresh.settings = { anchorYear: now.year, anchorWeek: now.week }

    let raw: string | null = null
    try {
      raw = window.localStorage.getItem(KEY)
    } catch {
      // Privat läge eller blockerad lagring: kör vidare utan sparad data.
      return fresh
    }
    if (!raw) return fresh

    try {
      const parsed = JSON.parse(raw) as Partial<Snapshot>
      const fields = (parsed.fields ?? []).map((f) => ({
        ...f,
        cells: normalizeCells(f.cells, f.rows, f.cols),
        rotation: normalizeRotation(f.rotation),
      }))
      return {
        families: parsed.families ?? [],
        settings: parsed.settings ?? fresh.settings,
        overrides: parsed.overrides ?? [],
        fields,
        varietyTypes: parsed.varietyTypes ?? [],
        varieties: parsed.varieties ?? [],
      }
    } catch {
      return fresh
    }
  }

  private update(change: (snapshot: Snapshot) => Snapshot): void {
    const next = change(this.read())
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      throw new Error('Kunde inte spara i webbläsaren. Är lagring blockerad?')
    }
  }
}

export function createLocalStore(): Store {
  return new LocalStore()
}
