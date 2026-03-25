import { EMPLOYEE_CONTRIBUTION_RATE } from '../constants/taxConfig'

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function calculateEmployeeContributions(ral: number): number {
  if (!Number.isFinite(ral) || ral <= 0) {
    throw new Error('RAL non valida. Inserire un importo annuo positivo.')
  }

  return roundCurrency(ral * EMPLOYEE_CONTRIBUTION_RATE)
}
