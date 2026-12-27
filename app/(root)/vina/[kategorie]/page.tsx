import type { Metadata } from "next"
import { notFound } from "next/navigation"
import SearchResults, {
  type SearchFilters,
} from "@/components/shared/search-results"
import {
  WINE_CATEGORIES,
  getWineCategoryBySlug,
} from "@/lib/constants/categories"

export function generateStaticParams() {
  return WINE_CATEGORIES.map((c) => ({ kategorie: c.slug }))
}

export async function generateMetadata(props: {
  params: Promise<{ kategorie: string }>
  searchParams: Promise<SearchFilters>
}): Promise<Metadata> {
  const { kategorie } = await props.params
  const sp = await props.searchParams
  // Filtrované/řazené varianty se neindexují, canonical míří na čistou kategorii
  const filtered = Object.values(sp).some(Boolean)
  const cat = getWineCategoryBySlug(kategorie)
  if (!cat) return { title: "Kategorie nenalezena" }

  return {
    title: cat.title,
    description: cat.description,
    alternates: { canonical: `/vina/${cat.slug}` },
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: {
      title: `${cat.title} | Víno Iris`,
      description: cat.description,
      url: `/vina/${cat.slug}`,
      locale: "cs_CZ",
      type: "website",
    },
  }
}

const WineCategoryPage = async (props: {
  params: Promise<{ kategorie: string }>
  searchParams: Promise<SearchFilters>
}) => {
  const { kategorie } = await props.params
  const filters = await props.searchParams
  const cat = getWineCategoryBySlug(kategorie)
  if (!cat) notFound()

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-semibold font-display">
          {cat.title}
        </h1>
        <p className="text-muted-foreground max-w-3xl">{cat.intro}</p>
      </div>
      <SearchResults filters={{ ...filters, q: "all", category: cat.category }} />
    </div>
  )
}

export default WineCategoryPage
