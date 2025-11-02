import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "A7 Satta King - Live Results, Charts & Fast Updates | Satta King 2025",
  description:
    "Get fastest Satta King results, live charts, Gali result, Disawar result, Faridabad result, Ghaziabad result. Complete Satta King chart with historical data and game analysis.",
  keywords:
    "satta king, satta result, gali result, disawar result, faridabad result, ghaziabad result, satta chart, live results, satta king 2025, delhi bazaar, shri ganesh satta, taj result, new delhi result",
  authors: [{ name: "A7 Satta King" }],
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
  openGraph: {
    title: "A7 Satta King - Live Results & Charts 2025",
    description:
      "Fastest Satta King results with live updates. Get Gali, Disawar, Faridabad, Ghaziabad results instantly.",
    type: "website",
    locale: "en_US",
    siteName: "A7 Satta King",
  },
  twitter: {
    card: "summary_large_image",
    title: "A7 Satta King - Live Results & Charts 2025",
    description: "Fastest Satta King results with live updates.",
  },
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="canonical" href="https://a7-satta.com" />
        <meta name="theme-color" content="#FFD700" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
