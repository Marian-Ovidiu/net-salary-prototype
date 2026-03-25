import {
  buildSalaryAssumptionsForSelection,
  getMunicipalTaxProfile,
} from '../constants/taxConfig'
import { calculateEmployeeContributions } from './contributions'
import { calculateEmploymentDeduction } from './deductions'
import { calculateGrossIrpef } from './irpef'
import { calculateMunicipalTax, calculateRegionalTax } from './localTaxes'
import type { SalaryCalculationResult, SalaryInput } from '../types/salary'

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

function assertValidInput(input: SalaryInput): void {
  if (!Number.isFinite(input.ral) || input.ral <= 0) {
    throw new Error('RAL non valida. Inserire un importo annuo positivo.')
  }

  if (
    !Number.isInteger(input.monthlyInstallments) ||
    input.monthlyInstallments <= 0
  ) {
    throw new Error('Numero mensilita non valido. Inserire un intero positivo.')
  }

  const municipalProfile = getMunicipalTaxProfile(input.municipalKey)

  if (municipalProfile.regionKey !== input.regionKey) {
    throw new Error(
      'Profilo comunale non coerente con la regione selezionata.',
    )
  }
}

export function calculateNetSalary(input: SalaryInput): SalaryCalculationResult {
  assertValidInput(input)

  const employeeContributions = calculateEmployeeContributions(input.ral)
  const taxableIncome = roundCurrency(input.ral - employeeContributions)
  const grossIrpef = calculateGrossIrpef(taxableIncome)
  const employmentDeduction = calculateEmploymentDeduction(taxableIncome)
  const netIrpef = roundCurrency(Math.max(grossIrpef - employmentDeduction, 0))
  const regionalTax = calculateRegionalTax(taxableIncome, input.regionKey)
  const municipalTax = calculateMunicipalTax(taxableIncome, input.municipalKey)
  const totalTaxes = roundCurrency(netIrpef + regionalTax + municipalTax)
  const totalWithholdings = roundCurrency(employeeContributions + totalTaxes)
  const annualNet = roundCurrency(input.ral - totalWithholdings)
  const monthlyNet = roundCurrency(annualNet / input.monthlyInstallments)

  return {
    breakdown: {
      ral: roundCurrency(input.ral),
      employeeContributions,
      taxableIncome,
      grossIrpef,
      employmentDeduction,
      netIrpef,
      regionalTax,
      municipalTax,
      totalTaxes,
      totalWithholdings,
      annualNet,
      monthlyNet,
    },
    assumptions: buildSalaryAssumptionsForSelection(
      input.regionKey,
      input.municipalKey,
    ),
  }
}
