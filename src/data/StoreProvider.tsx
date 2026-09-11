import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { clearVariety, emptyCells, nextRotation, resizeCells } from '../lib/grid'
import { fieldsUsingType } from '../lib/varieties'
import { nextColor } from '../lib/colors'
import { newId, type Store } from './adapter'
import { createStore } from './createStore'
import type { Family, Field, Settings, Snapshot, Variety, VarietyType } from './types'
import { emptySnapshot } from './types'

type Status = 'loading' | 'ready' | 'failed'

interface NewPlanting {
  typeId: string
  plantedOn: string | null
  note?: string
}

interface StoreValue {
  snapshot: Snapshot
  status: Status
  /** Var datan hamnar — styr om remsan om lokalt läge visas. */
  storeKind: Store['kind']
  /** Senaste felet, eller null. Visas som en remsa högst upp. */
  error: string | null
  dismissError: () => void
  reload: () => Promise<void>

  addFamily: (name: string) => Promise<void>
  updateFamily: (family: Family) => Promise<void>
  removeFamily: (id: string) => Promise<void>
  moveFamily: (id: string, direction: -1 | 1) => Promise<void>
  setAnchor: (settings: Settings) => Promise<void>

  setWeekFamily: (year: number, week: number, familyId: string | null) => Promise<void>
  resetWeek: (year: number, week: number) => Promise<void>

  addField: (name: string, rows: number, cols: number) => Promise<void>
  renameField: (field: Field, name: string) => Promise<void>
  resizeField: (field: Field, rows: number, cols: number) => Promise<void>
  /** Vrider åkern ett kvarts varv medurs. Väderstrecken står stilla. */
  rotateField: (field: Field) => Promise<void>
  setFieldCells: (field: Field, cells: (string | null)[][]) => Promise<void>
  removeField: (id: string) => Promise<void>

  /** Lägger till en sort i gårdens katalog och ger tillbaka dess id. */
  addVarietyType: (name: string, note?: string, color?: string) => Promise<string>
  updateVarietyType: (type: VarietyType) => Promise<void>
  removeVarietyType: (type: VarietyType) => Promise<void>

  addVariety: (field: Field, planting: NewPlanting) => Promise<void>
  updateVariety: (variety: Variety) => Promise<void>
  removeVariety: (field: Field, variety: Variety) => Promise<void>

