import { cn } from "@/lib/utils"

const ProductPrice = ({
  value,
  className,
}: {
  value: number
  className?: string
}) => {
  const stringValue = value.toFixed(2)
  const [intValue, floatValue] = stringValue.split(".")
  const hasCents = floatValue !== "00"

  return (
    <p className={cn("font-display text-3xl lining-nums", className)}>
      <span className="font-semibold">{intValue}</span>
      {hasCents && <span className="text-sm">,{floatValue}</span>}
      <span className="text-sm"> Kč</span>
    </p>
  )
}

export default ProductPrice
