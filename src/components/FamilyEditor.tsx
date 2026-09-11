import { useState } from 'react'
import { useStore } from '../data/StoreProvider'
import type { Family } from '../data/types'
import { inRotationOrder } from '../lib/rotation'
import { ColorPicker } from './ColorPicker'
import { ConfirmDialog } from './ConfirmDialog'
import { Modal } from './Modal'

/**
 * De ansvariga: lägg till, byt namn, färgsätt, flytta och ta bort. En ansvarig
 * kan vara en hel familj eller en enskild person, så namnet skrivs ut precis
 * som det matats in — utan påhängt "Familjen".
 */
export function FamilyEditor() {
  const { snapshot, addFamily, updateFamily, removeFamily, moveFamily } = useStore()
  const families = inRotationOrder(snapshot.families)

  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState<Family | null>(null)
  const [draft, setDraft] = useState<Family | null>(null)
  const [removing, setRemoving] = useState<Family | null>(null)

  const startEdit = (family: Family) => {
    setEditing(family)
    setDraft({ ...family })
  }

  const closeEdit = () => {
    setEditing(null)
    setDraft(null)
  }

  const saveEdit = () => {
    if (!draft) return
    const name = draft.name.trim()
    if (!name) return
    void updateFamily({ ...draft, name })
    closeEdit()
  }

  return (
    <div className="kort" id="ansvariga">
      <div className="kort__rubrik">
        <h2>Ansvariga</h2>
        <p className="liten svag">Ordningen nedan är turordningen för hönsansvaret.</p>
      </div>

      {families.length === 0 ? (
        <p className="tomt">Inga ansvariga tillagda än.</p>
      ) : (
        <ul className="lista">
          {families.map((family, index) => (
            <li key={family.id} className="listrad">
              <span className="listrad__ordning" aria-hidden="true">
                {index + 1}.
              </span>
              <span className="prick" style={{ backgroundColor: family.color }} aria-hidden="true" />
              <span className="listrad__namn">
                <strong>{family.name}</strong>
              </span>
              <button
                type="button"
                className="knapp knapp--liten"
                onClick={() => void moveFamily(family.id, -1)}
                disabled={index === 0}
                aria-label={`Flytta ${family.name} tidigare i turordningen`}
              >
                ↑ Tidigare
              </button>
              <button
                type="button"
                className="knapp knapp--liten"
                onClick={() => void moveFamily(family.id, 1)}
                disabled={index === families.length - 1}
                aria-label={`Flytta ${family.name} senare i turordningen`}
              >
                ↓ Senare
              </button>
              <button
                type="button"
                className="knapp knapp--liten"
                onClick={() => startEdit(family)}
              >
                Ändra
              </button>
              <button
                type="button"
                className="knapp knapp--liten knapp--fara"
                onClick={() => setRemoving(family)}
              >
                Ta bort
              </button>
            </li>
          ))}
        </ul>
      )}

      <form
        className="faltrad"
        style={{ marginTop: '1.25rem' }}
        onSubmit={(event) => {
          event.preventDefault()
          const name = newName.trim()
          if (!name) return
          void addFamily(name)
          setNewName('')
        }}
      >
        <div className="falt">
          <label htmlFor="ny-familj">Lägg till ansvarig</label>
          <input
            id="ny-familj"
            type="text"
            value={newName}
            placeholder="t.ex. Andersson eller Erik"
            onChange={(event) => setNewName(event.target.value)}
          />
        </div>
        <button type="submit" className="knapp knapp--stark" disabled={!newName.trim()}>
          Lägg till
        </button>
      </form>

      <Modal open={editing !== null} title="Ändra ansvarig" onClose={closeEdit}>
        {draft && (
          <>
            <div className="falt">
              <label htmlFor="familj-namn">Namn</label>
              <input
                id="familj-namn"
                type="text"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </div>
            <ColorPicker
              label="Färg i schemat"
              value={draft.color}
              onChange={(color) => setDraft({ ...draft, color })}
            />
            <div className="dialog__knappar">
              <button type="button" className="knapp" onClick={closeEdit}>
                Avbryt
              </button>
              <button
                type="button"
                className="knapp knapp--stark"
                onClick={saveEdit}
                disabled={!draft.name.trim()}
              >
                Spara
              </button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title="Ta bort ansvarig"
        message={
          removing
            ? `${removing.name} tas bort ur turordningen, och veckor som ändrats till dem går tillbaka till turordningen. Resten av schemat räknas om eftersom ansvaret nu delas av färre.`
            : ''
        }
        confirmLabel="Ta bort familjen"
        onConfirm={() => {
          if (removing) void removeFamily(removing.id)
          setRemoving(null)
        }}
        onCancel={() => setRemoving(null)}
      />
    </div>
  )
}
