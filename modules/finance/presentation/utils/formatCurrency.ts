/**
 * Formats an amount in Colombian pesos (COP) using the es-CO locale:
 * narrow currency symbol ($), thousand dots, decimal comma, 2 decimals,
 * e.g. "$ 12.345,67". COP formatting conventions are inherently Colombian,
 * so es-CO is used regardless of the app's UI language.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
