import type { Store } from './adapter'
import { createLocalStore } from './localStore'
import { createSupabaseStore } from './supabaseStore'

/**
 * Delad databas när sidan byggts med Supabase-nycklar, annars lagring i
 * webbläsaren så att sidan fungerar även innan databasen är uppsatt.
 */
export function createStore(): Store {
  return createSupabaseStore() ?? createLocalStore()
}
