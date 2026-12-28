import { Metadata } from "next"
import { PAYMENT_METHODS } from "@/lib/constants"
import { COMPANY } from "@/lib/constants/company"
import { CONTACT } from "@/lib/constants/contact"
import CookieSettingsLink from "@/components/cookie-settings-link"

export const metadata: Metadata = {
  title: "Ochrana osobních údajů",
  alternates: { canonical: "/ochrana-osobnich-udaju" },
}

// Popisuje, co web skutečně dělá. Při přidání služby, cookie nebo nového
// zpracování je potřeba text upravit.
const PURPOSES = [
  {
    purpose: "Vyřízení a doručení objednávky",
    data: "jméno, e-mail, telefon, dodací adresa, objednané zboží, způsob platby a dopravy",
    basis: "plnění smlouvy",
    period: "po dobu vyřízení a dále po dobu, kdy lze uplatnit nároky ze smlouvy",
  },
  {
    purpose: "Účetní a daňové povinnosti",
    data: "údaje na objednávce a dokladech, údaje o platbě",
    basis: "právní povinnost",
    period: "až 10 let od konce zdaňovacího období",
  },
  {
    purpose: "Zákaznický účet",
    data: "jméno, e-mail, heslo (uložené jen jako otisk), adresa, historie objednávek",
    basis: "plnění smlouvy",
    period: "do zrušení účtu",
  },
  {
    purpose: "Recenze vín",
    data: "jméno uvedené u recenze a text recenze",
    basis: "oprávněný zájem informovat zákazníky",
    period: "po dobu zveřejnění, do vaší námitky",
  },
  {
    purpose: "Odstoupení od smlouvy, reklamace a dotazy",
    data: "jméno, e-mail, číslo objednávky a obsah zprávy",
    basis: "právní povinnost a oprávněný zájem",
    period: "po dobu vyřízení a dále po dobu, kdy lze uplatnit nároky",
  },
  {
    purpose: "Měření návštěvnosti (Google Analytics)",
    data: "údaje o navštívených stránkách a zařízení, identifikátory v cookies",
    basis: "váš souhlas",
    period: "do odvolání souhlasu",
  },
]

const RECIPIENTS = [
  "Vercel – provoz webu",
  "Neon – databáze",
  "Resend – odesílání e-mailů",
  "UploadThing – ukládání obrázků, které se načítají přímo do vašeho prohlížeče",
  "Paylibo – obrázek s QR kódem pro platbu převodem (číslo účtu, částka, variabilní symbol)",
  "Google – měření návštěvnosti, jen se souhlasem",
  ...(PAYMENT_METHODS.includes("Stripe")
    ? ["Stripe – zpracování plateb kartou"]
    : []),
  "dopravce, který vám zásilku doručuje, a poskytovatel účetních služeb",
]

const COOKIES = [
  ["authjs.session-token", "přihlášení k účtu", "30 dní"],
  ["authjs.csrf-token, authjs.callback-url", "zabezpečení přihlášení", "do zavření prohlížeče"],
  ["sessionCartId", "obsah košíku", "do zavření prohlížeče"],
  ["guestUserId", "nákup bez registrace", "7 dní"],
  ["age_verified, cookie_consent, theme, carton-dock-collapsed (úložiště prohlížeče)", "potvrzení věku, volba cookies, vzhled", "dokud je nesmažete"],
  ["_ga, _ga_* (jen se souhlasem)", "Google Analytics", "až 2 roky"],
]

const PrivacyPage = () => {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-8">
      <h1 className="text-4xl font-semibold font-display">
        Zásady ochrany osobních údajů
      </h1>
      <p className="text-muted-foreground text-sm">Platné od 1. 1. 2027</p>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">1. Správce údajů</h2>
        <p>
          Správcem je {COMPANY.name}, se sídlem {COMPANY.address}, IČO{" "}
          {COMPANY.ico}. Ve věcech osobních údajů pište na{" "}
          <a href={`mailto:${CONTACT.email}`} className="underline text-primary">
            {CONTACT.email}
          </a>{" "}
          nebo volejte {CONTACT.phone}. Pověřence pro ochranu osobních údajů
          jsme nejmenovali.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">
          2. Jaké údaje zpracováváme, proč a jak dlouho
        </h2>
        {PURPOSES.map((p) => (
          <div key={p.purpose}>
            <h3 className="font-semibold">{p.purpose}</h3>
            <p>
              Údaje: {p.data}. Právní základ: {p.basis}. Doba: {p.period}.
            </p>
          </div>
        ))}
        <p>
          Údaje získáváme přímo od vás. Bez údajů potřebných k objednávce ji
          nemůžeme vyřídit. Automatizované rozhodování ani profilování
          neprovádíme.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">3. Komu údaje předáváme</h2>
        <ul className="list-disc list-inside space-y-1 pl-2">
          {RECIPIENTS.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p>
          Někteří z těchto poskytovatelů mohou údaje zpracovávat i mimo
          Evropskou unii, zejména v USA, a to na základě záruk podle GDPR
          (rozhodnutí o odpovídající ochraně nebo standardní smluvní doložky).
          Údaje neprodáváme.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">4. Cookies a úložiště</h2>
        {COOKIES.map(([name, purpose, period]) => (
          <p key={name} className="break-words">
            <strong>{name}</strong> – {purpose}; {period}.
          </p>
        ))}
        <p>
          Marketingové cookies v současnosti nepoužíváme. Svou volbu můžete
          kdykoli změnit: <CookieSettingsLink />.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">5. Vaše práva</h2>
        <p>
          Máte právo na přístup k údajům, jejich opravu, výmaz, omezení
          zpracování a přenositelnost, právo vznést námitku proti zpracování z
          oprávněného zájmu a právo kdykoli odvolat souhlas. Odpovíme do jednoho
          měsíce. Stížnost můžete podat u Úřadu pro ochranu osobních údajů,
          Pplk. Sochora 27, 170 00 Praha 7, www.uoou.gov.cz.
        </p>
      </section>
    </div>
  )
}

export default PrivacyPage
