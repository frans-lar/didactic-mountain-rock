import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getSupabaseClient, sharedLoginEmail } from '../data/supabaseClient'
import { loginErrorMessage } from '../lib/authErrors'

type Status =
  /** Kollar om en tidigare inloggning fortfarande gäller. */
  | 'startar'
  /** Supabase finns, men ingen är inloggad. */
  | 'utloggad'
  /** Inloggad, eller lokalt läge där ingen inloggning finns att göra. */
  | 'inne'

interface AuthValue {
  status: Status
  /** 'supabase' när det finns en databas att logga in mot, annars 'local'. */
  mode: 'supabase' | 'local'
  /** Gårdens gemensamma e-post, om den bakats in vid bygget. */
  sharedEmail: string | null
  /** Vilken adress som är inloggad, för utloggningsknappen. */
  email: string | null
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => getSupabaseClient(), [])
  const sharedEmail = useMemo(() => sharedLoginEmail(), [])

  // Utan Supabase finns ingen inloggning att göra: sidan kör mot webbläsarens
  // egen lagring och släpps in direkt.
  const [status, setStatus] = useState<Status>(client ? 'startar' : 'inne')
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    if (!client) return

    let alive = true

    // En tidigare inloggning ligger kvar i webbläsaren och ska gälla än.
    void client.auth.getSession().then(({ data }) => {
      if (!alive) return
      setEmail(data.session?.user.email ?? null)
      setStatus(data.session ? 'inne' : 'utloggad')
    })

    // Fångar utloggning, token som förnyas, och inloggning i en annan flik.
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (!alive) return
      setEmail(session?.user.email ?? null)
      setStatus(session ? 'inne' : 'utloggad')
    })

    return () => {
      alive = false
      data.subscription.unsubscribe()
    }
  }, [client])

  const signIn = useCallback<AuthValue['signIn']>(
    async (inputEmail, password) => {
      if (!client) return { ok: true }

      const { error } = await client.auth.signInWithPassword({
        email: inputEmail.trim(),
        password,
      })
      if (error) return { ok: false, message: loginErrorMessage(error.message) }

      // onAuthStateChange sätter status, så det behöver inte göras här.
      return { ok: true }
    },
    [client],
  )

  const signOut = useCallback(async () => {
    if (!client) return
    await client.auth.signOut()
  }, [client])

  const value = useMemo<AuthValue>(
    () => ({
      status,
      mode: client ? 'supabase' : 'local',
      sharedEmail,
      email,
      signIn,
      signOut,
    }),
    [client, email, sharedEmail, signIn, signOut, status],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth måste användas inuti AuthProvider.')
  return value
}
