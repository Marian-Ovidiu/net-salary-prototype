import type {
  MunicipalTaxProfileKey,
  RegionalTaxProfileKey,
} from '../constants/taxConfig'

export interface SalaryInput {
  ral: number
  monthlyInstallments: number
  regionKey: RegionalTaxProfileKey
  municipalKey: MunicipalTaxProfileKey
}

export interface SalaryBreakdown {
  ral: number
  employeeContributions: number
  taxableIncome: number
  grossIrpef: number
  employmentDeduction: number
  netIrpef: number
  regionalTax: number
  municipalTax: number
  totalTaxes: number
  totalWithholdings: number
  annualNet: number
  monthlyNet: number
}

export interface SalaryAssumptions {
  city: string
  region: string
  contractType: string
  notes: string[]
}

export interface SalaryCalculationResult {
  breakdown: SalaryBreakdown
  assumptions: SalaryAssumptions
}
