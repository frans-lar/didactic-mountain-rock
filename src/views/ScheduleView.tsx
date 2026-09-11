import { useState } from 'react'
import { FamilyEditor } from '../components/FamilyEditor'
import { Modal } from '../components/Modal'
import { RotationSettings } from '../components/RotationSettings'
import { useStore } from '../data/StoreProvider'
import { overrideMap, responsibleFor, inRotationOrder } from '../lib/rotation'
import {
  addWeeksToKey,
  currentWeek,
  formatWeekRange,
  sameWeek,
  weekId,
  weekRange,
  type WeekKey,
} from '../lib/weeks'

const STEP = 12

/** Schemat: en lista med veckor där ansvarig familj kan bytas. */
export function ScheduleView() {
  const { snapshot, setWeekFamily, resetWeek } = useStore()
  const { families, settings, overrides } = snapshot

  const thisWeek = currentWeek()
  // Hur många veckor bakåt och framåt listan visar, räknat från denna vecka.
  const [back, setBack] = useState(0)
  const [forward, setForward] = useState(STEP)
  const [picking, setPicking] = useState<WeekKey | null>(null)

  const map = overrideMap(overrides)
  const first = addWeeksToKey(thisWeek, -back)
  const weeks = weekRange(first, back + forward + 1)
  const ordered = inRotationOrder(families)

  const pickingNow = picking ? responsibleFor(picking, families, settings, map) : null

  return (
    <div className="stack">
      <div className="kort">
        <div className="kort__rubrik">
          <h2>Hönsschema</h2>
          <p className="liten svag">Tryck på en familj för att byta ansvarig den veckan.</p>
        </div>

        {families.length === 0 ? (
          <p className="tomt">
            Lägg till familjerna längre ner på sidan, så fylls schemat i automatiskt.
          </p>
        ) : (
          <>
            <div className="rad" style={{ marginBottom: '1rem' }}>
              <button
                type="button"
                className="knapp knapp--liten"
                onClick={() => setBack(back + STEP)}
              >
                ↑ Tidigare veckor
              </button>
              {back > 0 && (
                <button type="button" className="knapp knapp--tyst" onClick={() => setBack(0)}>
                  Tillbaka till denna vecka
                </button>
              )}
            </div>

            <ul className="veckor">
              {weeks.map((week) => {
                const who = responsibleFor(week, families, settings, map)
                const isNow = sameWeek(week, thisWeek)
                return (
                  <li
                    key={weekId(week)}
                    className={isNow ? 'vecka vecka--nu' : 'vecka'}
                    aria-current={isNow ? 'date' : undefined}
                  >
                    <span className="vecka__nr">
                      v. {week.week}
                      {isNow && (
                        <span className="liten svag" style={{ display: 'block', fontWeight: 400 }}>
                          nu
                        </span>
                      )}
                    </span>
                    <span className="vecka__datum">
                      {formatWeekRange(week)}
                      {who.changed && <span className="vecka__markning">ändrad</span>}
                    </span>
                    <button
                      type="button"
                      className={who.family ? 'ansvarig' : 'ansvarig ansvarig--ingen'}
                      style={who.family ? { backgroundColor: who.family.color } : undefined}
                      onClick={() => setPicking(week)}
                    >
                      <span>
                        {who.family ? `Familjen ${who.family.name}` : 'Ingen ansvarig'}
                      </span>
                      <span className="ansvarig__pil" aria-hidden="true">
                        ▾
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="rad" style={{ marginTop: '1rem' }}>
              <button
                type="button"
                className="knapp knapp--liten"
                onClick={() => setForward(forward + STEP)}
              >
                ↓ Visa fler veckor
              </button>
            </div>
          </>
        )}
      </div>

      <RotationSettings />
      <FamilyEditor />

      <Modal
        open={picking !== null}
        title={picking ? `Vecka ${picking.week} · ${formatWeekRange(picking)}` : ''}
        onClose={() => setPicking(null)}
      >
        <p className="svag">Vem har hönsansvaret den här veckan?</p>
        <div className="valjlista">
          {ordered.map((family) => (
            <button
              key={family.id}
              type="button"
              className="valjlista__knapp"
              aria-pressed={pickingNow?.family?.id === family.id}
              onClick={() => {
                if (picking) void setWeekFamily(picking.year, picking.week, family.id)
                setPicking(null)
              }}
            >
              <span className="prick" style={{ backgroundColor: family.color }} aria-hidden="true" />
              Familjen {family.name}
            </button>
          ))}
          <button
            type="button"
            className="valjlista__knapp"
            aria-pressed={pickingNow?.changed === true && pickingNow.family === null}
            onClick={() => {
              if (picking) void setWeekFamily(picking.year, picking.week, null)
              setPicking(null)
            }}
          >
            Ingen ansvarig denna vecka
          </button>
        </div>

        {pickingNow?.changed && (
          <button
            type="button"
            className="knapp"
            onClick={() => {
              if (picking) void resetWeek(picking.year, picking.week)
              setPicking(null)
            }}
          >
            Återställ till turordningen
          </button>
        )}

        <div className="dialog__knappar">
          <button type="button" className="knapp knapp--tyst" onClick={() => setPicking(null)}>
            Avbryt
          </button>
        </div>
      </Modal>
    </div>
  )
}
