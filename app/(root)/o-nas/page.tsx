import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CONTACT } from "@/lib/constants/contact"

const title = "O vinařství"
const description =
  "Víno Iris je malé vinařství z Pavlova na Pálavě se dvěma hektary vinic. Založil ho Zdeněk Šilinek."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/o-nas" },
  openGraph: {
    title: `${title} | Víno Iris`,
    description,
    url: "/o-nas",
    locale: "cs_CZ",
    type: "website",
    images: ["/images/logo_only.png"],
  },
}

const sections = [
  {
    heading: "Dva hektary, na kterých záleží",
    text: "Nejsme velký výrobce a ani se jím nesnažíme být. Dva hektary jsou rozloha, ke které má člověk blízko. Za každou lahví tak stojí konkrétní místo a konkrétní lidé, ne anonymní výrobní linka.",
  },
  {
    heading: "Pavlov, kde se vínu daří",
    text: "Pavlov leží na úpatí Pavlovských vrchů, nad hladinou novomlýnských nádrží a pod zříceninou Dívčích hradů. Vápencové svahy a teplé slunečné počasí dělají z Pálavy jeden z nejznámějších vinařských koutů Moravy.",
  },
  {
    heading: "Co u nás ochutnáte",
    text: "V nabídce najdete bílá, červená i růžová vína, mezi nimi Ryzlink vlašský, Veltlínské zelené, Müller Thurgau, Rulandské šedé, Muscaris a samozřejmě Pálavu, odrůdu, která nese jméno našeho kraje.",
  },
  {
    heading: "Ochutnejte kus Pálavy",
    text: "Ať vybíráte lahev k nedělnímu obědu, na večer s přáteli nebo jako dárek, pošleme vám kousek Pavlova až domů.",
  },
]

const AboutPage = () => {
  return (
    <article className="max-w-3xl mx-auto py-8 px-4 space-y-8">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold font-display">
          Malé vinařství pod Pálavou
        </h1>
        <p className="text-muted-foreground">
          Víno Iris je malé vinařství z Pavlova, které založil Zdeněk Šilinek.
          Obhospodařujeme dva hektary vinic v kraji, kde víno patří k životu
          stejně jako výhled na Pálavské vrchy.
        </p>
      </div>
      {sections.map((s) => (
        <section key={s.heading} className="space-y-2">
          <h2 className="text-2xl font-semibold font-display">{s.heading}</h2>
          <p className="text-muted-foreground">{s.text}</p>
        </section>
      ))}
      <Button asChild>
        <Link href="/hledat">Prohlédnout naše vína</Link>
      </Button>
      <section className="rounded-lg border p-5 space-y-3">
        <h2 className="text-2xl font-semibold font-display">Zastavte se za námi</h2>
        <address className="not-italic text-muted-foreground space-y-1">
          <p>
            {CONTACT.street}, {CONTACT.city}
          </p>
          <p>
            <a href={CONTACT.phoneHref} className="hover:text-foreground">
              {CONTACT.phone}
            </a>
          </p>
          <p>
            <a
              href={`mailto:${CONTACT.email}`}
              className="hover:text-foreground"
            >
              {CONTACT.email}
            </a>
          </p>
        </address>
        <Button asChild variant="outline">
          <Link href="/kontakt">Jak nás najdete</Link>
        </Button>
      </section>
    </article>
  )
}

export default AboutPage
