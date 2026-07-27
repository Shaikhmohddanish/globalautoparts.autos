"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import {
  PayPalButtons,
  PayPalScriptProvider,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js"
import { CheckCircle, Loader2, Lock, Phone } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { CURRENCY, validateAmount } from "@/lib/payment-amount"

type Receipt = {
  amount: string | null
  captureId: string | null
  reference: string | null
  pending: boolean
}

/**
 * `clientId` is supplied by the server component in app/pay/page.tsx rather than
 * read from a NEXT_PUBLIC_ env var, so the project needs only one variable name.
 * The client ID is public by design; the secret never leaves the server.
 */
export function PayNowForm({ clientId }: { clientId: string }) {
  if (!clientId) {
    return (
      <Card className="border-destructive/30">
        <CardContent className="p-6 text-center">
          <h2 className="mb-2 text-lg font-semibold">Online payments are unavailable</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Our payment system isn&apos;t configured right now. Please call us and we&apos;ll take
            your payment over the phone.
          </p>
          <Button asChild>
            <a href="tel:8882108563">
              <Phone className="h-4 w-4" />
              888-210-8563
            </a>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <PayPalScriptProvider
      options={{
        clientId,
        currency: CURRENCY,
        intent: "capture",
        components: "buttons",
      }}
    >
      <PayNowFormInner />
    </PayPalScriptProvider>
  )
}

function PayNowFormInner() {
  const { toast } = useToast()
  const [{ isPending: sdkLoading, isRejected: sdkFailed }] = usePayPalScriptReducer()

  const [amount, setAmount] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [receipt, setReceipt] = useState<Receipt | null>(null)

  // The PayPal buttons capture their callbacks once, when they mount. Reading the
  // `amount` state inside createOrder would send whatever value was current at
  // mount time, so the live value is mirrored into a ref and read from there.
  const amountRef = useRef("")

  const validation = validateAmount(amount)
  const isValid = validation.ok

  function handleAmountChange(next: string) {
    // Permit only digits and a single decimal point while typing.
    const cleaned = next.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1")
    setAmount(cleaned)
    amountRef.current = cleaned
    if (error) setError(null)
  }

  function handleBlur() {
    const result = validateAmount(amount)
    if (result.ok) {
      setAmount(result.value)
      amountRef.current = result.value
    } else if (amount.trim() !== "") {
      setError(result.reason)
    }
  }

  function reset() {
    setReceipt(null)
    setAmount("")
    amountRef.current = ""
    setError(null)
    setProcessing(false)
  }

  if (receipt) {
    return <PaymentReceipt receipt={receipt} onReset={reset} />
  }

  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <div className="space-y-2">
          <Label htmlFor="pay-amount">Payment amount</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg font-medium text-muted-foreground">
              $
            </span>
            <Input
              id="pay-amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              onBlur={handleBlur}
              disabled={processing}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "pay-amount-error" : "pay-amount-hint"}
              className="h-14 pl-8 text-2xl font-semibold"
            />
          </div>
          {error ? (
            <p id="pay-amount-error" className="text-sm text-destructive">
              {error}
            </p>
          ) : (
            <p id="pay-amount-hint" className="text-sm text-muted-foreground">
              Enter the amount quoted to you. Payments are in USD.
            </p>
          )}
        </div>

        <div className="border-t pt-6">
          {sdkFailed ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-center">
              <p className="mb-3 text-sm text-muted-foreground">
                We couldn&apos;t load the payment options. Check your connection and refresh, or
                call us to pay by phone.
              </p>
              <Button asChild variant="outline" size="sm">
                <a href="tel:8882108563">
                  <Phone className="h-4 w-4" />
                  888-210-8563
                </a>
              </Button>
            </div>
          ) : (
            <>
              {sdkLoading && (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading payment options…
                </div>
              )}

              <div className={sdkLoading ? "hidden" : "relative"}>
                {processing && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/80">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming your payment…
                    </span>
                  </div>
                )}

                <PayPalButtons
                  // `disabled` flips at most a couple of times, so the buttons are
                  // not torn down on every keystroke the way forceReRender would.
                  disabled={!isValid || processing}
                  style={{ layout: "vertical", shape: "rect", label: "pay", height: 48 }}
                  createOrder={async () => {
                    // Re-validate here as well: this is the last point before a
                    // checkout window can open.
                    const result = validateAmount(amountRef.current)
                    if (!result.ok) {
                      setError(result.reason)
                      throw new Error(result.reason)
                    }

                    const response = await fetch("/api/paypal/create-order", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ amount: result.value }),
                    })

                    const data = await response.json()
                    if (!response.ok || !data.id) {
                      throw new Error(data.error ?? "Could not start payment")
                    }

                    return data.id as string
                  }}
                  onApprove={async (data, actions) => {
                    setProcessing(true)
                    try {
                      const response = await fetch("/api/paypal/capture-order", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ orderID: data.orderID }),
                      })

                      const result = await response.json()

                      // Card refused — let the buyer pick another funding source
                      // rather than dropping them on an error screen.
                      if (result.restart && actions.restart) {
                        setProcessing(false)
                        toast({
                          title: "Payment declined",
                          description: result.error,
                          variant: "destructive",
                        })
                        return actions.restart()
                      }

                      if (!response.ok || result.error) {
                        throw new Error(result.error ?? "Capture failed")
                      }

                      const succeeded =
                        result.status === "COMPLETED" || result.status === "PENDING"
                      if (!succeeded) {
                        throw new Error("That payment did not go through.")
                      }

                      setReceipt({
                        amount: result.amount,
                        captureId: result.captureId,
                        reference: result.reference,
                        pending: result.status === "PENDING",
                      })
                    } catch (err) {
                      toast({
                        title: "Payment not completed",
                        description:
                          err instanceof Error
                            ? err.message
                            : "Please try again or call 888-210-8563.",
                        variant: "destructive",
                      })
                    } finally {
                      setProcessing(false)
                    }
                  }}
                  onCancel={() => {
                    setProcessing(false)
                    // A cancelled payment is a choice, not an error.
                    toast({
                      title: "Payment cancelled",
                      description: "No charge was made. Your amount is still here when you're ready.",
                    })
                  }}
                  onError={() => {
                    setProcessing(false)
                    toast({
                      title: "Something went wrong",
                      description: "We couldn't process that payment. Please try again or call 888-210-8563.",
                      variant: "destructive",
                    })
                  }}
                />

                {!isValid && !sdkLoading && (
                  <p className="mt-3 text-center text-sm text-muted-foreground">
                    Enter an amount above to continue.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 border-t pt-6">
          <Image
            src="/cards.png"
            alt="Visa, Mastercard, American Express and Discover accepted"
            width={300}
            height={70}
            className="h-auto w-52 max-w-full"
          />
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="h-3 w-3" />
            Card details are entered on PayPal&apos;s secure checkout — never on our servers.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

function PaymentReceipt({ receipt, onReset }: { receipt: Receipt; onReset: () => void }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center p-8 text-center">
        <div className="mb-4 rounded-full bg-green-100 p-3">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>

        <h2 className="mb-2 text-2xl font-bold">
          {receipt.pending ? "Payment received" : "Payment complete"}
        </h2>

        {receipt.amount && (
          <p className="mb-2 text-3xl font-bold text-primary">${receipt.amount}</p>
        )}

        <p className="mb-6 max-w-md text-sm text-muted-foreground">
          {receipt.pending
            ? "Your payment was received and is being reviewed by PayPal. We'll confirm as soon as it clears."
            : "Thank you. Your payment went through and a receipt has been emailed to you by PayPal."}
        </p>

        <div className="mb-6 w-full max-w-sm space-y-2 rounded-lg bg-muted/40 p-4 text-left text-sm">
          {receipt.captureId && (
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-mono text-xs break-all">{receipt.captureId}</span>
            </div>
          )}
          {receipt.reference && (
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Reference</span>
              <span className="font-mono text-xs break-all">{receipt.reference}</span>
            </div>
          )}
        </div>

        <p className="mb-4 text-xs text-muted-foreground">
          Keep this reference — quote it if you contact us about this payment.
        </p>

        <Button onClick={onReset} variant="outline">
          Make another payment
        </Button>
      </CardContent>
    </Card>
  )
}
