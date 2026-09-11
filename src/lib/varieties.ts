import type { PlantedVariety, VarietyType, Variety } from '../data/types'

/** Katalogen i visningsordning. */
export function inCatalogueOrder(types: VarietyType[]): VarietyType[] {
  return [...types].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'sv'))
}

/**
 * Planteringarna på en åker, med sortens namn och färg inlagda.
 *
 * En plantering vars sort inte längre finns i katalogen hoppas över. Det ska
 * inte kunna hända — katalogen tar med sig sina planteringar när en sort tas
 * bort — men databasen kan innehålla äldre rader, och en halv plantering utan
 * namn och färg är värre att rita ut än ingen alls.
 */
export function plantingsOnField(
  fieldId: string,
  varieties: Variety[],
  types: VarietyType[],
): PlantedVariety[] {
  const byId = new Map(types.map((t) => [t.id, t]))

  return varieties
    .filter((v) => v.fieldId === fieldId)
    .flatMap((v) => {
      const type = byId.get(v.typeId)
      if (!type) return []
      return [{ ...v, name: type.name, color: type.color }]
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'sv'))
}

/** Sorter ur katalogen som ännu inte står på åkern. */
export function unplantedTypes(
  types: VarietyType[],
  plantings: PlantedVariety[],
): VarietyType[] {
  const planted = new Set(plantings.map((p) => p.typeId))
  return inCatalogueOrder(types).filter((t) => !planted.has(t.id))
}

/** Åkrarna där en viss sort står, med antal planteringar per åker. */
export function fieldsUsingType(typeId: string, varieties: Variety[]): string[] {
  return [...new Set(varieties.filter((v) => v.typeId === typeId).map((v) => v.fieldId))]
}
