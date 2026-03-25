import { EMPLOYMENT_DEDUCTION_BRACKETS } from '../constants/taxConfig'

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function calculateEmploymentDeduction(taxableIncome: number): number {
  if (!Number.isFinite(taxableIncome)) {
    throw new Error('Imponibile fiscale non valido. Inserire un numero finito.')
  }

  if (taxableIncome <= 0) {
    return 0
  }

  const matchingBracket = EMPLOYMENT_DEDUCTION_BRACKETS.find(
    (bracket) =>
      taxableIncome > bracket.minIncome && taxableIncome <= bracket.maxIncome,
  )

  if (!matchingBracket) {
    return 0
  }

  return roundCurrency(Math.max(matchingBracket.calculate(taxableIncome), 0))
}
