export function formatEuro(value: number): string {
  if (!Number.isFinite(value)) {
    throw new Error('Importo non valido. Inserire un numero finito.')
  }

  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(value)
}
