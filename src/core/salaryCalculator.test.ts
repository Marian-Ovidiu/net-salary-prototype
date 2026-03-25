import { describe, expect, it } from 'vitest'

import {
  DEFAULT_MONTHLY_INSTALLMENTS,
  DEFAULT_MUNICIPAL_KEY,
  DEFAULT_REGION_KEY,
} from '../constants/taxConfig'
import { calculateNetSalary } from './salaryCalculator'

describe('calculateNetSalary', () => {
  it('calcola il breakdown completo per una ral standard', () => {
    const result = calculateNetSalary({
      ral: 35_000,
      monthlyInstallments: DEFAULT_MONTHLY_INSTALLMENTS,
      regionKey: DEFAULT_REGION_KEY,
      municipalKey: DEFAULT_MUNICIPAL_KEY,
    })

    expect(result.breakdown).toMatchObject({
      ral: 35_000,
      employeeContributions: 3216.5,
      taxableIncome: 31_783.5,
      grossIrpef: 7_764.23,
      employmentDeduction: 1_581.52,
      netIrpef: 6_182.71,
      regionalTax: 454.98,
      municipalTax: 254.27,
      totalTaxes: 6_891.96,
      totalWithholdings: 10_108.46,
      annualNet: 24_891.54,
      monthlyNet: 1_914.73,
    })
  })

  it('azzera l addizionale comunale sotto soglia di esenzione', () => {
    const result = calculateNetSalary({
      ral: 20_000,
      monthlyInstallments: DEFAULT_MONTHLY_INSTALLMENTS,
      regionKey: DEFAULT_REGION_KEY,
      municipalKey: DEFAULT_MUNICIPAL_KEY,
    })

    expect(result.breakdown.municipalTax).toBe(0)
  })

  it('usa le mensilita richieste per il netto mensile', () => {
    const result = calculateNetSalary({
      ral: 35_000,
      monthlyInstallments: 14,
      regionKey: DEFAULT_REGION_KEY,
      municipalKey: DEFAULT_MUNICIPAL_KEY,
    })

    expect(result.breakdown.annualNet).toBe(24_891.54)
    expect(result.breakdown.monthlyNet).toBe(1777.97)
  })

  it('supporta profili fiscali selezionabili', () => {
    const result = calculateNetSalary({
      ral: 35_000,
      monthlyInstallments: DEFAULT_MONTHLY_INSTALLMENTS,
      regionKey: 'lazio',
      municipalKey: 'rome',
    })

    expect(result.breakdown.regionalTax).toBe(740.39)
    expect(result.breakdown.municipalTax).toBe(286.05)
    expect(result.assumptions.region).toBe('Lazio')
    expect(result.assumptions.city).toBe('Roma')
  })

  it('rifiuta un profilo comunale non coerente con la regione selezionata', () => {
    expect(() =>
      calculateNetSalary({
        ral: 35_000,
        monthlyInstallments: DEFAULT_MONTHLY_INSTALLMENTS,
        regionKey: 'lombardy',
        municipalKey: 'rome',
      }),
    ).toThrow(/Profilo comunale non coerente/)
  })

  it('rifiuta input non validi', () => {
    expect(() =>
      calculateNetSalary({
        ral: 0,
        monthlyInstallments: DEFAULT_MONTHLY_INSTALLMENTS,
        regionKey: DEFAULT_REGION_KEY,
        municipalKey: DEFAULT_MUNICIPAL_KEY,
      }),
    ).toThrow(/RAL non valida/)
  })
})
