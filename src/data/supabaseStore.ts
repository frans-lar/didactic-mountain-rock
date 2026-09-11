import type { SupabaseClient } from '@supabase/supabase-js'
import { currentWeek } from '../lib/weeks'
import { getSupabaseClient } from './supabaseClient'
import { normalizeCells, normalizeRotation } from '../lib/grid'
import type { Store } from './adapter'
import type { Family, Field, Settings, Snapshot, Variety, VarietyType } from './types'

interface FamilyRow {
  id: string
  name: string
  color: string
  position: number
}

interface SettingsRow {
  id: string
  anchor_year: number
  anchor_week: number
}

interface OverrideRow {
  year: number
  week: number
  family_id: string | null
}

interface FieldRow {
  id: string
  name: string
  rows: number
  cols: number
  cells: unknown
  rotation: unknown
  position: number
}

interface VarietyTypeRow {
  id: string
  name: string
  color: string
  note: string | null
  position: number
}

interface VarietyRow {
  id: string
  field_id: string
  type_id: string | null
  planted_on: string | null
  note: string | null
}

const SETTINGS_ID = 'main'
const TABLES = [
  'families',
  'settings',
  'week_overrides',
  'fields',
  'variety_types',
  'varieties',
] as const

/**
 * Kastar ett fel med databasens egen text, så att remsan längst upp kan
 * visa något mer användbart än "något gick fel".
 */
function check(error: { message: string } | null, what: string): void {
  if (error) throw new Error(`Kunde inte ${what}: ${error.message}`)
}

const toFamily = (row: FamilyRow): Family => ({
  id: row.id,
  name: row.name,
  color: row.color,
  position: row.position,
})

const toField = (row: FieldRow): Field => ({
  id: row.id,
  name: row.name,
  rows: row.rows,
  cols: row.cols,
  cells: normalizeCells(row.cells, row.rows, row.cols),
  rotation: normalizeRotation(row.rotation),
  position: row.position,
})

const toVarietyType = (row: VarietyTypeRow): VarietyType => ({
  id: row.id,
  name: row.name,
  color: row.color,
  note: row.note ?? '',
  position: row.position,
})

const toVariety = (row: VarietyRow): Variety => ({
  id: row.id,
  fieldId: row.field_id,
  typeId: row.type_id ?? '',
  plantedOn: row.planted_on,
  note: row.note ?? '',
})

class SupabaseStore implements Store {
  readonly kind = 'supabase' as const

  constructor(private readonly client: SupabaseClient) {}

  async load(): Promise<Snapshot> {
    const [families, settings, overrides, fields, varietyTypes, varieties] = await Promise.all([
      this.client.from('families').select('*').order('position'),
      this.client.from('settings').select('*').eq('id', SETTINGS_ID).maybeSingle(),
      this.client.from('week_overrides').select('*'),
      this.client.from('fields').select('*').order('position'),
      this.client.from('variety_types').select('*').order('position'),
      this.client.from('varieties').select('*'),
    ])

    check(families.error, 'läsa familjerna')
    check(settings.error, 'läsa inställningarna')
    check(overrides.error, 'läsa schemat')
    check(fields.error, 'läsa åkrarna')
    check(varietyTypes.error, 'läsa potatissorterna')
    check(varieties.error, 'läsa planteringarna')

    return {
      families: (families.data as FamilyRow[]).map(toFamily),
      settings: await this.settingsOrDefault(settings.data as SettingsRow | null),
      overrides: (overrides.data as OverrideRow[]).map((row) => ({
        year: row.year,
        week: row.week,
        familyId: row.family_id,
      })),
      fields: (fields.data as FieldRow[]).map(toField),
      varietyTypes: (varietyTypes.data as VarietyTypeRow[]).map(toVarietyType),
      varieties: (varieties.data as VarietyRow[]).map(toVariety),
    }
  }

  /** Första gången någon öppnar sidan finns ingen inställningsrad — skapa den. */
  private async settingsOrDefault(row: SettingsRow | null): Promise<Settings> {
    if (row) return { anchorYear: row.anchor_year, anchorWeek: row.anchor_week }

    const now = currentWeek()
    const settings: Settings = { anchorYear: now.year, anchorWeek: now.week }
    await this.saveSettings(settings)
    return settings
  }

