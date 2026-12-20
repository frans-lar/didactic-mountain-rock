import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cached: SupabaseClient | null | undefined

/**
 * Den enda Supabase-klienten i appen — inloggningen och lagringen måste dela
 * på samma, annars ser lagringen inte att någon loggat in.
 *
 * Returnerar null när sidan byggts utan nycklar. Då finns ingen databas och
 * ingen inloggning, och sidan kör mot webbläsarens egen lagring istället.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (cached !== undefined) return cached

  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  // Supabase bytte namn på den publika nyckeln: publishable key (sb_publishable_…)
  // ersätter den gamla anon-nyckeln, som fasas ut. Båda fungerar likadant och
  // skickas in på samma plats, så vi tar emot vilken som — den nya först.
  const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
  if (!url || !key) {
    cached = null
    return cached
  }

  cached = createClient(url, key, {
    auth: {
      // Inloggningen ska överleva att fliken stängs — ingen ska behöva logga
      // in varje gång de öppnar sidan.
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  })
  return cached
}

/**
 * E-postadressen till gårdens gemensamma konto, om den bakats in vid bygget.
 * Är den satt behöver den som loggar in bara skriva lösenordet. Adressen är
 * inte hemlig — det är lösenordet som skyddar sidan.
 */
export function sharedLoginEmail(): string | null {
  const email = import.meta.env.VITE_LOGIN_EMAIL?.trim()
  return email ? email : null
}
