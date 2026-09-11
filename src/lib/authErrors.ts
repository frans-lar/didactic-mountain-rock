/**
 * Supabase svarar på engelska. Den som ska logga in är inte intresserad av
 * "Invalid login credentials" — den vill veta vad som gick fel och vad den
 * ska göra åt det.
 */
export function loginErrorMessage(raw: string): string {
  const text = raw.toLowerCase()

  if (text.includes('invalid login credentials')) {
    return 'Fel lösenord. Kontrollera att du skrivit rätt och försök igen.'
  }
  if (text.includes('email not confirmed')) {
    return 'Kontot är inte bekräftat än. Bekräfta det i Supabase och försök igen.'
  }
  if (text.includes('too many requests') || text.includes('rate limit')) {
    return 'För många försök på kort tid. Vänta en minut och försök igen.'
  }
  if (text.includes('failed to fetch') || text.includes('networkerror') || text.includes('network')) {
    return 'Kunde inte nå servern. Kontrollera internetanslutningen och försök igen.'
  }
  if (text.includes('invalid email') || text.includes('validation')) {
    return 'E-postadressen ser inte riktig ut.'
  }

  // Okänt fel: visa originalet hellre än att gissa, så går det att felsöka.
  return `Inloggningen misslyckades: ${raw}`
}
