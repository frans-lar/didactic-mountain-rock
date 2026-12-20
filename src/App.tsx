import { useState } from 'react'
import { useAuth } from './auth/AuthProvider'
import { useStore } from './data/StoreProvider'
import { FieldsView } from './views/FieldsView'
import { HomeView } from './views/HomeView'
import { ScheduleView } from './views/ScheduleView'
import { ToolsView } from './views/ToolsView'

export type Tab = 'hem' | 'schema' | 'akrar' | 'verktyg'

const tabs: { id: Tab; label: string }[] = [
  { id: 'hem', label: 'Hem' },
  { id: 'schema', label: 'Hönsschema' },
  { id: 'akrar', label: 'Potatisåkrar' },
  { id: 'verktyg', label: 'Verktyg' },
]

export function App() {
  const [tab, setTab] = useState<Tab>('hem')
  const { status, storeKind, error, dismissError } = useStore()
  const { mode, email, sharedEmail, signOut } = useAuth()

  return (
    <div className="skal">
      <header className="toppbalk">
        <div className="toppbalk__inre">
          <div className="toppbalk__rad">
            <div>
              <h1>Västergården</h1>
              <p className="toppbalk__underrubrik">Hönsschema och potatisåkrar</p>
            </div>
            {mode === 'supabase' && (
              <div className="toppbalk__konto">
                {/* Delar alla på ett konto säger adressen ingenting nyttigt —
                    den påminner bara om en e-post som ingen behöver tänka på.
                    Den visas bara när var och en loggar in som sig själv. */}
                {email && !sharedEmail && <span className="toppbalk__epost">{email}</span>}
                <button type="button" className="knapp knapp--liten" onClick={() => void signOut()}>
                  Logga ut
                </button>
              </div>
            )}
          </div>
          <nav className="flikar" aria-label="Huvudmeny">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                className="flik"
                aria-current={tab === item.id ? 'page' : undefined}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {storeKind === 'local' && (
        <p className="remsa remsa--info">
          <span>
            <strong>Lokalt läge.</strong> Ändringar sparas bara i den här webbläsaren och delas
            inte med de andra.
          </span>
        </p>
      )}

      {error && (
        <p className="remsa remsa--fel" role="alert">
          <span>{error}</span>
          <button type="button" className="knapp knapp--liten" onClick={dismissError}>
            Stäng
          </button>
        </p>
      )}

      <main className="innehall">
        {status === 'loading' ? (
          <p className="tomt">Hämtar…</p>
        ) : (
          <>
            {tab === 'hem' && <HomeView onNavigate={setTab} />}
            {tab === 'schema' && <ScheduleView />}
            {tab === 'akrar' && <FieldsView />}
            {tab === 'verktyg' && <ToolsView />}
          </>
        )}
      </main>

      <footer className="sidfot">Västergården i Stockholms skärgård</footer>
    </div>
  )
}
