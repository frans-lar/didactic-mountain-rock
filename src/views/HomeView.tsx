import type { Tab } from '../App'
import { FarmImage } from '../components/FarmImage'
import { useStore } from '../data/StoreProvider'
import { overrideMap, responsibleFor } from '../lib/rotation'
import { addWeeksToKey, currentWeek, formatWeekRange } from '../lib/weeks'

interface Props {
  onNavigate: (tab: Tab) => void
}

/**
 * Startsidan svarar på en enda fråga: vem har hönsansvaret just nu? Allt annat
 * ligger under sina egna flikar, så att svaret syns direkt när sidan öppnas.
 */
export function HomeView({ onNavigate }: Props) {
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
        <FarmImage />
        <div className="kort">
          <h2>Välkommen till Västergården</h2>
          <p style={{ marginTop: '0.75rem' }}>
            Börja med att lägga till dem som delar på hönsansvaret. Det gör du under
            Verktyg. Sedan räknar sidan ut turordningen vecka för vecka, och du kan ändra
            enstaka veckor när någon byter.
          </p>
          <div className="rad" style={{ marginTop: '1.25rem' }}>
            <button
              type="button"
              className="knapp knapp--stark"
              onClick={() => onNavigate('verktyg')}
            >
              Lägg till ansvariga
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="stack">
      <FarmImage />
      <section className="nu" aria-labelledby="denna-vecka">
        <div className="nu__topp" style={{ backgroundColor: now.family?.color ?? undefined }}>
          <p className="nu__vecka" id="denna-vecka">
            Denna vecka · vecka {thisWeek.week} · {formatWeekRange(thisWeek)}
          </p>
          <p className="nu__namn">
            {now.family ? now.family.name : 'Ingen ansvarig'}
          </p>
          <p className="nu__text">
            {now.family ? 'har hönsansvaret' : 'är utsedd för den här veckan'}
          </p>
        </div>
        <div className="nu__botten">
          <p>
            <strong>Nästa vecka (v. {nextWeek.week}):</strong>{' '}
            {next.family ? next.family.name : 'ingen ansvarig'}
          </p>
          <button type="button" className="knapp" onClick={() => onNavigate('schema')}>
            Visa hela schemat
          </button>
        </div>
      </section>
    </div>
  )
}
