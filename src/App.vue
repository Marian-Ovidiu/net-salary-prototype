<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import {
  buildSalaryAssumptionsForSelection,
  DEFAULT_MUNICIPAL_KEY,
  DEFAULT_REGION_KEY,
  MONTHLY_INSTALLMENT_OPTIONS,
  getMunicipalOptionsByRegion,
  MUNICIPAL_TAX_PROFILES,
  REGIONAL_TAX_PROFILES,
  REGION_OPTIONS,
} from './constants/taxConfig'
import type {
  MunicipalTaxProfileKey,
  RegionalTaxProfileKey,
} from './constants/taxConfig'
import { calculateNetSalary } from './core/salaryCalculator'
import type { SalaryCalculationResult } from './types/salary'
import { formatEuro } from './utils/currency'

type MonthlyInstallments = '12' | '13' | '14'

const defaultMonthlyInstallments: MonthlyInstallments = '13'

const ral = ref('')
const monthlyInstallments = ref<MonthlyInstallments>(defaultMonthlyInstallments)
const regionKey = ref<RegionalTaxProfileKey>(DEFAULT_REGION_KEY)
const municipalKey = ref<MunicipalTaxProfileKey>(DEFAULT_MUNICIPAL_KEY)
const result = ref<SalaryCalculationResult | null>(null)
const resultCard = ref<HTMLElement | null>(null)
const ralError = ref('')
const formError = ref('')

const municipalOptions = computed(() => getMunicipalOptionsByRegion(regionKey.value))

watch(
  regionKey,
  (nextRegionKey) => {
    const selectedMunicipalProfile = MUNICIPAL_TAX_PROFILES[municipalKey.value]

    if (selectedMunicipalProfile?.regionKey === nextRegionKey) {
      return
    }

    const fallbackOption = getMunicipalOptionsByRegion(nextRegionKey)[0]

    if (fallbackOption) {
      municipalKey.value = fallbackOption.value
    }
  },
  { immediate: true },
)

const currentAssumptions = computed(() =>
  buildSalaryAssumptionsForSelection(regionKey.value, municipalKey.value),
)

const assumptionsRows = computed(() => [
  `Regione: ${REGIONAL_TAX_PROFILES[regionKey.value].label}.`,
  `Profilo comunale: ${MUNICIPAL_TAX_PROFILES[municipalKey.value].label} (${(
    MUNICIPAL_TAX_PROFILES[municipalKey.value].rate * 100
  ).toFixed(1)}%).`,
  `Mensilità: ${monthlyInstallments.value}.`,
  `Caso standard: ${currentAssumptions.value.contractType}.`,
])

const breakdownRows = computed(() => {
  if (!result.value) {
    return []
  }

  const { breakdown } = result.value

  return [
    {
      label: 'Contributi dipendente',
      value: formatEuro(breakdown.employeeContributions),
      tone: 'default',
    },
    {
      label: 'Imponibile fiscale',
      value: formatEuro(breakdown.taxableIncome),
      tone: 'default',
    },
    {
      label: 'IRPEF lorda',
      value: formatEuro(breakdown.grossIrpef),
      tone: 'default',
    },
    {
      label: 'Detrazione lavoro dipendente',
      value: formatEuro(breakdown.employmentDeduction),
      tone: 'default',
    },
    {
      label: 'IRPEF netta',
      value: formatEuro(breakdown.netIrpef),
      tone: 'default',
    },
    {
      label: 'Addizionale regionale',
      value: formatEuro(breakdown.regionalTax),
      tone: 'default',
    },
    {
      label: 'Addizionale comunale',
      value: formatEuro(breakdown.municipalTax),
      tone: 'default',
    },
    {
      label: 'Totale imposte',
      value: formatEuro(breakdown.totalTaxes),
      tone: 'total',
    },
    {
      label: 'Totale trattenute',
      value: formatEuro(breakdown.totalWithholdings),
      tone: 'total',
    },
  ]
})

