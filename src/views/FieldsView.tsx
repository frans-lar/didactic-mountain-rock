import { useState } from 'react'
import { FieldCard } from '../components/FieldCard'
import { Modal } from '../components/Modal'
import { useStore } from '../data/StoreProvider'
import { MAX_SIZE, MIN_SIZE, clampSize } from '../lib/grid'

/** Åkrarna: ett kort per åker, plus möjligheten att lägga till en ny. */
export function FieldsView() {
  const { snapshot, addField } = useStore()
  const fields = [...snapshot.fields].sort((a, b) => a.position - b.position)

  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [rows, setRows] = useState('6')
  const [cols, setCols] = useState('10')

  const trimmed = name.trim()

  const create = () => {
    if (!trimmed) return
    void addField(trimmed, clampSize(Number(rows)), clampSize(Number(cols)))
    setName('')
    setRows('6')
    setCols('10')
    setOpen(false)
  }

  return (
    <div className="stack">
      <div className="kort">
        <div className="kort__rubrik">
          <h2>Potatisåkrar</h2>
          <p className="liten svag">
            {fields.length} {fields.length === 1 ? 'åker' : 'åkrar'}
          </p>
        </div>
        <p className="svag">
          Varje åker ritas upp som ett rutnät. Du väljer en potatissort och fyller rader eller
          enstaka rutor med den, så syns det vad som står var.
        </p>
        <div className="rad" style={{ marginTop: '1.25rem' }}>
          <button type="button" className="knapp knapp--stark" onClick={() => setOpen(true)}>
            + Lägg till åker
          </button>
        </div>
      </div>

      {fields.length === 0 ? (
        <p className="tomt">Inga åkrar tillagda än.</p>
      ) : (
        fields.map((field) => (
          <FieldCard
            key={field.id}
            field={field}
            varieties={snapshot.varieties
              .filter((v) => v.fieldId === field.id)
              .sort((a, b) => a.name.localeCompare(b.name, 'sv'))}
          />
        ))
      )}

      <Modal open={open} title="Lägg till åker" onClose={() => setOpen(false)}>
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
          <button type="button" className="knapp" onClick={() => setOpen(false)}>
            Avbryt
          </button>
          <button
            type="button"
            className="knapp knapp--stark"
            disabled={!trimmed}
            onClick={create}
          >
            Lägg till
          </button>
        </div>
      </Modal>
    </div>
  )
}
