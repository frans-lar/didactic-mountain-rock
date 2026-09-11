import { useEffect, useRef, useState } from 'react'
import type { Field, Variety } from '../data/types'
import { initialOf } from '../lib/colors'

interface Props {
  field: Field
  varieties: Variety[]
  /** Sorten som målas ut, eller null för att sudda. */
  selected: Variety | null
  onFillRow: (row: number) => void
  onSetCell: (row: number, col: number) => void
}

/**
 * Åkerkartan. Varje rad har ett handtag till vänster som fyller hela raden —
 * det är det vanliga arbetssättet. Enstaka rutor går att klicka på för rader
 * som delas av två sorter. Samma läge hela tiden, inget att växla mellan.
 */
export function FieldGrid({ field, varieties, selected, onFillRow, onSetCell }: Props) {
  const byId = new Map(varieties.map((v) => [v.id, v]))
  // Rutorna krymper när åkern är bred, men aldrig under 30 px.
  const size = field.cols > 16 ? 30 : field.cols > 11 ? 36 : 44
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
  }, [field.cols, field.rows])

  const grid = (
    <div className="rutnat-ram" ref={frame}>
      <div
        className="rutnat"
        style={{
          gridTemplateColumns: `auto repeat(${field.cols}, ${size}px)`,
          ['--ruta' as string]: `${size}px`,
        }}
      >
        {field.cells.map((row, r) => (
          <div key={r} style={{ display: 'contents' }}>
            <button
              type="button"
              className="rutnat__handtag"
              onClick={() => onFillRow(r)}
              title={`Fyll hela rad ${r + 1} med ${label}`}
              aria-label={`Fyll hela rad ${r + 1} med ${label}`}
            >
              Rad {r + 1}
            </button>
            {row.map((cell, c) => {
              const variety = cell ? byId.get(cell) : undefined
              return (
                <button
                  key={c}
                  type="button"
                  className={variety ? 'ruta' : 'ruta ruta--tom'}
                  style={variety ? { backgroundColor: variety.color } : undefined}
                  onClick={() => onSetCell(r, c)}
                  title={
                    variety
                      ? `Rad ${r + 1}, ruta ${c + 1}: ${variety.name}`
                      : `Rad ${r + 1}, ruta ${c + 1}: tom`
                  }
                  aria-label={`Rad ${r + 1}, ruta ${c + 1}: ${
                    variety ? variety.name : 'tom'
                  }. Sätt till ${label}.`}
                >
                  {variety ? initialOf(variety.name) : ''}
                </button>
              )
            })}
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
