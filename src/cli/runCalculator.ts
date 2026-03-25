import { SALARY_BREAKDOWN_LABELS } from '../constants/salaryLabels'
import {
  DEFAULT_MONTHLY_INSTALLMENTS,
  DEFAULT_MUNICIPAL_KEY,
  DEFAULT_REGION_KEY,
} from '../constants/taxConfig'
import { calculateNetSalary } from '../core/salaryCalculator'
import { formatEuro } from '../utils/currency'

interface CliInput {
  ral: number
  monthlyInstallments: number
  showAssumptions: boolean
}

function parseNumber(rawValue: string | undefined): number | null {
  if (!rawValue) {
    return null
  }

  const normalizedValue = rawValue.replace(',', '.').trim()
  const parsedValue = Number(normalizedValue)

  return Number.isFinite(parsedValue) ? parsedValue : null
}

function parsePositiveInteger(rawValue: string | undefined): number | null {
  const parsedValue = parseNumber(rawValue)

  if (parsedValue === null || !Number.isInteger(parsedValue) || parsedValue <= 0) {
    return null
  }

  return parsedValue
}

function readCliInput(): CliInput {
  const args = process.argv.slice(2)
  const showAssumptions = args.includes('--assumptions')
  const positionalArgs = args.filter((arg) => arg !== '--assumptions')
  const ral = parseNumber(positionalArgs[0])

  if (ral === null || ral <= 0) {
    throw new Error(
      'RAL mancante o non valida. Uso: npm run cli -- <ral> [mensilita] [--assumptions].',
    )
  }

  const monthlyInstallmentsArg = positionalArgs[1]

  if (!monthlyInstallmentsArg) {
    return {
      ral,
      monthlyInstallments: DEFAULT_MONTHLY_INSTALLMENTS,
      showAssumptions,
    }
  }

  const monthlyInstallments = parsePositiveInteger(monthlyInstallmentsArg)

  if (monthlyInstallments === null) {
    throw new Error('Mensilita non valide. Inserire un numero intero positivo.')
  }

  return { ral, monthlyInstallments, showAssumptions }
}

function printSection(title: string): void {
  console.log(title)
  console.log('-'.repeat(title.length))
}

function printAssumptions(notes: string[]): void {
  printSection('Assunzioni prototipo')
  for (const note of notes) {
    console.log(`- ${note}`)
  }
}

async function main(): Promise<void> {
  const { ral, monthlyInstallments, showAssumptions } = readCliInput()
  const { breakdown, assumptions } = calculateNetSalary({
    ral,
    monthlyInstallments,
    regionKey: DEFAULT_REGION_KEY,
    municipalKey: DEFAULT_MUNICIPAL_KEY,
  })

  console.log(`Calcolo netto da RAL | mensilita: ${monthlyInstallments}`)
  console.log('')
  printSection('Breakdown')

  const lines = [
    ['ral', breakdown.ral],
    ['employeeContributions', breakdown.employeeContributions],
    ['taxableIncome', breakdown.taxableIncome],
    ['grossIrpef', breakdown.grossIrpef],
    ['employmentDeduction', breakdown.employmentDeduction],
    ['netIrpef', breakdown.netIrpef],
    ['regionalTax', breakdown.regionalTax],
    ['municipalTax', breakdown.municipalTax],
    ['totalTaxes', breakdown.totalTaxes],
    ['totalWithholdings', breakdown.totalWithholdings],
    ['annualNet', breakdown.annualNet],
    ['monthlyNet', breakdown.monthlyNet],
  ] as const

  for (const [key, value] of lines) {
    console.log(`${SALARY_BREAKDOWN_LABELS[key].padEnd(31)} ${formatEuro(value)}`)
  }

  if (showAssumptions) {
    console.log('')
    console.log(
      `Contesto: ${assumptions.contractType}, ${assumptions.city}, ${assumptions.region}`,
    )
    printAssumptions(assumptions.notes)
  }
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error
      ? error.message
      : 'Si e verificato un errore inatteso durante il calcolo.'
  console.error(`Errore: ${message}`)
  process.exitCode = 1
})
