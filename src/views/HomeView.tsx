import { useStore } from '../data/StoreProvider'
import { overrideMap, responsibleFor } from '../lib/rotation'
import { addWeeksToKey, currentWeek, formatWeekRange } from '../lib/weeks'

interface Props {
  onShowSchedule: () => void
}

/** Startsidan: vem som har hönsansvaret just nu, i stor tydlig text. */
export function HomeView({ onShowSchedule }: Props) {
  const { snapshot } = useStore()
  const { families, settings, overrides } = snapshot

  const thisWeek = currentWeek()
  const nextWeek = addWeeksToKey(thisWeek, 1)
  const map = overrideMap(overrides)

  const now = responsibleFor(thisWeek, families, settings, map)
  const next = responsibleFor(nextWeek, families, settings, map)

  if (families.length === 0) {
    return (
      <div className="stack">
        <div className="kort">
          <h2>Välkommen till Västergården</h2>
          <p style={{ marginTop: '0.75rem' }}>
            Börja med att lägga till familjerna som delar på hönsansvaret. Sedan räknar sidan
            ut turordningen vecka för vecka, och du kan ändra enstaka veckor när någon byter.
          </p>
          <div className="rad" style={{ marginTop: '1.25rem' }}>
            <button type="button" className="knapp knapp--stark" onClick={onShowSchedule}>
              Lägg till familjer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="stack">
      <section className="nu" aria-labelledby="denna-vecka">
        <div className="nu__topp" style={{ backgroundColor: now.family?.color ?? undefined }}>
          <p className="nu__vecka" id="denna-vecka">
            Denna vecka · vecka {thisWeek.week} · {formatWeekRange(thisWeek)}
          </p>
          <p className="nu__namn">
            {now.family ? `Familjen ${now.family.name}` : 'Ingen ansvarig'}
          </p>
          <p className="nu__text">
            {now.family ? 'har hönsansvaret' : 'är utsedd för den här veckan'}
          </p>
        </div>
        <div className="nu__botten">
          <p>
            <strong>Nästa vecka (v. {nextWeek.week}):</strong>{' '}
            {next.family ? `Familjen ${next.family.name}` : 'ingen ansvarig'}
          </p>
          <button type="button" className="knapp" onClick={onShowSchedule}>
            Visa hela schemat
          </button>
        </div>
      </section>

      <div className="kort">
        <h2>Turordning</h2>
        <p className="svag" style={{ marginTop: '0.5rem' }}>
          Hönsansvaret går runt mellan {families.length}{' '}
          {families.length === 1 ? 'familj' : 'familjer'}, en vecka i taget.
        </p>
        <div className="forhandsvisning">
          {[0, 1, 2, 3, 4].map((offset) => {
            const week = addWeeksToKey(thisWeek, offset)
            const who = responsibleFor(week, families, settings, map)
            return (
              <span
                key={`${week.year}-${week.week}`}
                className="forhandsvisning__post"
                style={{ backgroundColor: who.family?.color ?? '#6d5c4c' }}
              >
                v. {week.week}: {who.family?.name ?? 'ingen'}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
