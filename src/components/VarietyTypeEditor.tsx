import { useState } from 'react'
import { useStore } from '../data/StoreProvider'
import type { VarietyType } from '../data/types'
import { initialOf } from '../lib/colors'
import { fieldsUsingType, inCatalogueOrder } from '../lib/varieties'
import { ColorPicker } from './ColorPicker'
import { ConfirmDialog } from './ConfirmDialog'
import { Modal } from './Modal'

/**
 * Gårdens potatissorter. Listan här är den som går att välja ur när något ska
 * planteras på en åker, och en sort som skapas direkt på en åker hamnar också
 * här. Namn och färg gäller överallt sorten står.
 */
export function VarietyTypeEditor() {
  const { snapshot, addVarietyType, updateVarietyType, removeVarietyType } = useStore()
  const types = inCatalogueOrder(snapshot.varietyTypes)

  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState<VarietyType | null>(null)
  const [draft, setDraft] = useState<VarietyType | null>(null)
  const [removing, setRemoving] = useState<VarietyType | null>(null)

  const closeEdit = () => {
    setEditing(null)
    setDraft(null)
  }

  const saveEdit = () => {
    if (!draft) return
    const name = draft.name.trim()
    if (!name) return
    void updateVarietyType({ ...draft, name, note: draft.note.trim() })
    closeEdit()
  }

  /** Var sorten står just nu, för att kunna säga vad en borttagning kostar. */
  const usage = (type: VarietyType) => {
    const fieldIds = fieldsUsingType(type.id, snapshot.varieties)
    const names = snapshot.fields.filter((f) => fieldIds.includes(f.id)).map((f) => f.name)
    return names
  }

  return (
    <div className="kort" id="potatissorter">
      <div className="kort__rubrik">
        <h2>Potatissorter</h2>
        <p className="liten svag">Sorterna du kan välja bland när du planterar.</p>
      </div>

      {types.length === 0 ? (
        <p className="tomt">
          Inga sorter inlagda än. Lägg till dem här, eller direkt när du planterar på en åker.
        </p>
      ) : (
        <ul className="lista">
          {types.map((type) => {
            const står = usage(type)
            return (
              <li key={type.id} className="listrad">
                <span
                  className="sortknapp__ruta"
                  style={{ backgroundColor: type.color }}
                  aria-hidden="true"
                >
                  {initialOf(type.name)}
                </span>
                <span className="listrad__namn">
                  <strong>{type.name}</strong>
                  {(type.note || står.length > 0) && (
                    <>
                      <br />
                      <span className="liten svag">
                        {type.note}
                        {type.note && står.length > 0 ? ' · ' : ''}
                        {står.length > 0 ? `står på ${står.join(', ')}` : ''}
                      </span>
                    </>
                  )}
                </span>
                <button
                  type="button"
                  className="knapp knapp--liten"
                  onClick={() => {
                    setEditing(type)
                    setDraft({ ...type })
                  }}
                >
                  Ändra
                </button>
                <button
                  type="button"
                  className="knapp knapp--liten knapp--fara"
                  onClick={() => setRemoving(type)}
                >
                  Ta bort
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <form
        className="faltrad"
        style={{ marginTop: '1.25rem' }}
        onSubmit={(event) => {
          event.preventDefault()
          const name = newName.trim()
          if (!name) return
          void addVarietyType(name)
          setNewName('')
        }}
      >
        <div className="falt">
          <label htmlFor="ny-sort">Lägg till potatissort</label>
          <input
            id="ny-sort"
            type="text"
            value={newName}
            placeholder="t.ex. King Edward"
            onChange={(event) => setNewName(event.target.value)}
          />
        </div>
        <button type="submit" className="knapp knapp--stark" disabled={!newName.trim()}>
          Lägg till
        </button>
      </form>

      <Modal open={editing !== null} title="Ändra potatissort" onClose={closeEdit}>
        {draft && (
          <>
            <div className="falt">
              <label htmlFor="sort-namn">Namn</label>
              <input
                id="sort-namn"
                type="text"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
              <span className="liten svag">Namnet ändras överallt sorten står.</span>
            </div>
            <div className="falt">
              <label htmlFor="sort-anteckning">Anteckning om sorten (kan lämnas tom)</label>
              <input
                id="sort-anteckning"
                type="text"
                value={draft.note}
                placeholder="t.ex. mjölig, bra till mos"
                onChange={(event) => setDraft({ ...draft, note: event.target.value })}
              />
            </div>
            <ColorPicker
              label="Färg på kartan"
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
        title="Ta bort potatissort"
        message={
          removing
            ? usage(removing).length > 0
              ? `${removing.name} tas bort ur listan, och rutorna där sorten står töms på ${usage(
                  removing,
                ).join(', ')}.`
              : `${removing.name} tas bort ur listan. Sorten står inte på någon åker, så inga rutor påverkas.`
            : ''
        }
        confirmLabel="Ta bort sorten"
        onConfirm={() => {
          if (removing) void removeVarietyType(removing)
          setRemoving(null)
        }}
        onCancel={() => setRemoving(null)}
      />
    </div>
  )
}
