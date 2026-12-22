import { useState } from 'react'
import { holidayFor, imageCandidates } from '../lib/holidays'

/** Vad varje bild föreställer, för den som får sidan uppläst. Nyckeln är filnamnets stam. */
const ALT_TEXTS: Record<string, string> = {
  vastergarden:
    'Västergårdens röda ladugård. Höns picker på grusplanen framför, och två hästar tittar ut genom den öppna stalldörren.',
  jul: 'Västergårdens röda ladugård i snö, med ljusslinga längs taket, julkrans och en liten gran. Höns går i snön framför, och två hästar tittar ut genom den öppna stalldörren.',
}

const altText = (file: string) => ALT_TEXTS[file.split('.')[0]] ?? 'Västergården'

/**
 * Bilden av gården högst upp på startsidan, med hälsning när det är högtid.
 *
 * Filerna ligger i public/ och hittas av sig själva: under julen letar sidan
 * först efter `jul.jpg` och faller tillbaka på den vanliga `vastergarden.jpg`
 * om den inte finns. Tre ändelser provas, så det spelar ingen roll om bilden
 * sparats som jpg, png eller webp.
 *
 * Hälsningen visas oavsett om högtidsbilden finns — "God jul!" över den
 * vanliga gårdsbilden är fortfarande en hälsning.
 *
 * Saknas varje bild visas ingen ruta alls, bara hälsningen. Sidan ska se hel
 * ut i alla lägen.
 */
export function FarmImage() {
  // Datumet läses en gång när sidan öppnas. Ingen sitter uppe och väntar på
  // att klockan ska slå midnatt, och nästa besök hämtar rätt bild ändå.
  const [today] = useState(() => new Date())
  const [attempt, setAttempt] = useState(0)

  const candidates = imageCandidates(today)
  const holiday = holidayFor(today)
  const slutPaBilder = attempt >= candidates.length

  if (slutPaBilder && !holiday) return null

  return (
    <figure className="gardsbild">
      {!slutPaBilder && (
        <img
          // BASE_URL behövs eftersom sidan kan ligga både under repo-namnet
          // och i roten på en egen domän.
          src={`${import.meta.env.BASE_URL}${candidates[attempt]}`}
          alt={altText(candidates[attempt])}
          onError={() => setAttempt((n) => n + 1)}
          decoding="async"
        />
      )}
      {holiday && <figcaption className="gardsbild__halsning">{holiday.greeting}</figcaption>}
    </figure>
  )
}
