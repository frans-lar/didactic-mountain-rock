import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import { StoreProvider } from './data/StoreProvider'
import { LoginView } from './views/LoginView'
import './styles.css'

/**
 * Inloggningsväggen. StoreProvider monteras först när vi vet att vi får läsa,
 * så att sidan aldrig försöker hämta data som databasen ändå skulle neka.
 */
function Root() {
  const { status } = useAuth()

  if (status === 'startar') {
    return (
      <div className="skal">
        <main className="innehall innehall--smal">
          <p className="tomt">Hämtar…</p>
        </main>
      </div>
    )
  }

  if (status === 'utloggad') return <LoginView />

  return (
    <StoreProvider>
      <App />
    </StoreProvider>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Hittade inte #root i index.html.')

createRoot(root).render(
  <StrictMode>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </StrictMode>,
)
