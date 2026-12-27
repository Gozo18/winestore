"use client"
import { useState } from "react"
import { cn } from "@/lib/utils"
import Image from "next/image"

const ProductImages = ({
  images,
  name,
  brand,
}: {
  images: string[]
  name: string
  brand: string
}) => {
  const [current, setCurrent] = useState(0)

  return (
    <div className="space-y-4">
      <div className="flex justify-center">
        <Image
          src={images[current]}
          unoptimized
          width={400}
          height={400}
          sizes="(min-width: 768px) 400px, 200px"
          className="w-[200px] md:w-[400px] h-auto min-h-[300px] object-cover object-center mix-blend-multiply dark:mix-blend-normal"
          alt={`${brand} - ${name}`}
        />
      </div>
      <div className="flex justify-center md:justify-start">
        {images.map((image, index) => (
          <div
            key={index}
            onClick={() => setCurrent(index)}
            className={cn(
              "border mr-2 cursor-pointer hover:border-gold bg-white",
              current === index && "border-gold",
            )}
          >
            <div key={index}>
              <Image
                src={image}
                unoptimized
                width={100}
                height={100}
                sizes="(min-width: 768px) 100px, 60px"
                alt={`${brand} - ${name}`}
                className="w-[60px] md:w-[100px] h-auto"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ProductImages
