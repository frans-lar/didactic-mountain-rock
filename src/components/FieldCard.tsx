import { useState } from 'react'
import { useStore } from '../data/StoreProvider'
import type { Field, PlantedVariety } from '../data/types'
import { initialOf } from '../lib/colors'
import {
  MAX_SIZE,
  MIN_SIZE,
  cellCounts,
  cellsLostByResize,
  clampSize,
  emptyCount,
  fillRow,
  rotationLabel,
  setCell,
} from '../lib/grid'
import { formatDate } from '../lib/weeks'
import { inCatalogueOrder } from '../lib/varieties'
import { ConfirmDialog } from './ConfirmDialog'
import { FieldGrid } from './FieldGrid'
import { Modal } from './Modal'
import { VarietyForm } from './VarietyForm'

interface Props {
  field: Field
  varieties: PlantedVariety[]
}

/** En åker: rutnät, sortpalett, sortlista och inställningar. */
export function FieldCard({ field, varieties }: Props) {
  const {
    snapshot,
    setFieldCells,
    renameField,
    resizeField,
    rotateField,
    resetField,
    removeField,
    addVariety,
    updateVariety,
    removeVariety,
  } = useStore()

  // null betyder sudda. Valet ligger i komponenten eftersom det är ett
  // arbetsläge, inte något som ska sparas.
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = varieties.find((v) => v.id === selectedId) ?? null

  const [editingVariety, setEditingVariety] = useState<PlantedVariety | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [removingVariety, setRemovingVariety] = useState<PlantedVariety | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [removingField, setRemovingField] = useState(false)
  const [resetting, setResetting] = useState(false)

  // Sorter att välja bland: hela katalogen, men de som redan står på åkern
  // utgår, så att samma sort inte hamnar där två gånger. Vid ändring måste
  // planteringens egen sort finnas kvar i listan för att kunna visas.
  const planted = new Set(varieties.map((v) => v.typeId))
  const choices = inCatalogueOrder(snapshot.varietyTypes).filter(
    (t) => !planted.has(t.id) || t.id === editingVariety?.typeId,
  )

  const counts = cellCounts(field)
  const free = emptyCount(field)

  const paint = (varietyId: string | null, apply: (id: string | null) => (string | null)[][]) => {
    void setFieldCells(field, apply(varietyId))
  }

  return (
    <section className="kort" aria-labelledby={`aker-${field.id}`}>
      <div className="akerkort__rubrik">
        <h2 id={`aker-${field.id}`}>{field.name}</h2>
        <p className="liten svag">
          {field.rows} {field.rows === 1 ? 'rad' : 'rader'} × {field.cols}{' '}
          {field.cols === 1 ? 'ruta' : 'rutor'} · {free} {free === 1 ? 'tom ruta' : 'tomma rutor'}
          {rotationLabel(field.rotation) ? ` · ${rotationLabel(field.rotation)}` : ''}
        </p>
      </div>

      {varieties.length === 0 ? (
        <p className="tomt" style={{ marginTop: '1rem' }}>
          Plantera en potatissort på åkern för att kunna rita upp den.
        </p>
      ) : (
        <>
          <div className="valj" style={{ marginTop: '1rem' }}>
            <p className="valj__rubrik" id={`palett-${field.id}`}>
              1. Välj vad du vill måla med
            </p>
            <div className="valj__lista" role="group" aria-labelledby={`palett-${field.id}`}>
              {varieties.map((variety) => (
                <button
                  key={variety.id}
                  type="button"
                  className="sortknapp"
                  aria-pressed={selectedId === variety.id}
                  onClick={() => setSelectedId(variety.id)}
                >
                  <span
                    className="sortknapp__ruta"
                    style={{ backgroundColor: variety.color }}
                    aria-hidden="true"
                  >
                    {initialOf(variety.name)}
                  </span>
                  {variety.name}
                </button>
              ))}
              <button
                type="button"
                className="sortknapp"
                aria-pressed={selectedId === null}
                onClick={() => setSelectedId(null)}
              >
                <span className="sortknapp__ruta sortknapp__ruta--tom" aria-hidden="true" />
                Sudda
              </button>
            </div>
            <p className="liten svag" style={{ marginTop: '0.6rem' }}>
              2. Tryck på <strong>Rad 1</strong>, <strong>Rad 2</strong> … för att fylla en hel
              rad, eller på en enskild ruta för att bara ändra den.
            </p>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <FieldGrid
              field={field}
              varieties={varieties}
              selected={selected}
              onFillRow={(row) => paint(selectedId, (id) => fillRow(field, row, id))}
              onSetCell={(row, col) => paint(selectedId, (id) => setCell(field, row, col, id))}
            />
            <div className="vrid">
              <button
                type="button"
                className="knapp knapp--liten"
                onClick={() => void rotateField(field)}
              >
                ⟳ Vrid åkern ett kvarts varv
              </button>
              <span className="liten svag">
                Väderstrecken står stilla — åkern vrids under dem, så att kartan kan läggas åt
                samma håll som åkern ligger i verkligheten.
              </span>
            </div>
          </div>
        </>
      )}

      <div style={{ marginTop: '1.5rem' }}>
        <h3>Potatissorter på {field.name}</h3>
        {varieties.length === 0 ? (
          <p className="svag" style={{ marginTop: '0.5rem' }}>
            Inga sorter tillagda än.
          </p>
        ) : (
          <ul className="legend" style={{ marginTop: '0.75rem' }}>
            {varieties.map((variety) => {
              const count = counts.get(variety.id) ?? 0
              return (
                <li key={variety.id} className="legend__post">
                  <span
                    className="sortknapp__ruta"
                    style={{ backgroundColor: variety.color }}
                    aria-hidden="true"
                  >
                    {initialOf(variety.name)}
                  </span>
                  <span className="legend__text">
                    <span className="legend__namn">{variety.name}</span>
                    <br />
                    <span className="liten svag">
                      {count} {count === 1 ? 'ruta' : 'rutor'}
                      {variety.plantedOn ? ` · planterad ${formatDate(variety.plantedOn)}` : ''}
                      {variety.note ? ` · ${variety.note}` : ''}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="knapp knapp--liten"
                    onClick={() => {
                      setEditingVariety(variety)
                      setFormOpen(true)
                    }}
                  >
                    Ändra
                  </button>
                  <button
                    type="button"
                    className="knapp knapp--liten knapp--fara"
                    onClick={() => setRemovingVariety(variety)}
                  >
                    Ta bort
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <div className="rad" style={{ marginTop: '1.25rem' }}>
          <button
            type="button"
            className="knapp knapp--stark"
            onClick={() => {
              setEditingVariety(null)
              setFormOpen(true)
            }}
          >
            + Plantera potatis
          </button>
          <button type="button" className="knapp" onClick={() => setSettingsOpen(true)}>
            Ändra åkern
          </button>
          <button
            type="button"
            className="knapp"
            onClick={() => setResetting(true)}
            disabled={free === field.rows * field.cols}
          >
            Återställ åkern
          </button>
        </div>
      </div>

      <VarietyForm
        open={formOpen}
        planting={editingVariety}
        choices={choices}
        usedColors={snapshot.varietyTypes.map((t) => t.color)}
        onClose={() => setFormOpen(false)}
        onSave={(input) => {
          if (editingVariety) {
            void updateVariety({ ...editingVariety, ...input })
          } else {
            void addVariety(field, input)
          }
          setFormOpen(false)
        }}
      />

      <ConfirmDialog
        open={removingVariety !== null}
        title="Ta bort planteringen"
        message={
          removingVariety
            ? `${removingVariety.name} tas bort från ${field.name}, och dess ${
                counts.get(removingVariety.id) ?? 0
              } rutor blir tomma. Sorten finns kvar i listan under Verktyg.`
            : ''
        }
        confirmLabel="Ta bort från åkern"
        onConfirm={() => {
          if (removingVariety) void removeVariety(field, removingVariety)
          if (removingVariety?.id === selectedId) setSelectedId(null)
          setRemovingVariety(null)
        }}
        onCancel={() => setRemovingVariety(null)}
      />

      <FieldSettings
        field={field}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onRename={(name) => void renameField(field, name)}
        onResize={(rows, cols) => void resizeField(field, rows, cols)}
        onRemove={() => {
          setSettingsOpen(false)
          setRemovingField(true)
        }}
      />

      <ConfirmDialog
        open={resetting}
        title="Återställ åkern"
        message={`Alla ${
          field.rows * field.cols - free
        } ifyllda rutor på ${field.name} töms, så att kartan blir tom. Sorterna som är inlagda på åkern ligger kvar, så du kan måla om direkt.`}
        confirmLabel="Töm alla rutor"
        onConfirm={() => {
          setResetting(false)
          void resetField(field)
        }}
        onCancel={() => setResetting(false)}
      />

      <ConfirmDialog
        open={removingField}
        title="Ta bort åker"
        message={`${field.name} tas bort med hela rutnätet och alla ${varieties.length} ${
          varieties.length === 1 ? 'sort' : 'sorter'
        } som hör till åkern. Det går inte att ångra.`}
        confirmLabel="Ta bort åkern"
        onConfirm={() => {
          setRemovingField(false)
          void removeField(field.id)
        }}
        onCancel={() => setRemovingField(false)}
      />
    </section>
  )
}

interface SettingsProps {
  field: Field
  open: boolean
  onClose: () => void
  onRename: (name: string) => void
  onResize: (rows: number, cols: number) => void
  onRemove: () => void
}

/** Namn, storlek och borttagning av en åker. */
function FieldSettings({ field, open, onClose, onRename, onResize, onRemove }: SettingsProps) {
  const [name, setName] = useState(field.name)
  const [rows, setRows] = useState(String(field.rows))
  const [cols, setCols] = useState(String(field.cols))
  const [key, setKey] = useState('')

  // Fälten fylls om när dialogen öppnas, så att avbrutna ändringar inte dröjer sig kvar.
  const wanted = `${field.id}:${open}`
  if (key !== wanted) {
    setKey(wanted)
    if (open) {
      setName(field.name)
      setRows(String(field.rows))
      setCols(String(field.cols))
    }
  }

  const nextRows = clampSize(Number(rows))
  const nextCols = clampSize(Number(cols))
  const trimmed = name.trim()
  const lost = cellsLostByResize(field, nextRows, nextCols)
  const sizeChanged = nextRows !== field.rows || nextCols !== field.cols
  const nameChanged = trimmed !== field.name && trimmed.length > 0

  return (
    <Modal open={open} title={`Ändra ${field.name}`} onClose={onClose}>
      <div className="falt">
        <label htmlFor={`aker-namn-${field.id}`}>Namn på åkern</label>
        <input
          id={`aker-namn-${field.id}`}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className="faltrad">
        <div className="falt falt--kort">
          <label htmlFor={`aker-rader-${field.id}`}>Antal rader</label>
          <input
            id={`aker-rader-${field.id}`}
            type="number"
            min={MIN_SIZE}
            max={MAX_SIZE}
            value={rows}
            onChange={(event) => setRows(event.target.value)}
          />
        </div>
        <div className="falt falt--kort">
          <label htmlFor={`aker-rutor-${field.id}`}>Rutor per rad</label>
          <input
            id={`aker-rutor-${field.id}`}
            type="number"
            min={MIN_SIZE}
            max={MAX_SIZE}
            value={cols}
            onChange={(event) => setCols(event.target.value)}
          />
        </div>
      </div>

      {lost > 0 && (
        <p
          className="remsa remsa--info"
          style={{ borderRadius: 'var(--radie)', border: '2px solid var(--varning-kant)' }}
        >
          Om du krymper åkern till {nextRows} × {nextCols} försvinner {lost}{' '}
          {lost === 1 ? 'ifylld ruta' : 'ifyllda rutor'}.
        </p>
      )}

      <div className="dialog__knappar">
        <button type="button" className="knapp knapp--fara" onClick={onRemove}>
          Ta bort åkern
        </button>
        <button type="button" className="knapp" onClick={onClose}>
          Avbryt
        </button>
        <button
          type="button"
          className="knapp knapp--stark"
          disabled={!nameChanged && !sizeChanged}
          onClick={() => {
            if (nameChanged) onRename(trimmed)
            if (sizeChanged) onResize(nextRows, nextCols)
            onClose()
          }}
        >
          Spara
        </button>
      </div>
    </Modal>
  )
}
