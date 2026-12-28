"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { Check, Loader } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFormStatus } from "react-dom"
import { createOrder } from "@/lib/actions/order.actions"
import { useToast } from "@/hooks/use-toast"

const PlaceOrderForm = () => {
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    const res = await createOrder()

    if (!res.success) {
      toast({ variant: "destructive", description: res.message })
    }

    if (res.redirectTo) {
      router.push(res.redirectTo)
    }
  }

  const PlaceOrderButton = () => {
    const { pending } = useFormStatus()
    return (
      <Button disabled={pending} className="w-full">
        {pending ? (
          <Loader className="w-4 h-4 animate-spin" />
        ) : (
          <Check className="w-4 h-4" />
        )}{" "}
        Potvrdit objednávku
      </Button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <PlaceOrderButton />
      <p className="mt-2 text-xs text-muted-foreground">
        Odesláním objednávky souhlasíte s{" "}
        <Link href="/obchodni-podminky" className="underline">
          obchodními podmínkami
        </Link>
        . Informace o{" "}
        <Link href="/ochrana-osobnich-udaju" className="underline">
          zpracování osobních údajů
        </Link>{" "}
        a o{" "}
        <Link href="/odstoupeni-od-smlouvy" className="underline">
          odstoupení od smlouvy
        </Link>
        .
      </p>
    </form>
  )
}

export default PlaceOrderForm
