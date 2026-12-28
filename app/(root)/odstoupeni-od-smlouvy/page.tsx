import { Metadata } from "next"
import { SERVER_URL } from "@/lib/constants"
import {
  WITHDRAWAL_FORM_LINES,
  WITHDRAWAL_PATH,
  withdrawalInstructions,
} from "@/lib/constants/withdrawal"
import WithdrawalForm from "./withdrawal-form"

export const metadata: Metadata = {
  title: "Odstoupení od smlouvy",
  alternates: { canonical: WITHDRAWAL_PATH },
}

const WithdrawalPage = async (props: {
  searchParams: Promise<{ objednavka?: string }>
}) => {
  const { objednavka = "" } = await props.searchParams

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-8">
      <h1 className="text-4xl font-semibold font-display print:hidden">
        Odstoupit od smlouvy
      </h1>

      <section className="space-y-3 print:hidden">
        <h2 className="text-xl font-semibold">Online odstoupení</h2>
        <WithdrawalForm orderNumber={objednavka.slice(0, 80)} />
      </section>

      <section className="space-y-3 rounded-md border p-4">
        <h2 className="text-xl font-semibold">
          Vzorový formulář pro odstoupení od smlouvy
        </h2>
        <p className="text-sm text-muted-foreground">
          (vyplňte tento formulář a pošlete jej zpět pouze v případě, že chcete
          odstoupit od smlouvy; můžete ho vytisknout)
        </p>
        <ul className="space-y-6">
          {WITHDRAWAL_FORM_LINES.map((line) => (
            <li key={line}>– {line}</li>
          ))}
        </ul>
        <p className="text-sm">*) Nehodící se škrtněte nebo údaje doplňte.</p>
      </section>

      {withdrawalInstructions(SERVER_URL).map((section) => (
        <section key={section.heading} className="space-y-3 print:hidden">
          <h2 className="text-xl font-semibold">{section.heading}</h2>
          {section.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
      ))}
    </div>
  )
}

export default WithdrawalPage
