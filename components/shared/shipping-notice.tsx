import { Info } from "lucide-react"
import { Card } from "@/components/ui/card"
import { FREE_SHIPPING_FROM } from "@/lib/constants"
import { formatCurrency } from "@/lib/utils"

const ShippingNotice = () => {
  return (
    <Card className="p-4 bg-muted/40 border-dashed">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground leading-relaxed">
          Doprava je zdarma pro objednávky od{" "}
          {formatCurrency(FREE_SHIPPING_FROM)}. Po odeslání objednávky se vám
          ozveme a domluvíme termín doručení.
        </p>
      </div>
    </Card>
  )
}

export default ShippingNotice
