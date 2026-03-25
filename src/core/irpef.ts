import { IRPEF_BRACKETS } from '../constants/taxConfig'

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function calculateGrossIrpef(taxableIncome: number): number {
  if (!Number.isFinite(taxableIncome)) {
    throw new Error('Imponibile fiscale non valido. Inserire un numero finito.')
  }

  if (taxableIncome <= 0) {
    return 0
  }

  let total = 0
  let previousLimit = 0

  for (const bracket of IRPEF_BRACKETS) {
    if (taxableIncome <= previousLimit) {
      break
    }

    const taxableSlice = Math.min(taxableIncome, bracket.upTo) - previousLimit
    total += taxableSlice * bracket.rate
    previousLimit = bracket.upTo
  }

  return roundCurrency(total)
}
