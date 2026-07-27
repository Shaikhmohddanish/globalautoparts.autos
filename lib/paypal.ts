// PayPal REST API helpers. Server-only: this module reads PAYPAL_CLIENT_SECRET
// and uses Buffer, so it must never be imported from a client component.
// Amount validation lives in lib/payment-amount.ts, which is safe on both sides.

const SANDBOX_API = "https://api-m.sandbox.paypal.com"
const LIVE_API = "https://api-m.paypal.com"

/**
 * Defaults to sandbox so a deploy that forgets PAYPAL_ENV cannot charge real cards.
 */
export function getBaseUrl(): string {
  return process.env.PAYPAL_ENV === "live" ? LIVE_API : SANDBOX_API
}

export function isLive(): boolean {
  return process.env.PAYPAL_ENV === "live"
}

/**
 * Reference stamped onto every order so a payment in the PayPal dashboard can be
 * traced back even though the form only collects an amount.
 */
export function generateReference(): string {
  const time = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `GAP-${time}-${rand}`
}

// PayPal access tokens last ~9 hours; cache in module scope rather than
// re-authenticating on every request.
let cachedToken: { value: string; expiresAt: number } | null = null

/**
 * The client ID is public by design — the browser needs it to load the PayPal SDK.
 * It is read here on the server and passed down to the pay form as a prop, so the
 * project only needs one env var name rather than a NEXT_PUBLIC_ duplicate.
 */
export function getPublicClientId(): string {
  return process.env.PAYPAL_CLIENT_ID ?? process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? ""
}

export function getCredentials(): { clientId: string; clientSecret: string } {
  const clientId = getPublicClientId()
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error("PayPal is not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.")
  }

  return { clientId, clientSecret }
}

export async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value
  }

  const { clientId, clientSecret } = getCredentials()
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")

  const response = await fetch(`${getBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  })

  if (!response.ok) {
    // Never log the response body here — it can echo credential material.
    throw new Error(`PayPal auth failed with status ${response.status}`)
  }

  const data = (await response.json()) as { access_token: string; expires_in: number }

  cachedToken = {
    value: data.access_token,
    // 60s safety margin so a token never expires mid-request.
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  }

  return cachedToken.value
}

/** Clears the cached token — call when PayPal rejects it as expired/invalid. */
export function clearTokenCache(): void {
  cachedToken = null
}

export type PayPalErrorBody = {
  name?: string
  message?: string
  debug_id?: string
  details?: Array<{ issue?: string; description?: string }>
}

/**
 * Logs the PayPal debug_id and issue codes for support, without dumping the full
 * payload (which can contain payer details).
 */
export function logPayPalError(context: string, status: number, body: PayPalErrorBody): void {
  const issues = body.details?.map((d) => d.issue).filter(Boolean).join(", ")
  console.error(
    `[paypal] ${context} failed status=${status} name=${body.name ?? "?"} ` +
      `debug_id=${body.debug_id ?? "?"}${issues ? ` issues=${issues}` : ""}`,
  )
}
