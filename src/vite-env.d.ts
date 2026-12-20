/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase-projektets URL. Saknas den körs sidan i lokalt läge. */
  readonly VITE_SUPABASE_URL?: string
  /**
   * Supabase-projektets publika nyckel (sb_publishable_…). Den är avsedd att
   * ligga öppet i sidan; det är inloggningen och databasens rättigheter som
   * skyddar datan.
   */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  /** Gamla namnet på samma sak. Fungerar fortfarande, men fasas ut av Supabase. */
  readonly VITE_SUPABASE_ANON_KEY?: string
  /**
   * E-posten till gårdens gemensamma konto. Sätts den behöver användarna
   * bara skriva lösenordet vid inloggning.
   */
  readonly VITE_LOGIN_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
