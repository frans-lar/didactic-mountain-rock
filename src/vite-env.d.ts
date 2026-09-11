/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase-projektets URL. Saknas den körs sidan i lokalt läge. */
  readonly VITE_SUPABASE_URL?: string
  /** Supabase-projektets publika anon-nyckel. */
  readonly VITE_SUPABASE_ANON_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
