import { useState } from 'react'

/**
 * Bilden av gården högst upp på startsidan.
 *
 * Filen ligger i public/ och byts genom att lägga dit en ny med samma namn —
 * ingen kod behöver röras. Flera ändelser provas i tur och ordning, så att
 * det inte spelar någon roll om bilden sparats som jpg, png eller webp.
 *
 * Saknas filen helt visas ingenting alls i stället för en trasig bildruta.
 * Sidan ska se hel ut även innan bilden lagts in.
 */
const CANDIDATES = ['vastergarden.jpg', 'vastergarden.png', 'vastergarden.webp']

export function FarmImage() {
  const [attempt, setAttempt] = useState(0)

  if (attempt >= CANDIDATES.length) return null

  return (
    <figure className="gardsbild">
      <img
        // BASE_URL behövs eftersom sidan ligger under repo-namnet på GitHub
        // Pages; en adress som börjar med / skulle leta på fel ställe.
        src={`${import.meta.env.BASE_URL}${CANDIDATES[attempt]}`}
        alt="Västergårdens röda ladugård en sommardag. Höns picker på grusplanen framför, och två hästar tittar ut genom den öppna stalldörren."
        onError={() => setAttempt((n) => n + 1)}
        decoding="async"
      />
    </figure>
  )
}
