import { useState } from 'react'
import { useStore } from '../data/StoreProvider'
import { inRotationOrder, rotationFor } from '../lib/rotation'
import { addWeeksToKey, currentWeek, weeksInYear } from '../lib/weeks'

/**
 * Ställer in var turordningen börjar: vilken vecka, och vilken familj som
 * har den veckan. Familjen väljs genom att flytta den först i turordningen,
 * så det finns bara ett ställe där ordningen bestäms.
 */
export function RotationSettings() {
  const { snapshot, setAnchor } = useStore()
  const { families, settings } = snapshot
  const ordered = inRotationOrder(families)

  const [year, setYear] = useState(String(settings.anchorYear))
  const [week, setWeek] = useState(String(settings.anchorWeek))

  const parsedYear = Number(year)
  const parsedWeek = Number(week)
  const yearOk = Number.isInteger(parsedYear) && parsedYear >= 2020 && parsedYear <= 2100
  const weekOk =
    Number.isInteger(parsedWeek) && parsedWeek >= 1 && parsedWeek <= (yearOk ? weeksInYear(parsedYear) : 53)
  const valid = yearOk && weekOk
  const changed = parsedYear !== settings.anchorYear || parsedWeek !== settings.anchorWeek

  // Förhandsvisningen räknas på det som står i fälten, inte på det sparade,
  // så att effekten syns innan man trycker Spara.
  const preview = valid
    ? [0, 1, 2, 3, 4, 5].map((offset) => {
        const key = addWeeksToKey({ year: parsedYear, week: parsedWeek }, offset)
        return {
          key,
          family: rotationFor(key, families, { anchorYear: parsedYear, anchorWeek: parsedWeek }),
        }
      })
    : []

  const thisWeek = currentWeek()

  return (
    <div className="kort">
      <div className="kort__rubrik">
        <h2>Var turordningen börjar</h2>
      </div>
      <p className="svag">
        Turordningen räknas framåt och bakåt från den här veckan.{' '}
        {ordered.length > 0 ? (
          <>
            Familjen <strong>{ordered[0].name}</strong> har startveckan. Vill du att någon annan
            ska börja, flytta dem först i listan under Ansvariga i Verktyg.
          </>
        ) : (
          'Lägg till ansvariga under Verktyg först.'
        )}
      </p>

      <div className="faltrad" style={{ marginTop: '1rem' }}>
        <div className="falt falt--kort">
          <label htmlFor="ankar-vecka">Startvecka</label>
          <input
            id="ankar-vecka"
            type="number"
            min={1}
            max={53}
            value={week}
            onChange={(event) => setWeek(event.target.value)}
          />
        </div>
        <div className="falt falt--kort">
          <label htmlFor="ankar-ar">År</label>
          <input
            id="ankar-ar"
            type="number"
            min={2020}
            max={2100}
            value={year}
            onChange={(event) => setYear(event.target.value)}
          />
        </div>
        <button
          type="button"
          className="knapp"
          onClick={() => {
            setYear(String(thisWeek.year))
            setWeek(String(thisWeek.week))
          }}
        >
          Använd denna vecka
        </button>
        <button
          type="button"
          className="knapp knapp--stark"
          disabled={!valid || !changed}
          onClick={() => void setAnchor({ anchorYear: parsedYear, anchorWeek: parsedWeek })}
        >
          Spara
        </button>
      </div>

      {!valid && (
        <p className="liten" style={{ marginTop: '0.6rem', color: 'var(--tegel)' }}>
          {yearOk
            ? `Veckan måste vara mellan 1 och ${weeksInYear(parsedYear)} för år ${parsedYear}.`
            : 'Ange ett år mellan 2020 och 2100.'}
        </p>
      )}

      {preview.length > 0 && families.length > 0 && (
        <>
          <p className="liten svag" style={{ marginTop: '1rem' }}>
            {changed ? 'Så här blir det om du sparar:' : 'Så ser turordningen ut:'}
          </p>
          <div className="forhandsvisning">
            {preview.map(({ key, family }) => (
              <span
                key={`${key.year}-${key.week}`}
                className="forhandsvisning__post"
                style={{ backgroundColor: family?.color ?? '#6d5c4c' }}
              >
                v. {key.week}: {family?.name ?? 'ingen'}
              </span>
            ))}
          </div>
          <p className="liten svag" style={{ marginTop: '0.6rem' }}>
            Veckor som ändrats för hand påverkas inte.
          </p>
        </>
      )}
    </div>
  )
}
