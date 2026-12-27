"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SearchIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface ProductSearchProps {
  products: { name: string; slug: string; images: string[] }[]
}

const Search = ({ products }: ProductSearchProps) => {
  const [query, setQuery] = useState("")
  const [suggestions, setSuggestions] = useState<
    { name: string; slug: string; images: string[] }[]
  >([])
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Diacritics-insensitive search
  const normalizeText = (text: string) =>
    text
      .normalize("NFD") // Rozloží např. 'á' na 'a' + '´'
      .replace(/[\u0300-\u036f]/g, "") // Odstraní ty přidané akcenty
      .toLowerCase()

  // Reset when navigating to a different page
  useEffect(() => {
    setQuery("")
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    if (query.length > 1) {
      const normalizedQuery = normalizeText(query)

      const filtered = products
        .filter((p) => normalizeText(p.name).includes(normalizedQuery))
        .slice(0, 5)

      setSuggestions(filtered)
      setIsOpen(true)
    } else {
      setSuggestions([])
      setIsOpen(false)
    }
  }, [query, products])

  // Closing the suggestions dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div ref={wrapperRef} className="w-full max-w-[280px] lg:max-w-[220px] xl:max-w-[260px]">
      <form action="/hledat" method="GET" onSubmit={() => setIsOpen(false)}>
        <div className="relative flex items-center border-b border-input focus-within:border-gold">
          <div className="min-w-0 flex-1">
            <Input
              name="q"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Hledat..."
              className="h-9 w-full rounded-none border-0 bg-transparent px-1 text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
              autoComplete="off"
            />

            {/* Autocomplete suggestions */}
            {isOpen && suggestions.length > 0 && (
              <div className="absolute z-50 right-0 w-[250px] lg:w-full bg-popover border rounded-lg shadow-xl mt-2 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="px-3 py-2 text-[11px] uppercase tracking-wider text-muted-foreground bg-muted border-b">
                  Návrhy
                </div>
                <ul className="divide-y divide-border">
                  {suggestions.map((product) => (
                    <li key={product.slug}>
                      <Link
                        href={`/produkt/${product.slug}`}
                        className="group flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-accent transition-colors"
                        onClick={() => {
                          setQuery(product.name)
                          setIsOpen(false)
                        }}
                      >
                        <div className="shrink-0 w-10 h-10 rounded-md border bg-white overflow-hidden flex items-center justify-center">
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            width={40}
                            height={40}
                            unoptimized
                            className="object-contain w-full h-full"
                          />
                        </div>
                        <span className="line-clamp-2 text-foreground group-hover:text-primary transition-colors">
                          {product.name}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Button
            type="submit"
            variant="ghost"
            size="icon"
            aria-label="Hledat"
            className="h-9 w-9 shrink-0 hover:bg-transparent hover:text-plum"
          >
            <SearchIcon />
          </Button>
        </div>
      </form>
    </div>
  )
}

export default Search
