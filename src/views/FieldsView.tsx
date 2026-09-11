import { useState } from 'react'
import { FieldCard } from '../components/FieldCard'
import { FieldSummary } from '../components/FieldSummary'
import { Modal } from '../components/Modal'
import { useStore } from '../data/StoreProvider'
import { MAX_SIZE, MIN_SIZE, clampSize } from '../lib/grid'

/**
 * Åkrarna i två lägen. Översikten visar bara kartorna, så att det går att se
 * vad som står var utan att leta. Öppnar man en åker får den en egen sida där
 * allt som rör just den åkern finns samlat.
 */
export function FieldsView() {
  const { snapshot, addField } = useStore()
  const fields = [...snapshot.fields].sort((a, b) => a.position - b.position)

  const [openId, setOpenId] = useState<string | null>(null)
  // Slår upp åkern på nytt varje gång: har någon annan tagit bort den medan
  // den var öppen faller vi tillbaka till översikten av sig själv.
  const open = openId ? (fields.find((f) => f.id === openId) ?? null) : null

  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [rows, setRows] = useState('6')
  const [cols, setCols] = useState('10')
  const trimmed = name.trim()

  const varietiesFor = (fieldId: string) =>
    snapshot.varieties
      .filter((v) => v.fieldId === fieldId)
      .sort((a, b) => a.name.localeCompare(b.name, 'sv'))

  const create = () => {
    if (!trimmed) return
    void addField(trimmed, clampSize(Number(rows)), clampSize(Number(cols)))
    setName('')
    setRows('6')
    setCols('10')
    setAdding(false)
  }

  if (open) {
    return (
      <div className="stack">
        <div>
          <button type="button" className="knapp" onClick={() => setOpenId(null)}>
            ← Tillbaka till åkrarna
          </button>
        </div>
        <FieldCard field={open} varieties={varietiesFor(open.id)} />
      </div>
    )
  }

  return (
    <div className="stack">
      {fields.length === 0 ? (
        <div className="kort">
          <h2>Inga åkrar än</h2>
          <p className="svag" style={{ marginTop: '0.75rem' }}>
            Lägg till din första åker, så ritas den upp som ett rutnät där du kan visa vilken
            potatissort som står var.
          </p>
          <div className="rad" style={{ marginTop: '1.25rem' }}>
            <button type="button" className="knapp knapp--stark" onClick={() => setAdding(true)}>
              + Lägg till åker
            </button>
          </div>
        </div>
      ) : (
        <>
          {fields.map((field) => (
            <FieldSummary
              key={field.id}
              field={field}
              varieties={varietiesFor(field.id)}
              onOpen={() => setOpenId(field.id)}
            />
          ))}
          <div className="rad">
            <button type="button" className="knapp knapp--stark" onClick={() => setAdding(true)}>
              + Lägg till åker
            </button>
            <span className="liten svag">
              Öppna en åker för att måla i den, ändra storlek, vrida den eller ta bort den.
            </span>
          </div>
        </>
      )}

      <Modal open={adding} title="Lägg till åker" onClose={() => setAdding(false)}>
        <div className="falt">
          <label htmlFor="ny-aker-namn">Namn på åkern</label>
          <input
            id="ny-aker-namn"
            type="text"
            value={name}
            placeholder="t.ex. Övre åkern"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="faltrad">
          <div className="falt falt--kort">
            <label htmlFor="ny-aker-rader">Antal rader</label>
            <input
              id="ny-aker-rader"
              type="number"
              min={MIN_SIZE}
              max={MAX_SIZE}
              value={rows}
              onChange={(event) => setRows(event.target.value)}
            />
          </div>
          <div className="falt falt--kort">
            <label htmlFor="ny-aker-rutor">Rutor per rad</label>
            <input
              id="ny-aker-rutor"
              type="number"
              min={MIN_SIZE}
              max={MAX_SIZE}
              value={cols}
              onChange={(event) => setCols(event.target.value)}
            />
          </div>
        </div>
        <p className="liten svag">Storleken går att ändra i efterhand.</p>
        <div className="dialog__knappar">
          <button type="button" className="knapp" onClick={() => setAdding(false)}>
            Avbryt
          </button>
          <button type="button" className="knapp knapp--stark" disabled={!trimmed} onClick={create}>
            Lägg till
          </button>
        </div>
      </Modal>
    </div>
  )
}
