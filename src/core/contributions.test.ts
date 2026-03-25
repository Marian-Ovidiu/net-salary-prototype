import { describe, expect, it } from 'vitest'

import { calculateEmployeeContributions } from './contributions'

describe('calculateEmployeeContributions', () => {
  it('applica l aliquota contributiva semplificata', () => {
    expect(calculateEmployeeContributions(35_000)).toBe(3216.5)
  })

  it('rifiuta una ral non valida', () => {
    expect(() => calculateEmployeeContributions(Number.NaN)).toThrow(
      /RAL non valida/,
    )
  })
})
