import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  providers: [], // Required by NextAuthConfig type
  callbacks: {
    authorized({ request, auth }) {
      // Array of regex patterns of paths we want to protect.
      // Checkout pages (/dodaci-adresa, /platebni-metody, /objednavka, /moje-objednavky)
      // are intentionally left open so guests can buy without registering;
      // those pages enforce their own access via getCurrentUserId / order accessToken.
      const protectedPaths = [
        /\/profil/,
        /\/uzivatel\/(.*)/,
        /\/admin/,
      ]

      // Get pathname from the req URL object
      const { pathname } = request.nextUrl
      // Check if user is not authenticated and accessing a protected path
      if (!auth && protectedPaths.some((p) => p.test(pathname))) return false

      // Pozn.: cookie sessionCartId se tady už NEgeneruje. Dřív ji dostal každý
      // request (včetně botů, kteří cookies zahazují), což znamenalo nový
      // cart dotaz do DB při každém hitu. Vytváří se líně až při prvním
      // přidání do košíku (addItemToCart).
      return true
    },
  },
} satisfies NextAuthConfig
