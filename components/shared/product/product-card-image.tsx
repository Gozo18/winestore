"use client"

import Image from "next/image"

type Props = {
  src: string
  alt: string
  priority?: boolean
}

// Jediný <Image> pro všechny velikosti (150 px mobil / 250 px lg+).
// Dřív se renderovaly dva (jeden skrytý přes CSS) s `priority`, takže se
// optimalizovaly oba → zbytečné transformace na Vercelu.
const ProductCardImage = ({ src, alt, priority = false }: Props) => {
  return (
    <div
      className="relative bg-muted animate-pulse overflow-hidden w-[150px] lg:w-[250px]"
      style={{ aspectRatio: "250 / 444" }}
    >
      <Image
        src={src}
        unoptimized
        alt={alt}
        fill
        sizes="(min-width: 1024px) 250px, 150px"
        priority={priority}
        className="object-cover mix-blend-multiply"
        onLoad={(e) => {
          e.currentTarget.parentElement?.classList.remove(
            "animate-pulse",
            "bg-muted",
          )
        }}
      />
    </div>
  )
}

export default ProductCardImage
