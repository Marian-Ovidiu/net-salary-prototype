import { describe, expect, it } from 'vitest'

import { calculateMunicipalTax, calculateRegionalTax } from './localTaxes'

describe('local taxes', () => {
  it('calcola l addizionale regionale in modo progressivo', () => {
    expect(calculateRegionalTax(31_783.5, 'lombardy')).toBe(454.98)
  })

  it('azzera l addizionale comunale sotto soglia', () => {
    expect(calculateMunicipalTax(18_162, 'milan')).toBe(0)
  })

  it('calcola l addizionale comunale sopra soglia', () => {
    expect(calculateMunicipalTax(31_783.5, 'milan')).toBe(254.27)
  })

  it('supporta profili alternativi di regione e comune', () => {
    expect(calculateRegionalTax(31_783.5, 'lazio')).toBe(740.39)
    expect(calculateMunicipalTax(31_783.5, 'rome')).toBe(286.05)
  })

  it('ritorna zero con imponibile nullo o negativo', () => {
    expect(calculateRegionalTax(0, 'lombardy')).toBe(0)
    expect(calculateRegionalTax(-100, 'lombardy')).toBe(0)
    expect(calculateMunicipalTax(0, 'milan')).toBe(0)
    expect(calculateMunicipalTax(-100, 'milan')).toBe(0)
  })

  it('rifiuta input non finiti o profili sconosciuti', () => {
    expect(() => calculateRegionalTax(Number.NaN, 'lombardy')).toThrow(
      /Imponibile fiscale non valido/,
    )
    expect(() =>
      calculateMunicipalTax(Number.POSITIVE_INFINITY, 'milan'),
    ).toThrow(/Imponibile fiscale non valido/)
    expect(() =>
      calculateRegionalTax(31_783.5, 'unknown' as 'lombardy'),
    ).toThrow(/Profilo regionale non valido/)
    expect(() =>
      calculateMunicipalTax(31_783.5, 'unknown' as 'milan'),
    ).toThrow(/Profilo comunale non valido/)
  })
})
