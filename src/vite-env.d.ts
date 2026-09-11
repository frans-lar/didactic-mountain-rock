/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase-projektets URL. Saknas den körs sidan i lokalt läge. */
  readonly VITE_SUPABASE_URL?: string
  /** Supabase-projektets publika anon-nyckel. */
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
