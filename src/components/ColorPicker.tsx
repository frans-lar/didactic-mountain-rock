import { useId } from 'react'
import { colorName, palette } from '../lib/colors'

interface Props {
  value: string
  onChange: (color: string) => void
  label: string
}

/** Färgval som en rad runda knappar — lättare att träffa än en färgruta. */
export function ColorPicker({ value, onChange, label }: Props) {
  // Etiketten kan innehålla mellanslag och är därför inget dugligt id.
  const labelId = useId()

  return (
    <div className="falt">
      <span id={labelId} style={{ fontWeight: 600, fontSize: '0.95rem' }}>
        {label}
      </span>
      <div className="fargval" role="group" aria-labelledby={labelId}>
        {palette.map((color) => (
          <button
            key={color.value}
            type="button"
            className="fargval__knapp"
            style={{ backgroundColor: color.value }}
            aria-pressed={color.value.toLowerCase() === value.toLowerCase()}
            aria-label={color.name}
            title={color.name}
            onClick={() => onChange(color.value)}
          />
        ))}
      </div>
      <span className="liten svag">Valt: {colorName(value)}</span>
    </div>
  )
}
