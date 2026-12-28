import type { Metadata } from "next"
import Link from "next/link"
import { CARTON_SIZE } from "@/lib/carton"
import {
  COD_SURCHARGE,
  DELIVERY_PRICES,
  FREE_SHIPPING_FROM,
} from "@/lib/constants"
import { formatCurrency } from "@/lib/utils"
import { CONTACT } from "@/lib/constants/contact"

const title = "Časté dotazy"
const description =
  "Doprava, platba, vyzvednutí, reklamace a ověření věku. Odpovědi na časté dotazy k nákupu vína z Víno Iris v Pavlově."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/caste-dotazy" },
  openGraph: {
    title: `${title} | Víno Iris`,
    description,
    url: "/caste-dotazy",
    locale: "cs_CZ",
    type: "website",
    images: ["/images/logo_only.png"],
  },
}

// Odpovědi vycházejí z obchodních podmínek a nastavení košíku –
// při jejich změně upravte i tady.
const groups = [
  {
    heading: "Doprava a vyzvednutí",
    items: [
      {
        q: "Jak můžu víno dostat a kolik to stojí?",
        a: `Máte dvě možnosti: osobní odběr ve vinařství zdarma, nebo kurýrní rozvoz (Messenger) za ${DELIVERY_PRICES.Messenger} Kč, od ${formatCurrency(FREE_SHIPPING_FROM)} zdarma. Po odeslání objednávky se vám ozveme a domluvíme termín doručení.`,
      },
      {
        q: "Kdy objednávku odešlete?",
        a: "Zboží expedujeme zpravidla do 3 pracovních dnů od přijetí objednávky, u platby předem od připsání platby na účet.",
      },
      {
        q: "Kde si můžu víno vyzvednout?",
        a: `Na adrese ${CONTACT.street}, ${CONTACT.city}. ${CONTACT.openingHours.join(", ")}.`,
      },
      {
        q: "Musím objednat určitý počet lahví?",
        a: `Vína balíme do kartonů po ${CARTON_SIZE} lahvích. Kolik lahví do kartonu chybí, vidíte průběžně v košíku.`,
      },
    ],
  },
  {
    heading: "Platba",
    items: [
      {
        q: "Jak můžu zaplatit?",
        a: `Bankovním převodem, nebo na dobírku s příplatkem ${COD_SURCHARGE} Kč. Při osobním odběru se příplatek neúčtuje.`,
      },
      {
        q: "Jsou ceny uvedené včetně DPH?",
        a: "Ano, ceny jsou včetně DPH a všech zákonných poplatků. Cenu dopravy uvidíte v souhrnu objednávky před jejím odesláním.",
      },
    ],
  },
  {
    heading: "Vrácení a reklamace",
    items: [
      {
        q: "Můžu od nákupu odstoupit?",
        a: `Jako spotřebitel můžete od smlouvy odstoupit do 14 dnů od převzetí zboží. Stačí napsat na ${CONTACT.email}. Náklady na vrácení zboží hradí kupující.`,
      },
      {
        q: "Zásilka dorazila poškozená. Co mám dělat?",
        a: `Poškození ihned uplatněte u přepravce a dejte nám vědět na ${CONTACT.email}. Reklamaci vyřídíme nejpozději do 30 dnů.`,
      },
    ],
  },
  {
    heading: "Ověření věku",
    items: [
      {
        q: "Proč se mě web ptá na věk?",
        a: "Alkoholické nápoje neprodáváme ani nedoručujeme osobám mladším 18 let. Věk můžeme ověřit i při doručení zásilky.",
      },
    ],
  },
]

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: groups.flatMap((g) =>
    g.items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  ),
}

const FaqPage = () => {
  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold font-display">Časté dotazy</h1>
        <p className="text-muted-foreground">
          Nenašli jste odpověď?{" "}
          <Link href="/kontakt" className="underline text-foreground">
            Napište nám
          </Link>
          . Úplné znění najdete v{" "}
          <Link
            href="/obchodni-podminky"
            className="underline text-foreground"
          >
            obchodních podmínkách
          </Link>
          .
        </p>
      </div>
      {groups.map((group) => (
        <section key={group.heading} className="space-y-3">
          <h2 className="text-2xl font-semibold font-display">{group.heading}</h2>
          {group.items.map((item) => (
            <details key={item.q} className="rounded-lg border p-4">
              <summary className="cursor-pointer font-semibold">
                {item.q}
              </summary>
              <p className="mt-2 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </section>
      ))}
    </div>
  )
}

export default FaqPage
