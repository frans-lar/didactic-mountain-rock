import type { Family, Field, Settings, Snapshot, Variety, VarietyType } from './types'

/**
 * Allt som vyerna behöver kunna göra med gårdens data. Varken vyer eller
 * komponenter känner till Supabase — de pratar bara med det här gränssnittet,
 * vilket gör att lagringen kan bytas utan att resten byggs om.
 */
export interface Store {
  /** Beskrivning av var datan hamnar, för remsan längst upp på sidan. */
  readonly kind: 'supabase' | 'local'

  load(): Promise<Snapshot>

  /**
   * Anmäler intresse för ändringar som andra gör. Anropar `onChange` när något
   * ändrats på annat håll. Returnerar en funktion som avslutar lyssningen.
   * Adaptrar som inte kan lyssna returnerar en tom funktion.
   */
  subscribe(onChange: () => void): () => void

  saveFamily(family: Family): Promise<void>
  deleteFamily(id: string): Promise<void>
  reorderFamilies(families: Family[]): Promise<void>

  saveSettings(settings: Settings): Promise<void>

  /** Sätter ansvarig för en vecka. `familyId: null` betyder "ingen ansvarig". */
  setWeek(year: number, week: number, familyId: string | null): Promise<void>
  /** Tar bort den manuella ändringen så att veckan följer turordningen igen. */
  clearWeek(year: number, week: number): Promise<void>

  saveField(field: Field): Promise<void>
  deleteField(id: string): Promise<void>

  /** Sorten i gårdens katalog. */
  saveVarietyType(type: VarietyType): Promise<void>
  /**
   * Tar bort sorten ur katalogen. Planteringarna av sorten försvinner med
   * den, och rutnäten som pekade på dem skickas med redan tömda.
   */
  deleteVarietyType(type: VarietyType, clearedFields: Field[]): Promise<void>

  saveVariety(variety: Variety): Promise<void>
  /** Tar bort planteringen och tömmer dess rutor på åkern. */
  deleteVariety(variety: Variety, cells: (string | null)[][]): Promise<void>
}

/**
 * Nytt id. Måste vara ett giltigt uuid eftersom databasens nycklar är av den
 * typen, och skapas i klienten så att nya rader kan ritas ut direkt utan att
 * vänta på svar från databasen.
 */
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Reserv för webbläsare utan crypto.randomUUID, i samma format (version 4).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = (Math.random() * 16) | 0
    const value = char === 'x' ? rand : (rand & 0x3) | 0x8
    return value.toString(16)
  })
}
