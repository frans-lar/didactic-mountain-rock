/**
 * En ansvarig för hönorna: en familj eller en enskild person. Typen och
 * databastabellen heter family av historiska skäl; i gränssnittet heter det
 * ansvarig, och namnet skrivs alltid ut precis som det matats in.
 */
export interface Family {
  id: string
  name: string
  /** Hex-färg som används för familjens märkning i schemat. */
  color: string
  /** Plats i turordningen, lägst först. */
  position: number
}

/** Ankaret som turordningen räknas ut från. */
export interface Settings {
  anchorYear: number
  anchorWeek: number
}

/**
 * En vecka där någon aktivt valt en annan ansvarig än turordningen ger.
 * `familyId: null` betyder det uttryckliga valet "ingen ansvarig".
 */
export interface WeekOverride {
  year: number
  week: number
  familyId: string | null
}

/**
 * En potatissort i gårdens katalog — den som väljs när något ska planteras.
 * Namn och färg hör till sorten, inte till en enskild åker, så King Edward
 * har samma färg på alla kartor och byter namn på alla samtidigt.
 */
export interface VarietyType {
  id: string
  name: string
  color: string
  /** Allmän anteckning om sorten, t.ex. "mjölig, bra till mos". */
  note: string
  position: number
}

/**
 * En plantering: en sort ur katalogen som står på en viss åker. Det är den
 * här radens id som rutorna i `Field.cells` pekar på, så samma sort kan stå
 * på flera åkrar med olika planteringsdatum.
 */
export interface Variety {
  id: string
  fieldId: string
  typeId: string
  /** ISO-datum (YYYY-MM-DD), eller null om planteringsdatum inte angetts. */
  plantedOn: string | null
  /** Anteckning om just den här planteringen. */
  note: string
}

/**
 * En plantering med sortens namn och färg inlagda. Vyerna arbetar med den
 * här, så att de slipper slå upp katalogen på egen hand.
 */
export interface PlantedVariety extends Variety {
  name: string
  color: string
}

/**
 * Hur åkern är vriden på skärmen, i grader medurs. Väderstrecken står stilla
 * och åkern vrids under dem, så att kartan kan läggas åt samma håll som
 * åkern ligger i verkligheten.
 */
export type Rotation = 0 | 90 | 180 | 270

/**
 * En åker. `cells` är en matris med `rows` rader och `cols` rutor per rad,
 * där varje ruta är id:t på sorten som står där, eller null för tom ruta.
 *
 * Matrisen lagras alltid ovriden: en rad i matrisen är en odlingsrad, oavsett
 * hur åkern råkar vara vriden på skärmen. `rotation` påverkar bara utritningen,
 * så att en vridning varken flyttar om datan eller gör radhandtagen fel.
 */
export interface Field {
  id: string
  name: string
  rows: number
  cols: number
  cells: (string | null)[][]
  rotation: Rotation
  position: number
}

/** Hela gårdens data, så som vyerna ser den. */
export interface Snapshot {
  families: Family[]
  settings: Settings
  overrides: WeekOverride[]
  fields: Field[]
  varietyTypes: VarietyType[]
  varieties: Variety[]
}

export const emptySnapshot = (): Snapshot => ({
  families: [],
  settings: { anchorYear: new Date().getFullYear(), anchorWeek: 1 },
  overrides: [],
  fields: [],
  varietyTypes: [],
  varieties: [],
})
