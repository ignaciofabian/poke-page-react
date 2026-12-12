import { describe, expect, test } from 'vitest'
import { getTokenExpiration, isTokenExpired, msUntilRenewal, RENEW_BEFORE_MS } from '../utils/token'
import { makeToken } from './api'

describe('Lectura del token JWT', () => {
  test('obtiene la fecha de vencimiento del campo exp', () => {
    const token = makeToken({ expiresIn: 3600 })
    const exp = getTokenExpiration(token)
    expect(exp).toBeGreaterThan(Date.now() + 3590 * 1000)
    expect(exp % 1000).toBe(0)
  })

  test('un token dañado o sin exp se considera vencido', () => {
    expect(getTokenExpiration('no-es-un-token')).toBeNull()
    expect(getTokenExpiration('a.@@@.c')).toBeNull()
    expect(isTokenExpired('no-es-un-token')).toBe(true)
    expect(isTokenExpired(makeToken({ exp: 'mañana' }))).toBe(true)
  })

  test('distingue un token vigente de uno vencido', () => {
    expect(isTokenExpired(makeToken({ expiresIn: 60 }))).toBe(false)
    expect(isTokenExpired(makeToken({ expiresIn: -1 }))).toBe(true)
  })

  test('calcula cuándo renovar: 5 minutos antes del vencimiento', () => {
    const now = Date.now()
    const token = makeToken({ exp: Math.floor(now / 1000) + 3600 })
    const ms = msUntilRenewal(token, now)
    expect(ms).toBeLessThanOrEqual(3600 * 1000 - RENEW_BEFORE_MS)
    expect(ms).toBeGreaterThan(3600 * 1000 - RENEW_BEFORE_MS - 1000)
    expect(msUntilRenewal(makeToken({ expiresIn: 60 }))).toBe(0)
    expect(msUntilRenewal('dañado')).toBe(0)
  })
})
