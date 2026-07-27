import { NextRequest, NextResponse } from "next/server"
import {
  clearTokenCache,
  generateReference,
  getAccessToken,
  getBaseUrl,
  logPayPalError,
  type PayPalErrorBody,
} from "@/lib/paypal"
import { CURRENCY, validateAmount } from "@/lib/payment-amount"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  let amountInput: unknown

  try {
    const body = await request.json()
    amountInput = body?.amount
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  // The browser supplies the amount, so the server re-validates it rather than
  // trusting the client-side check.
  const amount = validateAmount(amountInput)
  if (!amount.ok) {
    return NextResponse.json({ error: amount.reason }, { status: 400 })
  }

  const reference = generateReference()

  try {
    const accessToken = await getAccessToken()

    const response = await fetch(`${getBaseUrl()}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        // Idempotency: a retried request cannot create a second order.
        "PayPal-Request-Id": reference,
      },
      cache: "no-store",
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            invoice_id: reference,
            description: "Global Auto Parts payment",
            amount: {
              currency_code: CURRENCY,
              value: amount.value,
            },
          },
        ],
        application_context: {
          brand_name: "Global Auto Parts",
          // Without this PayPal collects a shipping address we have no use for.
          shipping_preference: "NO_SHIPPING",
          // Makes the final PayPal button read "Pay Now" instead of "Continue".
          user_action: "PAY_NOW",
        },
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      if (response.status === 401) clearTokenCache()
      logPayPalError("create-order", response.status, data as PayPalErrorBody)
      return NextResponse.json(
        { error: "We couldn't start that payment. Please try again." },
        { status: 502 },
      )
    }

    return NextResponse.json({ id: data.id, reference })
  } catch (error) {
    console.error(
      "[paypal] create-order threw:",
      error instanceof Error ? error.message : "unknown error",
    )
    return NextResponse.json(
      { error: "Payments are temporarily unavailable. Please call 888-210-8563." },
      { status: 500 },
    )
  }
}