function handleSubmit() {
  ralError.value = ''
  formError.value = ''

  const rawRal = String(ral.value ?? '')
  const parsedRal = Number(rawRal)

  if (!rawRal.trim()) {
    result.value = null
    ralError.value = 'Inserisci la tua RAL per avviare la stima.'
    return
  }

  if (!Number.isFinite(parsedRal) || parsedRal <= 0) {
    result.value = null
    ralError.value = 'Inserisci una RAL valida e positiva.'
    return
  }

  try {
    result.value = calculateNetSalary({
      ral: parsedRal,
      monthlyInstallments: Number(monthlyInstallments.value),
      regionKey: regionKey.value,
      municipalKey: municipalKey.value,
    })

    void nextTick(() => {
      resultCard.value?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    })
  } catch (caughtError) {
    result.value = null
    formError.value =
      caughtError instanceof Error
        ? `Calcolo non completato: ${caughtError.message}`
        : 'Calcolo non completato. Controlla i valori inseriti e riprova.'
  }
}

function resetForm() {
  ral.value = ''
  monthlyInstallments.value = defaultMonthlyInstallments
  regionKey.value = DEFAULT_REGION_KEY
  municipalKey.value = DEFAULT_MUNICIPAL_KEY
  result.value = null
  ralError.value = ''
  formError.value = ''
}
</script>

