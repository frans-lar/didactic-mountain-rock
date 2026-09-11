import { useState } from 'react'
import type { Variety } from '../data/types'
import { nextColor } from '../lib/colors'
import { ColorPicker } from './ColorPicker'
import { Modal } from './Modal'

export interface VarietyDraft {
  name: string
  plantedOn: string | null
  color: string
  note: string
}

interface Props {
  open: boolean
  /** Sorten som ändras, eller null när en ny ska läggas till. */
  variety: Variety | null
  /** Färger som redan används på åkern, så att en ny sort får en egen. */
  usedColors: string[]
  onSave: (draft: VarietyDraft) => void
  onClose: () => void
}

const emptyDraft = (usedColors: string[]): VarietyDraft => ({
  name: '',
  plantedOn: null,
  color: nextColor(usedColors),
  note: '',
})

/** Formulär för att lägga till eller ändra en potatissort. */
export function VarietyForm({ open, variety, usedColors, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<VarietyDraft>(() => emptyDraft(usedColors))
  // Nollställer formuläret varje gång dialogen öppnas. Att stängningen ingår i
  // nyckeln är poängen: annars skulle två sorter som läggs till efter varandra
  // dela samma nyckel ("ny"), och den andra ärva färg och datum från den första.
  const [key, setKey] = useState<string>('')
  const wanted = `${variety ? variety.id : 'ny'}:${open}`
  if (key !== wanted) {
    // Nyckeln följer med även när dialogen stängs, så att nästa öppning
    // alltid ser en ny nyckel och verkligen nollställer fälten.
    setKey(wanted)
    if (open) {
      setDraft(
        variety
          ? {
              name: variety.name,
              plantedOn: variety.plantedOn,
              color: variety.color,
              note: variety.note,
            }
          : emptyDraft(usedColors),
      )
    }
  }

  const name = draft.name.trim()

  return (
    <Modal
      open={open}
      title={variety ? 'Ändra potatissort' : 'Lägg till potatissort'}
      onClose={onClose}
    >
      <div className="falt">
        <label htmlFor="sort-namn">Sort</label>
        <input
          id="sort-namn"
          type="text"
          value={draft.name}
          placeholder="t.ex. King Edward"
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>

      <div className="falt">
        <label htmlFor="sort-datum">Planterad (kan lämnas tom)</label>
        <input
          id="sort-datum"
          type="date"
          value={draft.plantedOn ?? ''}
          onChange={(event) =>
            setDraft({ ...draft, plantedOn: event.target.value ? event.target.value : null })
          }
        />
      </div>

      <div className="falt">
        <label htmlFor="sort-anteckning">Anteckning (kan lämnas tom)</label>
        <input
          id="sort-anteckning"
          type="text"
          value={draft.note}
          placeholder="t.ex. sättpotatis från Ekgården"
          onChange={(event) => setDraft({ ...draft, note: event.target.value })}
        />
      </div>

      <ColorPicker
        label="Färg på kartan"
        value={draft.color}
        onChange={(color) => setDraft({ ...draft, color })}
      />

      <div className="dialog__knappar">
        <button type="button" className="knapp" onClick={onClose}>
          Avbryt
        </button>
        <button
          type="button"
          className="knapp knapp--stark"
          disabled={!name}
          onClick={() => onSave({ ...draft, name })}
        >
          Spara
        </button>
      </div>
    </Modal>
  )
}
