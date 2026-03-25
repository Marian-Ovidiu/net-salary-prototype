# Salary Calculator Prototype

Una web app a pagina singola che stima il **netto annuale** e il **netto mensile** a partire da una **Retribuzione Annua Lorda (RAL)**.

Il prototipo è volutamente semplificato ed è pensato per dimostrare:
- capacità di strutturare informazioni
- decomposizione della logica di calcolo
- riutilizzo della logica core
- una UI pulita e orientata al prodotto

Non è un motore paghe completo e non copre tutti i casi reali.

---

## Cosa fa il prototipo

L’applicazione permette di inserire:
- RAL (retribuzione annua lorda)
- numero di mensilità
- regione
- profilo di addizionale comunale

E restituisce una stima di:
- netto annuale
- netto mensile
- contributi INPS
- imponibile
- IRPEF lorda
- detrazione da lavoro dipendente
- IRPEF netta
- addizionale regionale
- addizionale comunale
- totale tasse
- totale trattenute

La UI utilizza un core di calcolo riutilizzabile scritto in TypeScript.

---

## Assunzioni semplificate

Il modello è volutamente semplificato.

Assunzioni principali:
- lavoratore standard
- nessuna agevolazione fiscale
- nessun familiare a carico
- nessun reddito aggiuntivo
- nessun fringe benefit
- nessun caso contrattuale particolare
- calcolo stimato, non simulazione mensile reale

Le addizionali regionali e comunali sono basate su un **set limitato di profili predefiniti** inclusi nel prototipo.

---

## Struttura del progetto

```text
src/
  cli/
    runCalculator.ts
  components/
    ...
  constants/
    taxConfig.ts
  core/
    contributions.ts
    deductions.ts
    irpef.ts
    localTaxes.ts
    salaryCalculator.ts
  types/
    salary.ts
  utils/
    currency.ts