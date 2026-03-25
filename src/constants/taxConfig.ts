import type { SalaryAssumptions } from '../types/salary'

export interface TaxBracket {
  upTo: number
  rate: number
}

export interface DeductionBracket {
  minIncome: number
  maxIncome: number
  calculate: (income: number) => number
}

export interface RegionalTaxBracket {
  upTo: number
  rate: number
}

export interface RegionalTaxProfile {
  key: RegionalTaxProfileKey
  label: string
  brackets: RegionalTaxBracket[]
}

export interface MunicipalTaxProfile {
  key: MunicipalTaxProfileKey
  label: string
  regionKey: RegionalTaxProfileKey
  rate: number
  exemptionThreshold: number
}

export interface SelectOption<TValue extends string | number> {
  value: TValue
  label: string
}

export type RegionalTaxProfileKey = 'lombardy' | 'lazio' | 'piedmont'
export type MunicipalTaxProfileKey = 'milan' | 'rome' | 'turin'

export const EMPLOYEE_CONTRIBUTION_RATE = 0.0919

export const IRPEF_BRACKETS: TaxBracket[] = [
  { upTo: 28_000, rate: 0.23 },
  { upTo: 50_000, rate: 0.35 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.43 },
]

export const EMPLOYMENT_DEDUCTION_BRACKETS: DeductionBracket[] = [
  {
    minIncome: 0,
    maxIncome: 15_000,
    calculate: () => 1_955,
  },
  {
    minIncome: 15_000,
    maxIncome: 28_000,
    calculate: (income) => 1_910 + 1_190 * ((28_000 - income) / 13_000),
  },
  {
    minIncome: 28_000,
    maxIncome: 50_000,
    calculate: (income) => 1_910 * ((50_000 - income) / 22_000),
  },
]

export const REGIONAL_TAX_PROFILES: Record<
  RegionalTaxProfileKey,
  RegionalTaxProfile
> = {
  lombardy: {
    key: 'lombardy',
    label: 'Lombardia',
    brackets: [
      { upTo: 15_000, rate: 0.0123 },
      { upTo: 28_000, rate: 0.0158 },
      { upTo: 50_000, rate: 0.0172 },
      { upTo: Number.POSITIVE_INFINITY, rate: 0.0173 },
    ],
  },
  lazio: {
    key: 'lazio',
    label: 'Lazio',
    brackets: [
      { upTo: 15_000, rate: 0.0173 },
      { upTo: 28_000, rate: 0.0273 },
      { upTo: 50_000, rate: 0.0333 },
      { upTo: Number.POSITIVE_INFINITY, rate: 0.0333 },
    ],
  },
  piedmont: {
    key: 'piedmont',
    label: 'Piemonte',
    brackets: [
      { upTo: 15_000, rate: 0.0162 },
      { upTo: 28_000, rate: 0.0213 },
      { upTo: 55_000, rate: 0.0275 },
      { upTo: Number.POSITIVE_INFINITY, rate: 0.0333 },
    ],
  },
}

export const MUNICIPAL_TAX_PROFILES: Record<
  MunicipalTaxProfileKey,
  MunicipalTaxProfile
> = {
  milan: {
    key: 'milan',
    label: 'Milano',
    regionKey: 'lombardy',
    rate: 0.008,
    exemptionThreshold: 23_000,
  },
  rome: {
    key: 'rome',
    label: 'Roma',
    regionKey: 'lazio',
    rate: 0.009,
    exemptionThreshold: 14_000,
  },
  turin: {
    key: 'turin',
    label: 'Torino',
    regionKey: 'piedmont',
    rate: 0.008,
    exemptionThreshold: 12_000,
  },
}

export const DEFAULT_MONTHLY_INSTALLMENTS = 13
export const DEFAULT_REGION_KEY: RegionalTaxProfileKey = 'lombardy'
export const DEFAULT_MUNICIPAL_KEY: MunicipalTaxProfileKey = 'milan'

export const MONTHLY_INSTALLMENT_OPTIONS: SelectOption<number>[] = [
  { value: 12, label: '12' },
  { value: 13, label: '13' },
  { value: 14, label: '14' },
]

export const REGION_OPTIONS: SelectOption<RegionalTaxProfileKey>[] = Object.values(
  REGIONAL_TAX_PROFILES,
).map((profile) => ({
  value: profile.key,
  label: profile.label,
}))

export const MUNICIPAL_OPTIONS: SelectOption<MunicipalTaxProfileKey>[] = Object.values(
  MUNICIPAL_TAX_PROFILES,
).map((profile) => ({
  value: profile.key,
  label: profile.label,
}))

export function getMunicipalOptionsByRegion(
  regionKey: RegionalTaxProfileKey,
): SelectOption<MunicipalTaxProfileKey>[] {
  return Object.values(MUNICIPAL_TAX_PROFILES)
    .filter((profile) => profile.regionKey === regionKey)
    .map((profile) => ({
      value: profile.key,
      label: profile.label,
    }))
}

function buildSalaryAssumptions(
  regionKey: RegionalTaxProfileKey,
  municipalKey: MunicipalTaxProfileKey,
): SalaryAssumptions {
  const regionProfile = REGIONAL_TAX_PROFILES[regionKey]
  const municipalProfile = MUNICIPAL_TAX_PROFILES[municipalKey]

  return {
    city: municipalProfile.label,
    region: regionProfile.label,
    contractType: 'Lavoratore dipendente privato standard',
    notes: [
      'Stima riferita a un lavoratore dipendente privato standard.',
      `Addizionale comunale stimata sul Comune di ${municipalProfile.label}.`,
      `Addizionale regionale stimata sulla Regione ${regionProfile.label}.`,
      'Nessun beneficio fiscale speciale, bonus o casistica personale aggiuntiva.',
      'Calcolo semplificato utile per prototipo UI, non sostituisce un motore payroll completo.',
    ],
  }
}

export const DEFAULT_SALARY_ASSUMPTIONS = buildSalaryAssumptions(
  DEFAULT_REGION_KEY,
  DEFAULT_MUNICIPAL_KEY,
)

export function getRegionalTaxProfile(
  regionKey: RegionalTaxProfileKey,
): RegionalTaxProfile {
  const profile = REGIONAL_TAX_PROFILES[regionKey]

  if (!profile) {
    throw new Error(`Profilo regionale non valido: ${regionKey}.`)
  }

  return profile
}

export function getMunicipalTaxProfile(
  municipalKey: MunicipalTaxProfileKey,
): MunicipalTaxProfile {
  const profile = MUNICIPAL_TAX_PROFILES[municipalKey]

  if (!profile) {
    throw new Error(`Profilo comunale non valido: ${municipalKey}.`)
  }

  return profile
}

export function buildSalaryAssumptionsForSelection(
  regionKey: RegionalTaxProfileKey,
  municipalKey: MunicipalTaxProfileKey,
): SalaryAssumptions {
  return buildSalaryAssumptions(regionKey, municipalKey)
}
