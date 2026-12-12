import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Keeps list filters in the address bar, so Back returns to the same filtered view. */
export function useFilters<T extends Record<string, string>>(defaults: T) {
  const [params, setParams] = useSearchParams()
  const signature = JSON.stringify(defaults)

  const filters = useMemo(() => {
    const base = JSON.parse(signature) as T
    return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, params.get(key) ?? value])) as T
  }, [params, signature])

  const setFilters = useCallback(
    (patch: Partial<T>) => {
      const base = JSON.parse(signature) as T
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          for (const [key, value] of Object.entries(patch) as [string, string][]) {
            if (value === base[key]) next.delete(key)
            else next.set(key, value)
          }
          return next
        },
        { replace: true },
      )
    },
    [setParams, signature],
  )

  return [filters, setFilters] as const
}

export const matches = (query: string, ...fields: (string | undefined)[]) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const text = fields.filter(Boolean).join(' ').toLowerCase()
  return words.every((word) => text.includes(word))
}
