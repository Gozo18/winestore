"use client"
import Wordmark from "@/components/shared/wordmark"
import { Button } from "@/components/ui/button"

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Wordmark className="w-[150px] mx-auto" />
      <div className="p-6 w-3/4 md:w-1/3 text-center">
        <h1 className="h1-bold mb-3">Stránka nenalezena</h1>
        <p className="text-muted-foreground">
          Stránku, kterou hledáte, se nepodařilo najít.
        </p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => (window.location.href = "/")}
        >
          Zpět na úvodní stránku
        </Button>
      </div>
    </div>
  )
}

export default NotFoundPage
