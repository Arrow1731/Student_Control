import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { AppProvider } from "@/contexts/app-context"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "Student Attendance System",
  description: "Система управления посещаемостью студентов",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={<div>Loading...</div>}>
          <AppProvider>{children}</AppProvider>
          <Analytics />
        </Suspense>
      </body>
    </html>
  )
}
