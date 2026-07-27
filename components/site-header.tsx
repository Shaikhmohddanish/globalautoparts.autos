"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Menu, X, Phone, CreditCard } from "lucide-react"

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "Parts Catalogue", href: "/parts" },
    { name: "Exterior Parts", href: "/exterior-parts" },
    { name: "Interior Parts", href: "/interior-parts" },
    { name: "Shipping", href: "/shipping" },
    { name: "Contact", href: "/contact" },
    { name: "FAQ", href: "/faq" },
    { name: "Warranty", href: "/warranty" },
  ]

  return (
    <header className="w-full z-50">
      {/* Top Bar with Phone Number */}
      <div className="bg-primary text-primary-foreground py-1.5 text-center">
        <div className="container mx-auto px-4">
          <a href="tel:8882108563" className="flex items-center justify-center gap-2 text-sm font-medium">
            <Phone className="h-4 w-4" />
            Call us: 888-210-8563
          </a>
        </div>
      </div>
      
      {/* Main Navigation */}
      <div className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <nav className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex flex-shrink-0 items-center gap-2">
          <Image
            src="/logo.png"
            alt="Global Auto Parts Logo"
            width={50}
            height={50}
            className="h-10 w-auto"
          />
          {/* Wordmark hidden below xl so 9 nav links + Pay Now still fit on one
              line; the logo alone carries the brand at those widths. */}
          <span className="hidden whitespace-nowrap text-xl font-bold xl:inline">
            Global Auto Parts
          </span>
        </Link>

        {/* Desktop Navigation — shown from lg up. Below that, 9 links plus the
            Pay Now button cannot fit on one line, so tablets get the roomier
            mobile menu instead. The phone number is deliberately not repeated
            here: the top bar already shows it on every page. */}
        <div className="hidden items-center gap-4 lg:flex xl:gap-5">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium transition-colors hover:text-primary"
            >
              {item.name}
            </Link>
          ))}
          <Link
            href="/pay"
            className="inline-flex h-9 flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <CreditCard className="h-4 w-4" />
            Pay Now
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden p-2 -mr-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t bg-background lg:hidden">
          <div className="container mx-auto space-y-1 px-4 py-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="block rounded-md px-3 py-2 text-base font-medium hover:bg-muted"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <a
              href="tel:8882108563"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium text-primary hover:bg-muted"
            >
              <Phone className="h-4 w-4" />
              888-210-8563
            </a>
            <Link
              href="/pay"
              className="mt-2 flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-base font-medium text-primary-foreground hover:bg-primary/90"
              onClick={() => setMobileMenuOpen(false)}
            >
              <CreditCard className="h-4 w-4" />
              Pay Now
            </Link>
          </div>
        </div>
      )}
      </div>
    </header>
  )
}
