const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const isEmail = (value: string) => EMAIL.test(value.trim())

export const required = (label: string) => (value: string) =>
  value.trim() ? undefined : `${label} is required`

export const emailRule = (value: string) =>
  !value.trim() ? 'Email is required' : isEmail(value) ? undefined : 'Enter a valid email address'

export function moneyRule(value: string): string | undefined {
  if (!value.trim()) return 'Value is required'
  const amount = Number(value)
  return Number.isFinite(amount) && amount >= 0 ? undefined : 'Enter a value of 0 or more'
}

/** Only http(s) links are ever opened; anything else is treated as plain text. */
export function safeUrl(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : undefined
  } catch {
    return undefined
  }
}

export const websiteRule = (value: string) =>
  !value.trim() || safeUrl(value) ? undefined : 'Enter a valid website address'

export const parseTags = (value: string): string[] => [
  ...new Set(
    value
      .split(/[,;|]/)
      .map((tag) => tag.trim())
      .filter(Boolean),
  ),
]
