import { APP_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"

// Ručně psané logo z tiskovin. Kreslí se jako maska, takže přebírá barvu textu
// (tmavé na krémové, krémové v tmavém režimu). Velikost se určuje šířkou.
const Wordmark = ({ className }: { className?: string }) => (
  <span
    role="img"
    aria-label={APP_NAME}
    className={cn(
      "block shrink-0 aspect-[1417/357] bg-current [mask:url(/images/wordmark.svg)_center/contain_no-repeat]",
      className,
    )}
  />
)

export default Wordmark
