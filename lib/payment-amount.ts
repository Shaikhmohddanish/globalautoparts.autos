// Pure, isomorphic amount validation shared by the pay form (client) and the
// PayPal API routes (server). Deliberately free of server-only code so importing
// it into a client component pulls nothing sensitive into the browser bundle.

export const CURRENCY = "USD"

// Bounds in whole cents. All comparisons use integer cents, never float math.
export const MIN_AMOUNT_CENTS = 100 // $1.00
export const MAX_AMOUNT_CENTS = 2_500_000 // $25,000.00

export type AmountResult = { ok: true; value: string } | { ok: false; reason: string }

export function formatUsd(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

/**
 * Single source of truth for what counts as a payable amount.
 * Returns a normalized 2-decimal string, e.g. "250.00".
 */
export function validateAmount(input: unknown): AmountResult {
  if (typeof input !== "string" && typeof input !== "number") {
    return { ok: false, reason: "Enter an amount." }
  }

  const raw = String(input).trim().replace(/^\$/, "").replace(/,/g, "")

  if (raw === "") {
    return { ok: false, reason: "Enter an amount." }
  }

  if (!/^\d{1,7}(\.\d{1,2})?$/.test(raw)) {
    return { ok: false, reason: "Enter a valid dollar amount, e.g. 250.00" }
  }

  const cents = Math.round(Number(raw) * 100)

  if (!Number.isFinite(cents)) {
    return { ok: false, reason: "Enter a valid dollar amount, e.g. 250.00" }
  }
  if (cents < MIN_AMOUNT_CENTS) {
    return { ok: false, reason: `Minimum payment is ${formatUsd(MIN_AMOUNT_CENTS)}.` }
  }
  if (cents > MAX_AMOUNT_CENTS) {
    return {
      ok: false,
      reason: `For payments over ${formatUsd(MAX_AMOUNT_CENTS)}, please call us at 888-210-8563.`,
    }
  }

  return { ok: true, value: (cents / 100).toFixed(2) }
}
