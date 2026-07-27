import { NextRequest, NextResponse } from "next/server"
import {
  clearTokenCache,
  getAccessToken,
  getBaseUrl,
  logPayPalError,
  type PayPalErrorBody,
} from "@/lib/paypal"

export const dynamic = "force-dynamic"

type CaptureDetails = {
  status: "COMPLETED" | "PENDING" | "DECLINED" | string
  captureId: string | null
  amount: string | null
  reference: string | null
}

function readCapture(order: any): CaptureDetails {
  const unit = order?.purchase_units?.[0]
  const capture = unit?.payments?.captures?.[0]

  return {
    status: capture?.status ?? order?.status ?? "UNKNOWN",
    captureId: capture?.id ?? null,
    amount: capture?.amount?.value ?? unit?.amount?.value ?? null,
    reference: capture?.invoice_id ?? unit?.invoice_id ?? null,
  }
}

export async function POST(request: NextRequest) {
  let orderID: unknown

  try {
    const body = await request.json()
    orderID = body?.orderID
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  if (typeof orderID !== "string" || !/^[A-Z0-9]{5,32}$/i.test(orderID)) {
    return NextResponse.json({ error: "Invalid order reference." }, { status: 400 })
  }

  try {
    const accessToken = await getAccessToken()
    const base = getBaseUrl()

    const response = await fetch(`${base}/v2/checkout/orders/${orderID}/capture`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        // Retrying a capture must not take the money twice.
        "PayPal-Request-Id": `capture-${orderID}`,
      },
      cache: "no-store",
    })

    const data = await response.json()

    if (!response.ok) {
      if (response.status === 401) clearTokenCache()

      const body = data as PayPalErrorBody
      const issue = body.details?.[0]?.issue

      // The buyer's card was refused. PayPal wants the client to call
      // actions.restart() so they can pick a different funding source.
      if (issue === "INSTRUMENT_DECLINED") {
        return NextResponse.json(
          { restart: true, error: "That payment method was declined. Please try another." },
          { status: 200 },
        )
      }

      // A double-submit — the order already went through. Fetch the original
      // capture so the customer still sees their confirmation.
      if (issue === "ORDER_ALREADY_CAPTURED") {
        const lookup = await fetch(`${base}/v2/checkout/orders/${orderID}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        })

        if (lookup.ok) {
          const order = await lookup.json()
          return NextResponse.json({ ...readCapture(order), alreadyCaptured: true })
        }
      }

      logPayPalError("capture-order", response.status, body)
      return NextResponse.json(
        { error: "We couldn't complete that payment. No charge was made." },
        { status: 502 },
      )
    }

    return NextResponse.json(readCapture(data))
  } catch (error) {
    console.error(
      "[paypal] capture-order threw:",
      error instanceof Error ? error.message : "unknown error",
    )
    return NextResponse.json(
      { error: "We couldn't confirm that payment. Please call 888-210-8563 before retrying." },
      { status: 500 },
    )
  }
}
