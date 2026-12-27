import Header from "@/components/shared/header"
import Footer from "@/components/footer"
import MainNav from "./main-nav"
import { CartonProvider } from "@/components/shared/carton/carton-provider"
import { getMyCart } from "@/lib/actions/cart.actions"

export default async function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Hlavička ukazuje počet lahví v košíku, proto potřebuje CartonProvider.
  const cart = await getMyCart()

  return (
    <CartonProvider initialItems={cart?.items ?? []}>
      {/* Stejná hlavička jako na zbytku webu. Obsah nemá vynucenou výšku,
          aby krátké stránky neměly nad patičkou prázdné místo. */}
      <Header />
      <main className="wrapper space-y-6 !px-3 !pb-0 sm:!px-5">
        <MainNav className="justify-center border-b border-gold/40" />
        {children}
      </main>
      <Footer />
    </CartonProvider>
  )
}
