import type { Metadata } from "next"
import Link from "next/link"
import { CreditCard, Phone, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PayNowForm } from "@/components/pay-now-form"
import { getPublicClientId } from "@/lib/paypal"

export const metadata: Metadata = {
  title: "Pay Now | Global Auto Parts",
  description:
    "Pay your Global Auto Parts invoice online by credit card, debit card, or PayPal. Secure checkout, no account required.",
  alternates: {
    canonical: "https://globalautoparts.autos/pay",
  },
}

export default function PayPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <CreditCard className="mx-auto mb-4 h-12 w-12 text-primary" />
          <h1 className="mb-3 text-4xl font-bold">Pay Now</h1>
          <p className="text-muted-foreground">
            Enter the amount you agreed with our team and pay securely by card or PayPal. No
            PayPal account required.
          </p>
        </div>

        <PayNowForm clientId={getPublicClientId()} />

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-lg border p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <h2 className="text-sm font-semibold">Secure by design</h2>
              <p className="text-xs text-muted-foreground">
                Payments are processed by PayPal. We never see or store your card number.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border p-4">
            <Phone className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <h2 className="text-sm font-semibold">Prefer to pay by phone?</h2>
              <p className="text-xs text-muted-foreground">
                Call{" "}
                <a href="tel:8882108563" className="text-primary hover:underline">
                  888-210-8563
                </a>{" "}
                and our team will take your payment.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-muted/40 p-6 text-center">
          <h2 className="mb-2 font-semibold">Not sure how much to pay?</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Only pay an amount that one of our parts specialists has quoted you. If you
            haven&apos;t had a quote yet, request one first and we&apos;ll confirm pricing and
            availability.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild variant="outline">
              <Link href="/#quote-form">Request a Quote</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          By paying you agree to our{" "}
          <Link href="/terms" className="text-primary hover:underline">
            Terms &amp; Conditions
          </Link>
          ,{" "}
          <Link href="/warranty" className="text-primary hover:underline">
            Warranty Policies
          </Link>
          , and{" "}
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>
          . Refunds are issued to the original payment method.
        </p>
      </div>
    </div>
  )
}
