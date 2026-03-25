import {
  getMunicipalTaxProfile,
  getRegionalTaxProfile,
} from '../constants/taxConfig'
import type {
  MunicipalTaxProfileKey,
  RegionalTaxProfileKey,
} from '../constants/taxConfig'

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function validateTaxableIncome(taxableIncome: number): void {
  if (!Number.isFinite(taxableIncome)) {
    throw new Error('Imponibile fiscale non valido. Inserire un numero finito.')
  }
}

export function calculateRegionalTax(
  taxableIncome: number,
  regionKey: RegionalTaxProfileKey,
): number {
  validateTaxableIncome(taxableIncome)

  if (taxableIncome <= 0) {
    return 0
  }

  const profile = getRegionalTaxProfile(regionKey)

  let total = 0
  let previousLimit = 0

  for (const bracket of profile.brackets) {
    if (taxableIncome <= previousLimit) {
      break
    }

    const taxableSlice = Math.min(taxableIncome, bracket.upTo) - previousLimit
    total += taxableSlice * bracket.rate
    previousLimit = bracket.upTo
  }

  return roundCurrency(total)
}

export function calculateMunicipalTax(
  taxableIncome: number,
  municipalKey: MunicipalTaxProfileKey,
): number {
  validateTaxableIncome(taxableIncome)

  if (taxableIncome <= 0) {
    return 0
  }

  const profile = getMunicipalTaxProfile(municipalKey)

  if (taxableIncome <= profile.exemptionThreshold) {
    return 0
  }

  return roundCurrency(taxableIncome * profile.rate)
}
