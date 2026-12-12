import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns'
import type { Currency } from '../types'

const LOCALES: Record<Currency, string> = { USD: 'en-US', INR: 'en-IN' }

export function formatMoney(value: number, currency: Currency): string {
  return new Intl.NumberFormat(LOCALES[currency], {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatMoneyCompact(value: number, currency: Currency): string {
  return new Intl.NumberFormat(LOCALES[currency], {
    style: 'currency',
    currency,
    notation: 'compact',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value)
}

/** "12 Dec 2026" for both ISO timestamps and yyyy-MM-dd dates. */
export function formatDate(value?: string | Date): string {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, 'd MMM yyyy') : '—'
}

export function formatDateTime(value: string): string {
  const date = parseISO(value)
  return isValid(date) ? format(date, "d MMM yyyy 'at' HH:mm") : '—'
}

export function relativeTime(value?: string): string {
  if (!value) return 'Never'
  const date = parseISO(value)
  if (!isValid(date)) return '—'
  if (Math.abs(Date.now() - date.getTime()) < 60_000) return 'just now'
  return formatDistanceToNow(date, { addSuffix: true }).replace('about ', '')
}

/** Local calendar day as yyyy-MM-dd. These strings compare correctly with < and >. */
export const dayKey = (date: Date = new Date()): string => format(date, 'yyyy-MM-dd')

export const percent = (value: number): string => `${Math.round(value)}%`

export const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (parts[0][0] + last).toUpperCase()
}