<template>
  <main class="app-shell">
    <header class="page-header" aria-labelledby="page-title">
      <h1 id="page-title">Calcolatore stipendio</h1>
      <p class="page-header__description">
        Inserisci RAL, mensilità, regione e comune per ottenere una stima del
        netto e del dettaglio fiscale principale.
      </p>
    </header>

    <section class="page-grid" aria-label="Layout calcolatore stipendio">
      <aside class="left-column">
        <section class="surface-card input-card" aria-labelledby="input-card-title">
          <div class="card-heading">
            <p class="card-kicker">Inserimento</p>
            <h2 id="input-card-title">Dati di ingresso</h2>
          </div>

          <p class="card-copy">
            Inserisci i valori principali necessari per preparare la simulazione.
          </p>

          <form class="input-form" @submit.prevent="handleSubmit">
            <p v-if="formError" class="form-error" role="alert">
              {{ formError }}
            </p>

            <div class="form-field">
              <label class="field-label" for="gross-annual-salary">RAL</label>
              <input
                id="gross-annual-salary"
                v-model="ral"
                class="text-input"
                :class="{ 'text-input--error': ralError }"
                type="number"
                inputmode="decimal"
                min="0"
                step="100"
                placeholder="es. 35000"
                aria-describedby="gross-annual-salary-hint gross-annual-salary-error"
                :aria-invalid="ralError ? 'true' : 'false'"
              />
              <p id="gross-annual-salary-hint" class="field-hint">
                Inserisci l'importo annuo lordo prima di imposte e contributi.
              </p>
              <p v-if="ralError" id="gross-annual-salary-error" class="field-error">
                {{ ralError }}
              </p>
            </div>

            <div class="form-field">
              <label class="field-label" for="monthly-installments">Mensilità</label>
              <select
                id="monthly-installments"
                v-model="monthlyInstallments"
                class="select-input"
              >
                <option
                  v-for="option in MONTHLY_INSTALLMENT_OPTIONS"
                  :key="option.value"
                  :value="String(option.value)"
                >
                  {{ option.label }}
                </option>
              </select>
              <p class="field-hint">Seleziona in quante mensilità viene distribuito lo stipendio.</p>
            </div>

            <div class="form-field">
              <label class="field-label" for="region-key">Regione</label>
              <select id="region-key" v-model="regionKey" class="select-input">
                <option
                  v-for="option in REGION_OPTIONS"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
              <p class="field-hint">Seleziona il profilo regionale per l'addizionale locale.</p>
            </div>

            <div class="form-field">
              <label class="field-label" for="municipal-key">Comune / profilo comunale</label>
              <select id="municipal-key" v-model="municipalKey" class="select-input">
                <option
                  v-for="option in municipalOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
              <p class="field-hint">Seleziona il comune usato per l'addizionale comunale stimata.</p>
            </div>

            <button class="primary-action" type="submit">Calcola stipendio netto</button>
            <button class="secondary-action" type="button" @click="resetForm">Reimposta</button>
          </form>
        </section>
      </aside>

      <div class="right-column">
        <section
          ref="resultCard"
          class="surface-card result-card"
          aria-labelledby="result-card-title"
        >
          <div class="card-heading">
            <p class="card-kicker">Risultato</p>
            <h2 id="result-card-title">Stima stipendio netto</h2>
          </div>

          <template v-if="result">
            <div class="result-hero">
              <span class="result-hero__label">Netto annuo</span>
              <strong class="result-hero__value">
                {{ formatEuro(result.breakdown.annualNet) }}
              </strong>
              <p class="result-hero__note">Solo stima</p>
            </div>

            <div class="result-stats" aria-label="Statistiche secondarie stipendio">
              <article class="result-stat">
                <span class="result-stat__label">Netto mensile</span>
                <strong class="result-stat__value">
                  {{ formatEuro(result.breakdown.monthlyNet) }}
                </strong>
              </article>

              <article class="result-stat">
                <span class="result-stat__label">Totale trattenute</span>
                <strong class="result-stat__value">
                  {{ formatEuro(result.breakdown.totalWithholdings) }}
                </strong>
              </article>
            </div>
          </template>

          <template v-else>
            <div class="result-empty">
              <p class="result-empty__title">Pronto per il calcolo</p>
              <p class="result-empty__copy">
                Inserisci la tua RAL per vedere una stima del reddito netto.
              </p>

              <div class="metric-placeholder" aria-hidden="true">
                <span class="metric-placeholder__label"></span>
                <span class="metric-placeholder__value"></span>
              </div>
            </div>
          </template>
        </section>

        <section class="surface-card breakdown-card" aria-labelledby="breakdown-card-title">
          <div class="card-heading">
            <p class="card-kicker">Dettaglio</p>
            <h2 id="breakdown-card-title">Dettaglio del calcolo</h2>
          </div>

          <template v-if="result">
            <p class="card-copy">
              Output del core esposto direttamente nella UI senza duplicare la logica fiscale.
            </p>

            <dl class="breakdown-table">
              <template v-for="row in breakdownRows" :key="row.label">
                <dt :class="{ 'breakdown-table__term--total': row.tone === 'total' }">
                  {{ row.label }}
                </dt>
                <dd :class="{ 'breakdown-table__value--total': row.tone === 'total' }">
                  {{ row.value }}
                </dd>
              </template>
            </dl>

            <p class="breakdown-note">
              Stima semplificata. Include la detrazione standard per lavoro
              dipendente, senza benefici fiscali speciali o casistiche personali.
            </p>
          </template>

          <template v-else>
            <p class="card-copy">
              Contributi, imposte e importi intermedi compariranno qui dopo il calcolo.
            </p>

            <div class="breakdown-list" aria-hidden="true">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </template>
        </section>

        <section class="surface-card assumptions-card" aria-labelledby="assumptions-card-title">
          <div class="card-heading">
            <p class="card-kicker">Assunzioni</p>
            <h2 id="assumptions-card-title">Assunzioni di calcolo</h2>
          </div>

          <p class="card-copy">
            Parametri e contesto della stima, separati dal dettaglio numerico del
            calcolo.
          </p>

          <ul class="assumptions-list">
            <li v-for="assumption in assumptionsRows" :key="assumption">
              {{ assumption }}
            </li>
          </ul>
        </section>
      </div>
    </section>
  </main>
</template>