  subscribe(onChange: () => void): () => void {
    const channel = this.client.channel('vastergarden')
    for (const table of TABLES) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => onChange())
    }
    channel.subscribe()
    return () => {
      void this.client.removeChannel(channel)
    }
  }

  async saveFamily(family: Family): Promise<void> {
    const { error } = await this.client.from('families').upsert({
      id: family.id,
      name: family.name,
      color: family.color,
      position: family.position,
    })
    check(error, 'spara familjen')
  }

  async deleteFamily(id: string): Promise<void> {
    const { error } = await this.client.from('families').delete().eq('id', id)
    check(error, 'ta bort familjen')
  }

  async reorderFamilies(families: Family[]): Promise<void> {
    const { error } = await this.client.from('families').upsert(
      families.map((f) => ({ id: f.id, name: f.name, color: f.color, position: f.position })),
    )
    check(error, 'ändra turordningen')
  }

  async saveSettings(settings: Settings): Promise<void> {
    const { error } = await this.client.from('settings').upsert({
      id: SETTINGS_ID,
      anchor_year: settings.anchorYear,
      anchor_week: settings.anchorWeek,
    })
    check(error, 'spara turordningen')
  }

  async setWeek(year: number, week: number, familyId: string | null): Promise<void> {
    const { error } = await this.client
      .from('week_overrides')
      .upsert({ year, week, family_id: familyId }, { onConflict: 'year,week' })
    check(error, 'ändra veckan')
  }

  async clearWeek(year: number, week: number): Promise<void> {
    const { error } = await this.client
      .from('week_overrides')
      .delete()
      .eq('year', year)
      .eq('week', week)
    check(error, 'återställa veckan')
  }

  async saveField(field: Field): Promise<void> {
    const { error } = await this.client.from('fields').upsert({
      id: field.id,
      name: field.name,
      rows: field.rows,
      cols: field.cols,
      cells: field.cells,
      rotation: field.rotation,
      position: field.position,
    })
    check(error, 'spara åkern')
  }

  async deleteField(id: string): Promise<void> {
    const { error } = await this.client.from('fields').delete().eq('id', id)
    check(error, 'ta bort åkern')
  }

  async saveVarietyType(type: VarietyType): Promise<void> {
    const { error } = await this.client.from('variety_types').upsert({
      id: type.id,
      name: type.name,
      color: type.color,
      note: type.note,
      position: type.position,
    })
    check(error, 'spara potatissorten')
  }

  async deleteVarietyType(type: VarietyType, clearedFields: Field[]): Promise<void> {
    // Rutorna töms först, av samma skäl som när en plantering tas bort: en
    // sort utan rutor är ofarlig, rutor utan sort är det inte.
    for (const field of clearedFields) {
      const cleared = await this.client
        .from('fields')
        .update({ cells: field.cells })
        .eq('id', field.id)
      check(cleared.error, `tömma rutorna på ${field.name}`)
    }

    const { error } = await this.client.from('variety_types').delete().eq('id', type.id)
    check(error, 'ta bort potatissorten')
  }

  async saveVariety(variety: Variety): Promise<void> {
    const { error } = await this.client.from('varieties').upsert({
      id: variety.id,
      field_id: variety.fieldId,
      type_id: variety.typeId,
      planted_on: variety.plantedOn,
      note: variety.note,
    })
    check(error, 'spara planteringen')
  }

  async deleteVariety(variety: Variety, cells: (string | null)[][]): Promise<void> {
    // Rutorna töms först. Skulle borttagningen sedan misslyckas blir resultatet
    // en sort utan rutor, vilket är ofarligt — omvänd ordning hade lämnat
    // rutor som pekar på en sort som inte finns.
    const cleared = await this.client.from('fields').update({ cells }).eq('id', variety.fieldId)
    check(cleared.error, 'tömma rutorna för sorten')

    const { error } = await this.client.from('varieties').delete().eq('id', variety.id)
    check(error, 'ta bort planteringen')
  }
}

/**
 * Använder samma klient som inloggningen, så att anropen görs som den
 * inloggade användaren. Returnerar null när sidan byggts utan nycklar.
 */
export function createSupabaseStore(): Store | null {
  const client = getSupabaseClient()
  return client ? new SupabaseStore(client) : null
}
