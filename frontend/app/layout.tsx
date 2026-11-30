import type React from "react"
// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "react-hot-toast"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Points Learning Platform - Master Any Topic in Under 1 Hour",
  description:
    "Innovative mindmap-based micro-learning platform for higher education students. Master semester courses with 99% retention potential using visual learning, flashcards, and spaced repetition.",
  keywords: ["e-learning", "mindmap learning", "flashcards", "education", "online courses", "study platform"],
  authors: [{ name: "Points Learning Platform" }],
  openGraph: {
    title: "Points Learning Platform",
    description: "Master Any Topic in Under 1 Hour",
    type: "website",
  },
    generator: 'v0.app'
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#05B34D",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/* MUST be first: window.__APP_CONFIG__ (API_BASE) is required by the
            client API layer before any hydration/data fetch (BismiLLAH).
            async={false} keeps the script parser-blocking IN PLACE at the top
            of <head> (React 19 would otherwise hoist it after the framework
            chunks); the build also bakes NEXT_PUBLIC_API_BASE as a fallback. */}
        <script src="/app-config.js" async={false} />
      </head>
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#FFFFFF",
              color: "#181F25",
              padding: "16px",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            },
            success: {
              iconTheme: {
                primary: "#05B34D",
                secondary: "#FFFFFF",
              },
            },
            error: {
              iconTheme: {
                primary: "#DC2626",
                secondary: "#FFFFFF",
              },
            },
          }}
        />
      </body>
    </html>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
