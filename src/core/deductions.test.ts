import { describe, expect, it } from 'vitest'

import { calculateEmploymentDeduction } from './deductions'

describe('calculateEmploymentDeduction', () => {
  it('calcola la detrazione secondo la formula semplificata', () => {
    expect(calculateEmploymentDeduction(31_783.5)).toBe(1581.52)
  })

  it('ritorna zero per imponibile nullo o oltre soglia massima', () => {
    expect(calculateEmploymentDeduction(0)).toBe(0)
    expect(calculateEmploymentDeduction(55_000)).toBe(0)
  })

  it('non restituisce mai un valore negativo', () => {
    expect(calculateEmploymentDeduction(49_999)).toBeGreaterThanOrEqual(0)
  })

  it('rifiuta input non finiti', () => {
    expect(() => calculateEmploymentDeduction(Number.NaN)).toThrow(
      /Imponibile fiscale non valido/,
    )
  })
})
