import { APP_NAME } from "@/lib/constants"
import Image from "next/image"
import Link from "next/link"
import Menu from "@/components/shared/header/menu"
import MainNav from "./main-nav"
import Footer from "@/components/footer"
import { CartonProvider } from "@/components/shared/carton/carton-provider"
import { getMyCart } from "@/lib/actions/cart.actions"

export default async function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Menu ukazuje počet lahví v košíku, proto potřebuje CartonProvider.
  const cart = await getMyCart()

  return (
    <CartonProvider initialItems={cart?.items ?? []}>
      <div className="flex flex-col">
        <div className="border-b container mx-auto">
          <div className="flex items-center h-16 px-4">
            <Link href="/" className="w-22">
              <Image
                src="/images/logo_only.png"
                height={48}
                width={48}
                alt={APP_NAME}
              />
            </Link>
            <MainNav className="mx-6" />
            <div className="ml-auto items-center flex space-x-4">
              <Menu />
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 p-8 pt-6 container mx-auto min-h-[80vh]">
          {children}
        </div>
      </div>
      <Footer />
    </CartonProvider>
  )
}
