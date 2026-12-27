import type { Metadata } from "next"
import { Cormorant_Garamond, Jost } from "next/font/google"
import "@/assets/styles/globals.css"
import { APP_NAME, APP_DESCRIPTION, SERVER_URL } from "@/lib/constants"
import { ThemeProvider } from "next-themes"
import { Toaster } from "@/components/ui/toaster"
import CookieConsent from "@/components/cookie-consent"
import GoogleAnalytics from "@/components/google-analytics"

// Stejná dvojice písem jako na tiskovinách. latin-ext kvůli české diakritice.
const display = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
})

const body = Jost({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    template: `%s | ${APP_NAME}`,
    default: APP_NAME,
  },
  description: APP_DESCRIPTION,
  metadataBase: new URL(SERVER_URL),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="cs" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <body className={`font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <CookieConsent />
          <GoogleAnalytics />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
