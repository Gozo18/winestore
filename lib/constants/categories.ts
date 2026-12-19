// Čisté URL pro kategorie vín (/vina/bila …). `category` musí přesně
// odpovídat hodnotě product.category v databázi.
export type WineCategoryPage = {
  slug: string
  category: string
  label: string
  title: string
  description: string
  intro: string
}

export const WINE_CATEGORIES: WineCategoryPage[] = [
  {
    slug: "bila",
    category: "bílé víno",
    label: "Bílá vína",
    title: "Bílá vína z Moravy a Pálavy",
    description:
      "Moravská bílá vína přímo od rodinného vinaře z Pavlova. Ryzlink vlašský, Veltlínské zelené, Müller Thurgau, Pálava. Objednejte online.",
    intro:
      "Bílá vína z vinařství Iris v Pavlově na Pálavě. Pěstujeme a vyrábíme je sami, od svěžích suchých až po polosladká vína z výběru z hroznů.",
  },
  {
    slug: "cervena",
    category: "červené víno",
    label: "Červená vína",
    title: "Červená vína z Moravy a Pálavy",
    description:
      "Moravská červená vína přímo od rodinného vinaře z Pavlova. Objednejte online s doručením po celé ČR.",
    intro:
      "Červená vína z vinařství Iris v Pavlově na Pálavě, vyráběná z hroznů z našich vinic.",
  },
  {
    slug: "ruzova",
    category: "růžové víno",
    label: "Růžová vína",
    title: "Růžová vína z Moravy a Pálavy",
    description:
      "Moravská růžová vína přímo od rodinného vinaře z Pavlova. Svěží a ovocná, ideální na léto. Objednejte online.",
    intro:
      "Růžová vína z vinařství Iris v Pavlově na Pálavě. Svěží, ovocná a lehká.",
  },
]

export const getWineCategoryBySlug = (slug: string) =>
  WINE_CATEGORIES.find((c) => c.slug === slug)

export const getWineCategoryByName = (category: string) =>
  WINE_CATEGORIES.find((c) => c.category === category)
