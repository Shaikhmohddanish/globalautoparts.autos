import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { FloatingPhoneButton } from "@/components/floating-phone-button"
import { ScrollToTop } from "@/components/scroll-to-top"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"
import { Suspense } from "react"

export const metadata: Metadata = {
  metadataBase: new URL('https://globalautoparts.autos'),
  title: {
    default: "Global Auto Parts | OEM & Quality Used Auto Parts",
    template: "%s | Global Auto Parts"
  },
  description:
    "Find OEM-grade and quality used auto parts with fast quotes and friendly support. New, remanufactured & quality-tested used parts for all major brands with warranty options.",
  generator: "Next.js",
  applicationName: "Global Auto Parts",
  referrer: "origin-when-cross-origin",
  keywords: [
    "auto parts",
    "car parts", 
    "OEM parts",
    "used auto parts",
    "remanufactured parts",
    "engine parts",
    "transmission parts",
    "brake parts",
    "suspension parts",
    "electrical parts",
    "body parts",
    "automotive parts",
    "vehicle parts",
    "car repair parts",
    "auto salvage parts",
    "quality auto parts",
    "affordable car parts",
    "fast shipping auto parts"
  ],
  authors: [{ name: "Global Auto Parts" }],
  creator: "Global Auto Parts",
  publisher: "Global Auto Parts",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    // Apple touch icons must be square; logo.png is 300x100.
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://globalautoparts.autos",
    siteName: "Global Auto Parts",
    title: "Global Auto Parts | OEM & Quality Used Auto Parts",
    description: "Fast quotes on quality auto parts for all major vehicle brands. New, used, and remanufactured parts with warranty options.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Global Auto Parts Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Global Auto Parts | OEM & Quality Used Auto Parts",
    description: "Fast quotes on quality auto parts for all major vehicle brands",
    images: ["/logo.png"],
    creator: "@globalautoparts",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "automotive",
  verification: {
    google: "google-site-verification-code",
    yandex: "yandex-verification-code",
    yahoo: "yahoo-site-verification-code",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#C2410C" />
        <meta name="color-scheme" content="light dark" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Global Auto Parts" />
        <meta name="application-name" content="Global Auto Parts" />
        <meta name="msapplication-TileColor" content="#C2410C" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <link rel="canonical" href="https://globalautoparts.autos" />
        <link rel="alternate" hrefLang="en-US" href="https://globalautoparts.autos" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="//www.google-analytics.com" />
        {/* Google tag (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=AW-17770283333" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'AW-17770283333');
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "AutoPartsStore",
              name: "Global Auto Parts",
              description: "Quality OEM and used auto parts with fast quotes and reliable service",
              url: "https://globalautoparts.autos",
              telephone: "+18882108563",
              email: "info@globalautoparts.autos",
              foundingDate: "2020",
              currenciesAccepted: "USD",
              paymentAccepted: ["Cash", "Credit Card", "Check", "PayPal"],
              priceRange: "$$",
              address: {
                "@type": "PostalAddress",
                streetAddress: "4300 W State St",
                addressLocality: "Boise",
                addressRegion: "ID",
                postalCode: "83703",
                addressCountry: "US",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: "43.6499325",
                longitude: "-116.2431638",
              },
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  opens: "08:00",
                  closes: "17:00",
                },
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: "Saturday",
                  opens: "09:00",
                  closes: "15:00",
                },
              ],
              areaServed: {
                "@type": "Country",
                name: "United States",
              },
              serviceType: ["Auto Parts Sales", "Used Auto Parts", "OEM Parts", "Remanufactured Parts"],
              logo: {
                "@type": "ImageObject",
                url: "https://globalautoparts.autos/logo.png",
              },
              image: "https://globalautoparts.autos/logo.png",
              sameAs: [
                "https://www.facebook.com/globalautoparts",
                "https://www.twitter.com/globalautoparts",
                "https://www.instagram.com/globalautoparts",
              ],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Auto Parts Catalog",
                itemListElement: [
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Product",
                      name: "Engine Parts",
                      category: "Automotive",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Product",
                      name: "Transmission Parts",
                      category: "Automotive",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Product",
                      name: "Brake Parts",
                      category: "Automotive",
                    },
                  },
                ],
              },
            }),
          }}
        />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={null}>
          <SiteHeader />
          <main className="min-h-screen">{children}</main>
          <SiteFooter />
          <FloatingPhoneButton />
          <Toaster />
        </Suspense>
        <Analytics />
        <SpeedInsights 
          sampleRate={1.0}
          debug={true}
        />
        <Suspense fallback={null}>
          <ScrollToTop />
        </Suspense>
      </body>
    </html>
  )
}
