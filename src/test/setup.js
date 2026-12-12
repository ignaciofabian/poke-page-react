import '@testing-library/jest-dom'
import { afterEach, beforeEach, expect, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { toHaveNoViolations } from 'jest-axe'
import { mockApi } from './api'

expect.extend(toHaveNoViolations)

// las pruebas no usan el backend real: antes de cada una se simula fetch con
// un catalogo vacio. cada prueba puede reemplazarlo con mockApi({...})
beforeEach(() => {
  mockApi()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
  sessionStorage.clear()
})
