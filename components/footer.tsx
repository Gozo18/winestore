import Link from "next/link"
import { APP_NAME } from "@/lib/constants"
import { CONTACT } from "@/lib/constants/contact"
import CookieSettingsLink from "@/components/cookie-settings-link"
import Wordmark from "@/components/shared/wordmark"

const links = [
  { href: "/hledat", label: "Naše vína" },
  { href: "/o-nas", label: "O vinařství" },
  { href: "/akce", label: "Vinařské akce" },
  { href: "/caste-dotazy", label: "Časté dotazy" },
  { href: "/kontakt", label: "Kontakt" },
  { href: "/obchodni-podminky", label: "Obchodní podmínky" },
  { href: "/ochrana-osobnich-udaju", label: "Ochrana osobních údajů" },
  { href: "/odstoupeni-od-smlouvy", label: "Odstoupit od smlouvy" },
]

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-10">
      {/* kresba Pavlova a Pálavy z rubu letáku */}
      <div
        aria-hidden
        className="mx-auto aspect-[2200/696] w-full max-w-5xl bg-muted-foreground/70 [mask:url(/images/pavlov-kresba.webp)_center/contain_no-repeat]"
      />
      <div className="border-t border-gold/50">
        <div className="wrapper mb-16 grid gap-8 text-sm md:grid-cols-3 lg:mb-0">
          <div>
            <p className="eyebrow mb-3">Pavlov · Pálava</p>
            <p className="font-display text-3xl font-medium leading-tight">
              Kde koupíte
              <br />
              <em className="text-plum">naše vína</em>
            </p>
          </div>
          <div className="space-y-4">
            <div>
              <p className="eyebrow mb-1">Prodej ze sklepa</p>
              <p>
                {CONTACT.street}, {CONTACT.city}
              </p>
            </div>
            <div>
              <p className="eyebrow mb-1">Kontakt</p>
              <a href={CONTACT.phoneHref} className="block hover:underline">
                {CONTACT.phone}
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                className="block hover:underline"
              >
                {CONTACT.email}
              </a>
            </div>
          </div>
          <nav className="grid content-start gap-1.5 md:justify-end">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-plum hover:underline"
              >
                {link.label}
              </Link>
            ))}
            <div className="text-muted-foreground">
              <CookieSettingsLink />
            </div>
          </nav>
          <div className="flex flex-col items-center gap-2 border-t border-gold/50 pt-6 md:col-span-3">
            <Link href="/">
              <Wordmark className="w-[140px]" />
            </Link>
            <p className="text-xs text-muted-foreground">
              &copy; {currentYear} {APP_NAME}
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
