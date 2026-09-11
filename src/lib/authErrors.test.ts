import { describe, expect, it } from 'vitest'
import { loginErrorMessage } from './authErrors'

describe('loginErrorMessage', () => {
  it('översätter fel lösenord till något begripligt', () => {
    expect(loginErrorMessage('Invalid login credentials')).toBe(
      'Fel lösenord. Kontrollera att du skrivit rätt och försök igen.',
    )
  })

  it('bryr sig inte om versaler', () => {
    expect(loginErrorMessage('INVALID LOGIN CREDENTIALS')).toContain('Fel lösenord')
  })

  it('skiljer nätverksfel från fel lösenord', () => {
    expect(loginErrorMessage('Failed to fetch')).toContain('Kunde inte nå servern')
    expect(loginErrorMessage('NetworkError when attempting to fetch resource.')).toContain(
      'Kunde inte nå servern',
    )
  })

  it('säger till när man försökt för många gånger', () => {
    expect(loginErrorMessage('Request rate limit reached')).toContain('För många försök')
  })

  it('nämner obekräftat konto', () => {
    expect(loginErrorMessage('Email not confirmed')).toContain('inte bekräftat')
  })

  it('behåller okända fel istället för att gissa', () => {
    expect(loginErrorMessage('Something odd happened')).toBe(
      'Inloggningen misslyckades: Something odd happened',
    )
  })
})
