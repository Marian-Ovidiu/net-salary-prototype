import type { SalaryBreakdown } from '../types/salary'

type SalaryBreakdownLabelMap = Record<keyof SalaryBreakdown, string>

export const SALARY_BREAKDOWN_LABELS: SalaryBreakdownLabelMap = {
  ral: 'RAL',
  employeeContributions: 'Contributi lavoratore',
  taxableIncome: 'Imponibile fiscale',
  grossIrpef: 'IRPEF lorda',
  employmentDeduction: 'Detrazione lavoro dipendente',
  netIrpef: 'IRPEF netta',
  regionalTax: 'Addizionale regionale',
  municipalTax: 'Addizionale comunale',
  totalTaxes: 'Totale imposte',
  totalWithholdings: 'Totale trattenute',
  annualNet: 'Netto annuo',
  monthlyNet: 'Netto mensile',
}
