import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthProvider'

/**
 * Inloggningsrutan. Är gårdens e-post inbakad vid bygget visas bara ett
 * lösenordsfält — ett fält att fylla i istället för två.
 */
export function LoginView() {
  const { signIn, sharedEmail } = useAuth()

  const [email, setEmail] = useState(sharedEmail ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [visaLosenord, setVisaLosenord] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return

    setBusy(true)
    setError(null)
    const result = await signIn(email, password)
    if (!result.ok) {
      setError(result.message ?? 'Inloggningen misslyckades.')
      setPassword('')
      setBusy(false)
      return
    }
    // Lyckad inloggning byter ut hela vyn, så busy behöver inte återställas.
  }

  return (
    <div className="skal">
      <header className="toppbalk">
        <div className="toppbalk__inre toppbalk__inre--ensam">
          <h1>Västergården</h1>
          <p className="toppbalk__underrubrik">Hönsschema och potatisåkrar</p>
        </div>
      </header>

      <main className="innehall innehall--smal">
        <form className="kort" onSubmit={submit}>
          <h2>Logga in</h2>
          <p className="svag" style={{ marginTop: '0.5rem' }}>
            {sharedEmail
              ? 'Skriv lösenordet för att komma in.'
              : 'Skriv e-postadressen och lösenordet till gårdens konto.'}
          </p>

          {error && (
            <p className="remsa remsa--fel remsa--inbakad" role="alert">
              {error}
            </p>
          )}

          {sharedEmail ? (
            // Kontots adress nämns inte alls. Den som ska in skriver ett
            // lösenord och inget annat — fältet finns bara för att
            // webbläsaren ska kunna erbjuda sig att spara lösenordet.
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={sharedEmail}
              readOnly
              tabIndex={-1}
              aria-hidden="true"
              className="dold-for-ogat"
            />
          ) : (
            <div className="falt" style={{ marginTop: '1.25rem' }}>
              <label htmlFor="login-epost">E-post</label>
              <input
                id="login-epost"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          )}

          <div className="falt" style={{ marginTop: '1.25rem' }}>
            <label htmlFor="login-losenord">Lösenord</label>
            <input
              id="login-losenord"
              type={visaLosenord ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              // Den som precis fått ett felmeddelande ska kunna skriva om direkt.
              autoFocus
              required
            />
          </div>

          {/* Att kunna se vad man skrivit sparar många misslyckade försök för
              den som inte skriver blint på tangentbordet. */}
          <label className="kryssruta" style={{ marginTop: '0.85rem' }}>
            <input
              type="checkbox"
              checked={visaLosenord}
              onChange={(event) => setVisaLosenord(event.target.checked)}
            />
            Visa lösenordet
          </label>

          <button
            type="submit"
            className="knapp knapp--stark knapp--bred"
            style={{ marginTop: '1.5rem' }}
            disabled={busy || !password || (!sharedEmail && !email)}
          >
            {busy ? 'Loggar in…' : 'Logga in'}
          </button>
        </form>

        <p className="liten svag" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          Alla som ska in på sidan använder samma lösenord. Har du tappat bort det kan den som satte
          upp sidan byta det i Supabase.
        </p>
      </main>

      <footer className="sidfot">Västergården i Stockholms skärgård</footer>
    </div>
  )
}
