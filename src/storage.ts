import { validateExpense } from './expense'
import type { ExpenseDraft } from './expense'

export const STORAGE_KEY = 'calcapp.expenses'

// Browser cookies are capped at ~4 KB each (RFC 6265), measured across the whole
// Set-Cookie string (name + value + attributes), and the browser silently drops an
// over-long value. We budget the payload at 4096 minus 64 bytes of attribute headroom
// (`; Path=/; SameSite=Strict; Max-Age=…[; Secure]`) and REFUSE to write rather than let
// data disappear without a trace (DEC-005 / SEC-003 / RVW-001 / RVW-025).
export const MAX_COOKIE_BYTES = 4096 - 64

// Cookie lifetime: 90 days — durable across browser restarts (REQ-007) while
// staying a bounded "short Max-Age" per DEC-005 / SEC-002 (RVW-003).
export const MAX_AGE_SECONDS = 60 * 60 * 24 * 90

// What lives in storage: a draft plus the id the add flow gives it. The id is
// optional because saveExpenses also accepts bare drafts (plan T3).
export type Expense = ExpenseDraft & { id?: string }

export type SaveResult =
  | { ok: true }
  | { ok: false; reason: 'capacity'; message: string }

const CAPACITY_MESSAGE = 'Storage is almost full — delete some expenses or this one will not save.'

// A stored row is a valid draft (validated by the SAME rules as the form —
// DEC-006) plus an optional non-empty id. Reusing validateExpense keeps a single
// rule source, so the write and read sides cannot drift (RVW-003).
function parseStoredExpense(value: unknown): Expense | null {
  if (typeof value !== 'object' || value === null) return null

  const raw = value as Record<string, unknown>
  if (raw.id !== undefined && (typeof raw.id !== 'string' || raw.id === '')) return null

  // A stored amount must be a real number, not a numeric string: the read side
  // mirrors what saveExpenses writes, it does not loosen it. (validateExpense
  // coerces strings for the form, so this one strictness guard stays local.)
  if (typeof raw.amount !== 'number') return null

  // Same strictness for the date: validateExpense calls .trim() on it, so a
  // non-string would otherwise throw and crash the render (RVW-001).
  if (typeof raw.date !== 'string') return null

  const result = validateExpense({
    amount: raw.amount,
    category: raw.category as string,
    date: raw.date as string,
  })
  if (!result.ok) return null

  return raw.id === undefined ? result.value : { ...result.value, id: raw.id }
}

function parseList(raw: string): Expense[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }

  if (!Array.isArray(parsed)) return []

  return parsed.map(parseStoredExpense).filter((expense): expense is Expense => expense !== null)
}

function readCookie(): string | null {
  const escaped = STORAGE_KEY.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`))
  if (!match) return null

  try {
    return decodeURIComponent(match[1])
  } catch {
    // Malformed percent-encoding → behave as if the cookie were absent (RVW-002).
    return null
  }
}

// The full `name=value` length the browser would store — used both to write and
// to warn before we get there.
function encodedLength(expenses: readonly ExpenseDraft[]): number {
  return `${STORAGE_KEY}=${encodeURIComponent(JSON.stringify(expenses))}`.length
}

export function isNearCapacity(expenses: readonly ExpenseDraft[]): boolean {
  return encodedLength(expenses) >= MAX_COOKIE_BYTES * 0.9
}

export function saveExpenses(expenses: readonly ExpenseDraft[]): SaveResult {
  // Pre-check the length: refuse over-cap writes instead of letting the browser
  // truncate silently (SEC-003). The previous value is left untouched.
  if (encodedLength(expenses) > MAX_COOKIE_BYTES) {
    return { ok: false, reason: 'capacity', message: CAPACITY_MESSAGE }
  }

  const encoded = encodeURIComponent(JSON.stringify(expenses))
  const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : ''
  // Bounded, durable cookie (90 days) — matches the SEC-001/DEC-005 "short
  // Max-Age" mitigation (RVW-003).
  document.cookie = `${STORAGE_KEY}=${encoded}; Path=/; SameSite=Strict; Max-Age=${MAX_AGE_SECONDS}${secure}`

  return { ok: true }
}

export function loadExpenses(): Expense[] {
  const raw = readCookie()
  if (raw !== null) return parseList(raw)

  // One-shot migration from the legacy localStorage store (RVW-002). We only
  // clear the old copy once the new store has accepted it — never before, so a
  // failed migration cannot lose data.
  if (typeof localStorage !== 'undefined') {
    const legacy = localStorage.getItem(STORAGE_KEY)
    if (legacy !== null) {
      const migrated = parseList(legacy)
      if (saveExpenses(migrated).ok) localStorage.removeItem(STORAGE_KEY)
      return migrated
    }
  }

  return []
}
