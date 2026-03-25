import { describe, expect, it } from 'vitest'

import { calculateGrossIrpef } from './irpef'

describe('calculateGrossIrpef', () => {
  it('calcola l irpef in modo progressivo', () => {
    expect(calculateGrossIrpef(31_783.5)).toBe(7764.23)
  })

  it('ritorna zero con imponibile nullo o negativo', () => {
    expect(calculateGrossIrpef(0)).toBe(0)
    expect(calculateGrossIrpef(-100)).toBe(0)
  })

  it('rifiuta input non finiti', () => {
    expect(() => calculateGrossIrpef(Number.POSITIVE_INFINITY)).toThrow(
      /Imponibile fiscale non valido/,
    )
  })
})
