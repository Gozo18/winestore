import AgeVerificationModal from "@/components/age-verification-modal"
import Footer from "@/components/footer"
import Header from "@/components/shared/header"
import { CartonProvider } from "@/components/shared/carton/carton-provider"
import CartonDock from "@/components/shared/carton/carton-dock"
import { getMyCart } from "@/lib/actions/cart.actions"

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Košík se načítá jednou tady (dřív ho načítala hlavička) a sdílí ho
  // CartonProvider s odznakem v hlavičce, ukazatelem kartonu a animacemi.
  const cart = await getMyCart()

  return (
    <CartonProvider initialItems={cart?.items ?? []}>
      <AgeVerificationModal />
      {/* min-h-screen (ne h-screen): sticky hlavička jinak přestane držet
          po odscrollování za výšku okna, protože rodič by byl jen 100vh. */}
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 wrapper !px-2.5 sm:!px-5">{children}</main>
        <Footer />
      </div>
      <CartonDock />
    </CartonProvider>
  )
}