  /** Tömmer alla rutor på åkern. Sorterna som är inlagda ligger kvar. */
  resetField: (field: Field) => Promise<void>
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useMemo(() => createStore(), [])
  const [snapshot, setSnapshot] = useState<Snapshot>(emptySnapshot)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)

  // Spegel av snapshotet som alltid är aktuell, så att två klick i snabb följd
  // bygger vidare på varandra istället för att skriva över varandra.
  const current = useRef(snapshot)
  const setBoth = useCallback((next: Snapshot) => {
    current.current = next
    setSnapshot(next)
  }, [])

  // Antal skrivningar som väntar på svar. Så länge någon är igång skjuts
  // omläsningar upp, annars kan ett svar från databasen hinna före och
  // återställa det man just ändrat.
  const pending = useRef(0)
  const reloadQueued = useRef(false)

  const reload = useCallback(async () => {
    if (pending.current > 0) {
      reloadQueued.current = true
      return
    }
    try {
      setBoth(await store.load())
      setStatus('ready')
    } catch (cause) {
      setStatus('failed')
      setError(cause instanceof Error ? cause.message : 'Kunde inte hämta data.')
    }
  }, [setBoth, store])

  /** Ritar om direkt, skriver sedan. Misslyckas skrivningen hämtas sanningen om. */
  const mutate = useCallback(
    async (optimistic: (snapshot: Snapshot) => Snapshot, write: () => Promise<void>) => {
      setBoth(optimistic(current.current))
      pending.current += 1
      try {
        await write()
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Kunde inte spara ändringen.')
        pending.current -= 1
        await reload()
        return
      }
      pending.current -= 1
      if (pending.current === 0 && reloadQueued.current) {
        reloadQueued.current = false
        await reload()
      }
    },
    [reload, setBoth],
  )

  useEffect(() => {
    void reload()
  }, [reload])

  // Ändringar som andra gör, samt omläsning när fliken får fokus igen.
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      void reload()
    })
    const onFocus = () => {
      void reload()
    }
    window.addEventListener('focus', onFocus)
    return () => {
      unsubscribe()
      window.removeEventListener('focus', onFocus)
    }
  }, [reload, store])

  const value = useMemo<StoreValue>(() => {
    const upsertField = (snapshot: Snapshot, field: Field): Snapshot => ({
      ...snapshot,
      fields: snapshot.fields.some((f) => f.id === field.id)
        ? snapshot.fields.map((f) => (f.id === field.id ? field : f))
        : [...snapshot.fields, field],
    })

    return {
      snapshot,
      status,
      storeKind: store.kind,
      error,
      dismissError: () => setError(null),
      reload,

      addFamily: (name) => {
        const family: Family = {
          id: newId(),
          name,
          color: nextColor(current.current.families.map((f) => f.color)),
          position:
            current.current.families.reduce((max, f) => Math.max(max, f.position), -1) + 1,
        }
        return mutate(
          (s) => ({ ...s, families: [...s.families, family] }),
          () => store.saveFamily(family),
        )
      },

      updateFamily: (family) =>
        mutate(
          (s) => ({
            ...s,
            families: s.families.map((f) => (f.id === family.id ? family : f)),
          }),
          () => store.saveFamily(family),
        ),

      removeFamily: (id) =>
        mutate(
          (s) => ({
            ...s,
            families: s.families.filter((f) => f.id !== id),
            // Speglar databasens kaskad: veckor som pekade på familjen
            // följer turordningen igen.
            overrides: s.overrides.filter((o) => o.familyId !== id),
          }),
          () => store.deleteFamily(id),
        ),

      moveFamily: (id, direction) => {
        const ordered = [...current.current.families].sort((a, b) => a.position - b.position)
        const index = ordered.findIndex((f) => f.id === id)
        const target = index + direction
        if (index === -1 || target < 0 || target >= ordered.length) return Promise.resolve()

        const swapped = [...ordered]
        ;[swapped[index], swapped[target]] = [swapped[target], swapped[index]]
        // Positionerna skrivs om från noll och uppåt, så att listan alltid är tät.
        const renumbered = swapped.map((family, position) => ({ ...family, position }))

        return mutate(
          (s) => ({
            ...s,
            families: s.families.map((f) => renumbered.find((n) => n.id === f.id) ?? f),
          }),
          () => store.reorderFamilies(renumbered),
        )
      },

      setAnchor: (settings) =>
        mutate(
          (s) => ({ ...s, settings }),
          () => store.saveSettings(settings),
        ),

      setWeekFamily: (year, week, familyId) =>
        mutate(
          (s) => ({
            ...s,
            overrides: [
              ...s.overrides.filter((o) => !(o.year === year && o.week === week)),
              { year, week, familyId },
            ],
          }),
          () => store.setWeek(year, week, familyId),
        ),

      resetWeek: (year, week) =>
        mutate(
          (s) => ({
            ...s,
            overrides: s.overrides.filter((o) => !(o.year === year && o.week === week)),
          }),
          () => store.clearWeek(year, week),
        ),

      addField: (name, rows, cols) => {
        const field: Field = {
          id: newId(),
          name,
          rows,
          cols,
          cells: emptyCells(rows, cols),
          rotation: 0,
          position: current.current.fields.reduce((max, f) => Math.max(max, f.position), -1) + 1,
        }
        return mutate(
          (s) => ({ ...s, fields: [...s.fields, field] }),
          () => store.saveField(field),
        )
      },

      renameField: (field, name) => {
        const next = { ...field, name }
        return mutate(
          (s) => upsertField(s, next),
          () => store.saveField(next),
        )
      },

      resizeField: (field, rows, cols) => {
        const next = { ...field, rows, cols, cells: resizeCells(field.cells, rows, cols) }
        return mutate(
          (s) => upsertField(s, next),
          () => store.saveField(next),
        )
      },

      rotateField: (field) => {
        const next = { ...field, rotation: nextRotation(field.rotation) }
        return mutate(
          (s) => upsertField(s, next),
          () => store.saveField(next),
        )
      },

      resetField: (field) => {
        const next = { ...field, cells: emptyCells(field.rows, field.cols) }
        return mutate(
          (s) => upsertField(s, next),
          () => store.saveField(next),
        )
      },

      setFieldCells: (field, cells) => {
        const next = { ...field, cells }
        return mutate(
          (s) => upsertField(s, next),
          () => store.saveField(next),
        )
      },

      removeField: (id) =>
        mutate(
          (s) => ({
            ...s,
            fields: s.fields.filter((f) => f.id !== id),
            varieties: s.varieties.filter((v) => v.fieldId !== id),
          }),
          () => store.deleteField(id),
        ),

      addVarietyType: async (name, note, color) => {
        const type: VarietyType = {
          id: newId(),
          name,
          color: color ?? nextColor(current.current.varietyTypes.map((t) => t.color)),
          note: note ?? '',
          position:
            current.current.varietyTypes.reduce((max, t) => Math.max(max, t.position), -1) + 1,
        }
        await mutate(
          (s) => ({ ...s, varietyTypes: [...s.varietyTypes, type] }),
          () => store.saveVarietyType(type),
        )
        return type.id
      },

      updateVarietyType: (type) =>
        mutate(
          (s) => ({
            ...s,
            varietyTypes: s.varietyTypes.map((t) => (t.id === type.id ? type : t)),
          }),
          () => store.saveVarietyType(type),
        ),

      removeVarietyType: (type) => {
        // Sorten kan stå på flera åkrar. Rutorna på var och en av dem måste
        // tömmas, annars pekar de på planteringar som inte finns kvar.
        const doomed = new Set(
          current.current.varieties.filter((v) => v.typeId === type.id).map((v) => v.id),
        )
        const cleared = fieldsUsingType(type.id, current.current.varieties)
          .flatMap((fieldId) => current.current.fields.filter((f) => f.id === fieldId))
          .map((field) => ({
            ...field,
            cells: field.cells.map((row) => row.map((cell) => (cell && doomed.has(cell) ? null : cell))),
          }))
        const clearedById = new Map(cleared.map((f) => [f.id, f]))

        return mutate(
          (s) => ({
            ...s,
            varietyTypes: s.varietyTypes.filter((t) => t.id !== type.id),
            varieties: s.varieties.filter((v) => v.typeId !== type.id),
            fields: s.fields.map((f) => clearedById.get(f.id) ?? f),
          }),
          () => store.deleteVarietyType(type, cleared),
        )
      },

      addVariety: (field, input) => {
        const variety: Variety = {
          id: newId(),
          fieldId: field.id,
          typeId: input.typeId,
          plantedOn: input.plantedOn,
          note: input.note ?? '',
        }
        return mutate(
          (s) => ({ ...s, varieties: [...s.varieties, variety] }),
          () => store.saveVariety(variety),
        )
      },

      updateVariety: (variety) =>
        mutate(
          (s) => ({
            ...s,
            varieties: s.varieties.map((v) => (v.id === variety.id ? variety : v)),
          }),
          () => store.saveVariety(variety),
        ),

      removeVariety: (field, variety) => {
        const cells = clearVariety(field, variety.id)
        return mutate(
          (s) => ({
            ...upsertField(s, { ...field, cells }),
            varieties: s.varieties.filter((v) => v.id !== variety.id),
          }),
          () => store.deleteVariety(variety, cells),
        )
      },
    }
  }, [error, mutate, reload, snapshot, status, store])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore måste användas inuti StoreProvider.')
  return value
}
