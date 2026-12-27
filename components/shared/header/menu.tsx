import Link from "next/link"
import { Menu as MenuIcon } from "lucide-react"
import {
  Sheet,
  SheetClose,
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
import { MobileTabs } from "./nav-links"
import { NAV_LINKS } from "./nav-items"

const Menu = () => {
  return (
    <>
      <div className="hidden lg:flex items-center gap-1">
        <HeaderCartDesktop />
        <UserButton />
      </div>
      <nav
        aria-label="Spodní menu"
        className="lg:hidden fixed bottom-0 left-0 z-10 flex h-16 w-full items-stretch border-t border-gold/50 bg-background text-foreground"
      >
        <MobileTabs />
        <HeaderCartMobile />
        <Sheet>
          <SheetTrigger className="tab-item">
            <MenuIcon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
            <span>menu</span>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="flex max-h-[85vh] flex-col items-center overflow-y-auto border-gold/50 pb-8"
          >
            <SheetTitle className="eyebrow">Menu</SheetTitle>
            <SheetDescription className="sr-only">
              Stránky webu a váš účet
            </SheetDescription>
            <ul className="w-full max-w-sm divide-y divide-gold/30 text-center">
              {[
                ...NAV_LINKS,
                { href: "/caste-dotazy", label: "Časté dotazy" },
              ].map((link) => (
                <li key={link.href}>
                  <SheetClose asChild>
                    <Link
                      href={link.href}
                      className="block py-3 font-display text-2xl font-medium"
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                </li>
              ))}
            </ul>
            <div className="flex w-full max-w-sm flex-col items-stretch">
              <UserButtonMobile />
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </>
  )
}

export default Menu
