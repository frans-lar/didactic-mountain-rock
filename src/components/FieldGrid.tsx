import { useEffect, useRef, useState } from 'react'
import type { Field, Variety } from '../data/types'
import { initialOf } from '../lib/colors'
import { displaySize, handlePlacement, plantingRowForTrack, storedCoord } from '../lib/grid'

interface Props {
  field: Field
  varieties: Variety[]
  /** Sorten som målas ut, eller null för att sudda. */
  selected: Variety | null
  /** Tar en odlingsrad, inte en skärmrad. */
  onFillRow: (row: number) => void
  /** Tar plats i den lagrade matrisen, inte på skärmen. */
  onSetCell: (row: number, col: number) => void
}

/**
 * Åkerkartan. Varje odlingsrad har ett handtag som fyller hela raden — det är
 * det vanliga arbetssättet. Enstaka rutor går att klicka på för rader som
 * delas av två sorter. Samma läge hela tiden, inget att växla mellan.
 *
 * Är åkern vriden ritas rutnätet vridet medan väderstrecken står stilla.
 * Odlingsraderna följer med, så efter ett kvarts varv löper de uppifrån och
 * ner och handtagen flyttar upp ovanför kolumnerna.
 */
export function FieldGrid({ field, varieties, selected, onFillRow, onSetCell }: Props) {
  const byId = new Map(varieties.map((v) => [v.id, v]))
  const { rows: displayRows, cols: displayCols } = displaySize(field)
  const placement = handlePlacement(field)

  // Rutorna krymper när åkern är bred, men aldrig under 30 px.
  const size = displayCols > 16 ? 30 : displayCols > 11 ? 36 : 44
  const label = selected ? selected.name : 'tom jord'

  // På smala skärmar får rutnätet scrolla i sidled. Att det går att dra syns
  // inte av sig självt, så en rad text säger det när det behövs.
  const frame = useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = useState(false)

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const measure = () => setScrollable(element.scrollWidth > element.clientWidth + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [displayCols, displayRows])

  const rowHandle = (track: number, text: string) => {
    const plantingRow = plantingRowForTrack(field, track)
    return (
      <button
        type="button"
        className={`rutnat__handtag rutnat__handtag--${placement}`}
        onClick={() => onFillRow(plantingRow)}
        title={`Fyll hela rad ${plantingRow + 1} med ${label}`}
        aria-label={`Fyll hela rad ${plantingRow + 1} med ${label}`}
      >
        {text}
      </button>
    )
  }

  const cell = (i: number, j: number) => {
    const { row, col } = storedCoord(field, i, j)
    const id = field.cells[row]?.[col] ?? null
    const variety = id ? byId.get(id) : undefined
    const plats = `Rad ${row + 1}, ruta ${col + 1}`
    return (
      <button
        key={j}
        type="button"
        className={variety ? 'ruta' : 'ruta ruta--tom'}
        style={variety ? { backgroundColor: variety.color } : undefined}
        onClick={() => onSetCell(row, col)}
        title={`${plats}: ${variety ? variety.name : 'tom'}`}
        aria-label={`${plats}: ${variety ? variety.name : 'tom'}. Sätt till ${label}.`}
      >
        {variety ? initialOf(variety.name) : ''}
      </button>
    )
  }

  const grid = (
    <div className="rutnat-ram" ref={frame}>
      <div
        className="rutnat"
        style={{
          gridTemplateColumns: `auto repeat(${displayCols}, ${size}px)`,
          ['--ruta' as string]: `${size}px`,
        }}
      >
        {placement === 'top' && (
          // Hörnrutan förklarar vad siffrorna ovanför kolumnerna betyder.
          <div style={{ display: 'contents' }}>
            <span className="rutnat__horn">Rad</span>
            {Array.from({ length: displayCols }, (_, j) => (
              <div key={`handtag-${j}`} style={{ display: 'contents' }}>
                {rowHandle(j, String(plantingRowForTrack(field, j) + 1))}
              </div>
            ))}
          </div>
        )}

        {Array.from({ length: displayRows }, (_, i) => (
          <div key={i} style={{ display: 'contents' }}>
            {placement === 'left' ? (
              rowHandle(i, `Rad ${plantingRowForTrack(field, i) + 1}`)
            ) : (
              <span className="rutnat__tomtHorn" aria-hidden="true" />
            )}
            {Array.from({ length: displayCols }, (_, j) => cell(i, j))}
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <>
      {/* Väderstrecken ligger utanför den scrollande ytan, så att de står
          kvar även när rutnätet dras i sidled på en smal skärm. */}
      <div className="vaderstreck">
        <span className="vaderstreck__etikett vaderstreck__etikett--norr">↑ Norr</span>
        <span className="vaderstreck__etikett vaderstreck__etikett--vaster">Väster</span>
        {grid}
        <span className="vaderstreck__etikett vaderstreck__etikett--oster">Öster</span>
        <span className="vaderstreck__etikett vaderstreck__etikett--soder">Söder ↓</span>
      </div>
      {scrollable && <p className="liten svag">← Dra i sidled för att se hela åkern →</p>}
    </>
  )
}
