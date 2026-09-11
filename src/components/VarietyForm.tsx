import { useState } from 'react'
import { useStore } from '../data/StoreProvider'
import type { PlantedVariety } from '../data/types'
import { ColorPicker } from './ColorPicker'
import { Modal } from './Modal'

/** Värdet i väljaren när en sort som inte finns än ska skapas. */
const NY_SORT = 'ny'

interface Props {
  open: boolean
  /** Planteringen som ändras, eller null när en ny ska läggas till. */
  planting: PlantedVariety | null
  /** Sorter ur katalogen som går att välja. Den valda sorten ingår vid ändring. */
  choices: { id: string; name: string; color: string }[]
  /** Färger som redan används, så att en nyskapad sort får en egen. */
  usedColors: string[]
  onSave: (input: { typeId: string; plantedOn: string | null; note: string }) => void
  onClose: () => void
}

/**
 * Lägger till eller ändrar en plantering på en åker. Sorten väljs ur gårdens
 * katalog, men går också att skapa på plats — då sparas den i katalogen och
 * finns att välja på nästa åker.
 */
export function VarietyForm({ open, planting, choices, usedColors, onSave, onClose }: Props) {
  const { addVarietyType } = useStore()

  const [typeId, setTypeId] = useState<string>(NY_SORT)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState<string | null>(null)
  const [plantedOn, setPlantedOn] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  // Fälten fylls om varje gång dialogen öppnas. Att stängningen ingår i
  // nyckeln är poängen: annars ärver nästa plantering den förras värden.
  const [key, setKey] = useState('')
  const wanted = `${planting ? planting.id : 'ny'}:${open}`
  if (key !== wanted) {
    setKey(wanted)
    if (open) {
      setTypeId(planting ? planting.typeId : (choices[0]?.id ?? NY_SORT))
      setPlantedOn(planting?.plantedOn ?? null)
      setNote(planting?.note ?? '')
      setNewName('')
      setNewColor(null)
      setBusy(false)
    }
  }

  const skaparNy = typeId === NY_SORT
  const namn = newName.trim()
  const kanSpara = skaparNy ? namn.length > 0 : typeId.length > 0

  const save = async () => {
    if (!kanSpara || busy) return
    setBusy(true)

    // En ny sort läggs till i katalogen först, så att planteringen har något
    // att peka på — och så att sorten finns kvar till nästa gång.
    const id = skaparNy ? await addVarietyType(namn, '', newColor ?? undefined) : typeId
    onSave({ typeId: id, plantedOn, note: note.trim() })
  }

  return (
    <Modal
      open={open}
      title={planting ? 'Ändra plantering' : 'Lägg till potatis på åkern'}
      onClose={onClose}
    >
      <div className="falt">
        <label htmlFor="plantering-sort">Sort</label>
        <select
          id="plantering-sort"
          value={typeId}
          onChange={(event) => setTypeId(event.target.value)}
        >
          {choices.map((choice) => (
            <option key={choice.id} value={choice.id}>
              {choice.name}
            </option>
          ))}
          <option value={NY_SORT}>+ Lägg till en ny sort…</option>
        </select>
        {!skaparNy && choices.length > 0 && (
          <span className="liten svag">Sorterna kommer från listan under Verktyg.</span>
        )}
      </div>

      {skaparNy && (
        <>
          <div className="falt">
            <label htmlFor="ny-sort-namn">Namn på den nya sorten</label>
            <input
              id="ny-sort-namn"
              type="text"
              value={newName}
              placeholder="t.ex. King Edward"
              onChange={(event) => setNewName(event.target.value)}
            />
            <span className="liten svag">
              Sorten sparas i listan under Verktyg och går att välja direkt nästa gång.
            </span>
          </div>
          <ColorPicker
            label="Färg på kartan"
            value={newColor ?? usedColors[usedColors.length - 1] ?? '#4f6b3a'}
            onChange={setNewColor}
          />
        </>
      )}

      <div className="falt">
        <label htmlFor="plantering-datum">Planterad (kan lämnas tom)</label>
        <input
          id="plantering-datum"
          type="date"
          value={plantedOn ?? ''}
          onChange={(event) => setPlantedOn(event.target.value ? event.target.value : null)}
        />
      </div>

      <div className="falt">
        <label htmlFor="plantering-anteckning">Anteckning om planteringen (kan lämnas tom)</label>
        <input
          id="plantering-anteckning"
          type="text"
          value={note}
          placeholder="t.ex. sättpotatis från Ekgården"
          onChange={(event) => setNote(event.target.value)}
        />
      </div>

      <div className="dialog__knappar">
        <button type="button" className="knapp" onClick={onClose}>
          Avbryt
        </button>
        <button
          type="button"
          className="knapp knapp--stark"
          disabled={!kanSpara || busy}
          onClick={() => void save()}
        >
          Spara
        </button>
      </div>
    </Modal>
  )
}
