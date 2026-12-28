import { CreditCard, Phone, Truck, Wine } from "lucide-react"
import { Card, CardContent } from "./ui/card"
import { FREE_SHIPPING_FROM } from "@/lib/constants"
import { formatCurrency } from "@/lib/utils"

const boxes = [
  {
    icon: Truck,
    title: "Doprava zdarma",
    description: `Doprava zdarma pro objednávky od ${formatCurrency(FREE_SHIPPING_FROM)}`,
  },
  {
    icon: Wine,
    title: "Široký výběr vína",
    description: "Pro každého milovníka vína máme něco v nabídce",
  },
  {
    icon: CreditCard,
    title: "Flexibilní platba",
    description: "Platba převodem nebo dobírkou",
  },
  {
    icon: Phone,
    title: "Potřebujete poradit?",
    description: "Neváhejte nás kontaktovat, rádi vám pomůžeme",
  },
]

const IconBoxes = () => {
  return (
    <div>
      <Card className="border-x-0 border-gold/50 bg-transparent rounded-none shadow-none">
        <CardContent className="grid md:grid-cols-4 gap-6 p-6">
          {boxes.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex flex-col items-center text-center gap-3"
            >
              <div className="flex items-center justify-center w-14 h-14 rounded-full border border-gold text-plum">
                <Icon size={28} strokeWidth={1.5} />
              </div>
              <div className="font-display text-xl font-semibold">{title}</div>
              <div className="text-sm text-muted-foreground">{description}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export default IconBoxes
