import { Metadata } from "next"
import { MapPin, Phone, Mail, Clock } from "lucide-react"
import { CONTACT } from "@/lib/constants/contact"

export const metadata: Metadata = {
  title: "Kontakt",
  alternates: { canonical: "/kontakt" },
}

const KontaktPage = () => {
  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold font-display">Kontakt</h1>
        <p className="text-muted-foreground">
          Najdete nás v srdci Pálavy. Rádi vás přivítáme v našem vinařství.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold mb-1">Adresa</h2>
              <p className="text-muted-foreground">
                {CONTACT.street}
                <br />
                {CONTACT.city}
                <br />
                {CONTACT.country}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold mb-1">Telefon</h2>
              <a
                href={CONTACT.phoneHref}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {CONTACT.phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold mb-1">E-mail</h2>
              <a
                href={`mailto:${CONTACT.email}`}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {CONTACT.email}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold mb-1">Otevírací doba</h2>
              <div className="text-muted-foreground space-y-0.5">
                {CONTACT.openingHours.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border shadow-sm min-h-[400px]">
          <iframe
            src={`https://www.google.com/maps?q=${encodeURIComponent(`Víno Iris, ${CONTACT.street}, ${CONTACT.city}`)}&output=embed`}
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: "400px" }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={`Mapa – Vinařství Víno Iris, ${CONTACT.street}, ${CONTACT.city}`}
          />
        </div>
      </div>
    </div>
  )
}

export default KontaktPage
