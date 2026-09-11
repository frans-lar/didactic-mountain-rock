import type { Field, PlantedVariety } from '../data/types'
import { initialOf } from '../lib/colors'
import { cellCounts, rotationLabel } from '../lib/grid'
import { FieldGrid } from './FieldGrid'

interface Props {
  field: Field
  varieties: PlantedVariety[]
  onOpen: () => void
}

/**
 * En åker på översikten: kartan som den ser ut, vilka sorter som står där,
 * och vägen vidare till åkerns egen sida. Ingenting går att ändra härifrån —
 * översikten ska gå att ögna igenom utan att något råkar flyttas.
 */
export function FieldSummary({ field, varieties, onOpen }: Props) {
  const counts = cellCounts(field)
  const vriden = rotationLabel(field.rotation)

  return (
    <section className="kort" aria-labelledby={`oversikt-${field.id}`}>
      <div className="akerkort__rubrik">
        <h2 id={`oversikt-${field.id}`}>{field.name}</h2>
        <p className="liten svag">
          {field.rows} {field.rows === 1 ? 'rad' : 'rader'} × {field.cols}{' '}
          {field.cols === 1 ? 'ruta' : 'rutor'}
          {vriden ? ` · ${vriden}` : ''}
        </p>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <FieldGrid
          field={field}
          varieties={varieties}
          selected={null}
          readOnly
          onFillRow={() => undefined}
          onSetCell={() => undefined}
        />
      </div>

      {varieties.length > 0 ? (
        <ul className="legend--kompakt" style={{ marginTop: '1rem' }}>
          {varieties.map((variety) => {
            const count = counts.get(variety.id) ?? 0
            return (
              <li key={variety.id} className="legendpost">
                <span
                  className="sortknapp__ruta"
                  style={{ backgroundColor: variety.color }}
                  aria-hidden="true"
                >
                  {initialOf(variety.name)}
                </span>
                <span>
                  <strong>{variety.name}</strong>{' '}
                  <span className="svag">
                    · {count} {count === 1 ? 'ruta' : 'rutor'}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="liten svag" style={{ marginTop: '1rem' }}>
          Inga potatissorter inlagda på den här åkern än.
        </p>
      )}

      <div className="rad" style={{ marginTop: '1.25rem' }}>
        <button type="button" className="knapp" onClick={onOpen}>
          Öppna {field.name}
        </button>
      </div>
    </section>
  )
}
