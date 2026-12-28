// Vzorové poučení a formulář podle přílohy nařízení vlády č. 29/2023 Sb.
// (ve znění č. 66/2026 Sb.). Sdílí je web i e-mail s potvrzením objednávky.
// Znění neupravujte bez kontroly s předpisem.
import { COMPANY } from "./company"
import { CONTACT } from "./contact"

export const WITHDRAWAL_PATH = "/odstoupeni-od-smlouvy"

const SELLER = `${COMPANY.name}, ${COMPANY.address}, telefon ${CONTACT.phone}, e-mail ${CONTACT.email}`

export const withdrawalInstructions = (serverUrl: string) => [
  {
    heading: "Právo odstoupit od smlouvy",
    paragraphs: [
      "Do 14 dnů máte právo odstoupit od této smlouvy bez udání důvodu.",
      "Lhůta pro odstoupení od smlouvy končí uplynutím 14 dnů ode dne následujícího po dni, kdy Vy nebo Vámi určená třetí osoba (jiná než dopravce) převezmete zboží; je-li dodáváno po částech, poslední kus nebo část.",
      `Odstoupit od této smlouvy můžete jakýmkoli jednoznačným prohlášením adresovaným ${SELLER} (například dopisem zaslaným prostřednictvím provozovatele poštovních služeb nebo prostřednictvím elektronické pošty). Můžete použít přiložený vzorový formulář pro odstoupení od smlouvy, není to však Vaší povinností.`,
      `Můžete rovněž odstoupit od smlouvy online na ${serverUrl.replace(/\/$/, "")}${WITHDRAWAL_PATH}. Využijete-li této možnosti, bez zbytečného odkladu Vám potvrdíme přijetí prohlášení o odstoupení od smlouvy v textové podobě (například prostřednictvím elektronické pošty), včetně jeho obsahu a data a času jeho odeslání.`,
      "Aby byla dodržena lhůta pro odstoupení od této smlouvy, postačuje odeslat odstoupení od smlouvy před uplynutím příslušné lhůty.",
    ],
  },
  {
    heading: "Důsledky odstoupení od smlouvy",
    paragraphs: [
      "Pokud odstoupíte od této smlouvy, vrátíme Vám bez zbytečného odkladu, nejpozději do 14 dnů ode dne, kdy nám došlo Vaše odstoupení od smlouvy, všechny peněžní prostředky, které jsme od Vás na základě smlouvy přijali, včetně nákladů na dodání (kromě dodatečných nákladů vzniklých v důsledku Vámi zvoleného způsobu dodání, který je jiný než námi nabízený nejlevnější způsob dodání). Pro vrácení peněžních prostředků použijeme stejný platební prostředek, který jste použil(a) pro provedení počáteční transakce, pokud jste výslovně neurčil(a) jinak. V žádném případě Vám tím nevzniknou další náklady.",
      "Přijaté peněžní prostředky můžeme vrátit až po obdržení vráceného zboží nebo až prokážete, že jste zboží odeslal(a) zpět, podle toho, co nastane dříve.",
      `Zboží bez zbytečného odkladu, nejpozději do 14 dnů ode dne, kdy došlo k odstoupení od této smlouvy, zašlete zpět nebo je předejte na adrese ${COMPANY.name}, ${COMPANY.address}. Lhůta se považuje za zachovanou, pokud nám zboží odešlete zpět před uplynutím 14 dnů.`,
      "Ponesete přímé náklady spojené s vrácením zboží.",
      "Odpovídáte pouze za snížení hodnoty zboží, které vzniklo v důsledku nakládání s tímto zbožím jinak, než je nutné k obeznámení se s povahou, vlastnostmi a funkčností zboží.",
    ],
  },
]

export const WITHDRAWAL_FORM_LINES = [
  `Adresát: ${COMPANY.name}, ${COMPANY.address}, e-mail ${CONTACT.email}`,
  "Oznamuji/oznamujeme*), že tímto odstupuji/odstupujeme*) od smlouvy o koupi tohoto zboží*):",
  "Datum objednání*) / datum obdržení*):",
  "Jméno a příjmení spotřebitele/spotřebitelů:",
  "Adresa spotřebitele/spotřebitelů:",
  "Datum:",
  "Podpis spotřebitele/spotřebitelů (pouze pokud je tento formulář zasílán na listině):",
]
