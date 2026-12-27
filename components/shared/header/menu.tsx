import { Button } from "@/components/ui/button"
import { auth } from "@/auth"
import Link from "next/link"
import { House, UserIcon, CircleUser, Grape, Info } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import UserButton from "./user-button"
import {
  HeaderCartDesktop,
  HeaderCartMobile,
} from "@/components/shared/carton/header-cart"
import UserButtonMobile from "./user-button-mobile"

const Menu = async () => {
  const session = await auth()

  return (
    <div className="flex justify-end gap-3">
      <nav className="hidden lg:flex w-full gap-1">
        <div className="flex">
          <Button asChild variant="ghost">
            <Link href={`/hledat`} className="font-normal">
              <Grape /> naše vína
            </Link>
          </Button>
        </div>
        <Button asChild variant="ghost">
          <Link href="/o-nas" className="font-normal">
            <Info /> o vinařství
          </Link>
        </Button>
        <HeaderCartDesktop />
        <UserButton />
      </nav>
      <nav className="lg:hidden">
        <div className="fixed bottom-0 left-0 flex items-stretch w-full h-16 bg-black text-white z-10 border-t border-white/10">
          <Button
            asChild
            variant="ghost"
            className="flex-1 flex flex-col gap-0.5 h-full rounded-none font-normal text-white/80 hover:text-white hover:bg-white/10"
          >
            <Link href="/">
              <House className="h-5 w-5 shrink-0" />
              <span className="text-[11px]">domů</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="flex-1 flex flex-col gap-0.5 h-full rounded-none font-normal text-white/80 hover:text-white hover:bg-white/10"
          >
            <Link href="/hledat">
              <Grape className="h-5 w-5 shrink-0" />
              <span className="text-[11px]">naše vína</span>
            </Link>
          </Button>
          <HeaderCartMobile />
          {!session ? (
            <Button
              asChild
              variant="ghost"
              className="flex-1 flex flex-col gap-0.5 h-full rounded-none font-normal text-white/80 hover:text-white hover:bg-white/10"
            >
              <Link href="/prihlaseni">
                <UserIcon className="h-5 w-5 shrink-0" />
                <span className="text-[11px]">přihlásit</span>
              </Link>
            </Button>
          ) : (
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex-1 flex flex-col gap-0.5 h-full rounded-none font-normal text-white/80 hover:text-white hover:bg-white/10"
                  aria-label="Uživatelské menu"
                >
                  <CircleUser className="h-5 w-5 shrink-0" />
                  <span className="text-[11px]">menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent className="flex flex-col items-start">
                <SheetTitle>Menu</SheetTitle>
                <UserButtonMobile />
                <SheetDescription></SheetDescription>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </nav>
    </div>
  )
}

export default Menu
