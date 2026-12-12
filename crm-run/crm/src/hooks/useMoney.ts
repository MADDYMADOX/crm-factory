import { useMemo } from 'react'
import { formatMoney, formatMoneyCompact } from '../lib/format'
import { useCrm } from '../store/useCrm'

/** Formatters for the currency chosen in Settings. */
export function useMoney() {
  const currency = useCrm((s) => s.currency)
  return useMemo(
    () => ({
      currency,
      money: (value: number) => formatMoney(value, currency),
      compact: (value: number) => formatMoneyCompact(value, currency),
    }),
    [currency],
  )
}
