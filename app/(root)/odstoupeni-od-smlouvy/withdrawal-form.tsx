"use client"

import { FormEvent, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  submitWithdrawal,
  type WithdrawalData,
} from "@/lib/actions/withdrawal.actions"

// Dva kroky podle zákona: vyplnit údaje a pak zvlášť potvrdit odstoupení.
const WithdrawalForm = ({ orderNumber }: { orderNumber: string }) => {
  const [data, setData] = useState<WithdrawalData>({
    name: "",
    email: "",
    orderNumber,
    note: "",
  })
  const [step, setStep] = useState<"fill" | "confirm">("fill")
  const [error, setError] = useState("")
  const [sentAt, setSentAt] = useState("")
  const [isPending, startTransition] = useTransition()

  const field = (key: keyof WithdrawalData) => ({
    id: key,
    value: data[key] ?? "",
    onChange: (e: { target: { value: string } }) =>
      setData({ ...data, [key]: e.target.value }),
  })

  const review = (e: FormEvent) => {
    e.preventDefault()
    setError("")
    setStep("confirm")
  }

  const confirm = () =>
    startTransition(async () => {
      const res = await submitWithdrawal(data)
      if (res.success) setSentAt(res.sentAt)
      else setError(res.message)
    })

  if (sentAt) {
    return (
      <p role="status" className="rounded-md border p-4">
        Odstoupení od smlouvy jsme přijali {sentAt}. Potvrzení jsme poslali na{" "}
        {data.email}.
      </p>
    )
  }

  if (step === "confirm") {
    return (
      <div className="space-y-4 rounded-md border p-4">
        <p>Oznamuji, že tímto odstupuji od smlouvy o koupi zboží.</p>
        <p className="text-sm">
          {data.name}, {data.email}
          <br />
          Objednávka: {data.orderNumber}
          {data.note && (
            <>
              <br />
              Upřesnění: {data.note}
            </>
          )}
        </p>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button onClick={confirm} disabled={isPending}>
            {isPending ? "Odesílám..." : "Potvrdit odstoupení od smlouvy"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setStep("fill")}
            disabled={isPending}
          >
            Upravit údaje
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={review} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="name">Jméno a příjmení</Label>
        <Input {...field("name")} required minLength={3} maxLength={100} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="email">E-mail pro potvrzení</Label>
        <Input {...field("email")} type="email" required maxLength={150} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="orderNumber">
          Číslo objednávky nebo datum objednání
        </Label>
        <Input {...field("orderNumber")} required minLength={3} maxLength={80} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="note">
          Upřesnění (nepovinné, např. když vracíte jen část zboží)
        </Label>
        <Textarea {...field("note")} maxLength={1000} />
      </div>
      <Button type="submit">Pokračovat k potvrzení</Button>
    </form>
  )
}

export default WithdrawalForm
