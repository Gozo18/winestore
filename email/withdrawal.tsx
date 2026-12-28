import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components"

export type WithdrawalEmailProps = {
  name: string
  email: string
  orderNumber: string
  note?: string
  sentAt: string
}

export default function WithdrawalEmail({
  name,
  email,
  orderNumber,
  note,
  sentAt,
}: WithdrawalEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Potvrzení přijetí odstoupení od smlouvy</Preview>
      <Body style={{ fontFamily: "Arial, sans-serif", color: "#1f2937" }}>
        <Container>
          <Heading as="h2">Přijali jsme odstoupení od smlouvy</Heading>
          <Text>Odesláno: {sentAt}</Text>
          <Text>
            Oznamuji, že tímto odstupuji od smlouvy o koupi zboží.
          </Text>
          <Text>Jméno a příjmení: {name}</Text>
          <Text>E-mail: {email}</Text>
          <Text>Objednávka: {orderNumber}</Text>
          {note && <Text>Upřesnění: {note}</Text>}
          <Text>
            Toto je potvrzení o přijetí. Zboží prosím zašlete zpět nebo předejte
            nejpozději do 14 dnů od odstoupení.
          </Text>
          <Text>Víno Iris</Text>
        </Container>
      </Body>
    </Html>
  )
}
