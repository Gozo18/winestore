"use client"

import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useTransition } from "react"
import { checkoutMethodsSchema } from "@/lib/validators"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  DEFAULT_PAYMENT_METHOD,
  PAYMENT_METHODS,
  DELIVERY_METHODS,
  DEFAULT_DELIVERY_METHOD,
} from "@/lib/constants"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import {
  ArrowRight,
  Loader,
  CreditCard,
  Landmark,
  HandCoins,
  Store,
  Bike,
} from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { updateUserCheckoutMethods } from "@/lib/actions/user.actions"
import { Card } from "@/components/ui/card"
import { cn, formatCurrency } from "@/lib/utils"
import { calcOrderTotals } from "@/lib/pricing"
import ShippingNotice from "@/components/shared/shipping-notice"

const PAYMENT_METHOD_META: Record<
  string,
  { icon: React.ReactNode; label: string; fee: string; description: string }
> = {
  Stripe: {
    icon: <CreditCard className="w-6 h-6" />,
    label: "Platba kartou",
    fee: "zdarma",
    description: "Visa, Mastercard",
  },
  Převod: {
    icon: <Landmark className="w-6 h-6" />,
    label: "Platba převodem",
    fee: "zdarma",
    description: "Platba bankovním převodem",
  },
  Hotovost: {
    icon: <HandCoins className="w-6 h-6" />,
    label: "Dobírka",
    fee: "+ 30 Kč",
    description: "Platba při převzetí zásilky",
  },
}

const DELIVERY_METHOD_META: Record<
  string,
  { icon: React.ReactNode; label: string; description: string }
> = {
  "Osobně na prodejně": {
    icon: <Store className="w-6 h-6" />,
    label: "Osobně na prodejně",
    description: "Vyzvednutí ve vinotéce Víno Iris",
  },
  Messenger: {
    icon: <Bike className="w-6 h-6" />,
    label: "Messenger",
    description: "Kurýrní rozvoz",
  },
}

const PaymentMethodForm = ({
  itemsPrice,
  preferredPaymentMethod,
  preferredDeliveryMethod,
}: {
  itemsPrice: number
  preferredPaymentMethod: string | null
  preferredDeliveryMethod: string | null
}) => {
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof checkoutMethodsSchema>>({
    resolver: zodResolver(checkoutMethodsSchema),
    defaultValues: {
      paymentMethod:
        preferredPaymentMethod &&
        PAYMENT_METHODS.includes(preferredPaymentMethod)
          ? preferredPaymentMethod
          : DEFAULT_PAYMENT_METHOD,
      deliveryMethod: preferredDeliveryMethod || DEFAULT_DELIVERY_METHOD,
    },
  })

  const selectedDelivery = form.watch("deliveryMethod")
  const isPickup = selectedDelivery === "Osobně na prodejně"

  const [isPending, startTransition] = useTransition()

  const onSubmit = async (values: z.infer<typeof checkoutMethodsSchema>) => {
    startTransition(async () => {
      const res = await updateUserCheckoutMethods(values)

      if (!res.success) {
        toast({
          variant: "destructive",
          description: res.message,
        })
        return
      }

      router.push("/objednavka")
    })
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Card className="p-8">
        <div className="mb-6">
          <h1 className="h2-bold">Doprava a platba</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Vyberte způsob dopravy a platby pro vaši objednávku.
          </p>
        </div>

        <Form {...form}>
          <form
            method="post"
            className="space-y-6"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name="deliveryMethod"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm font-medium mb-2">Doprava</p>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col gap-3"
                    >
                      {DELIVERY_METHODS.map((deliveryMethod) => {
                        const meta = DELIVERY_METHOD_META[deliveryMethod]
                        const isSelected = field.value === deliveryMethod
                        const price = calcOrderTotals({
                          itemsPrice,
                          deliveryMethod,
                          paymentMethod: null,
                        }).deliveryFee
                        const feeLabel =
                          price === 0 ? "zdarma" : formatCurrency(price)
                        return (
                          <label
                            key={deliveryMethod}
                            htmlFor={`delivery-${deliveryMethod}`}
                            className={cn(
                              "flex items-center gap-4 rounded-lg border-2 p-4 cursor-pointer transition-colors",
                              isSelected
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/40 hover:bg-muted/40",
                            )}
                          >
                            <RadioGroupItem
                              value={deliveryMethod}
                              id={`delivery-${deliveryMethod}`}
                              className="sr-only"
                            />
                            <div
                              className={cn(
                                "flex items-center justify-center w-10 h-10 rounded-full shrink-0",
                                isSelected
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground",
                              )}
                            >
                              {meta?.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm leading-none mb-1">
                                {meta?.label ?? deliveryMethod}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {meta?.description}
                              </p>
                            </div>
                            <span
                              className={cn(
                                "text-xs font-semibold shrink-0",
                                price === 0
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-muted-foreground",
                              )}
                            >
                              {feeLabel}
                            </span>
                          </label>
                        )
                      })}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm font-medium mb-2">Platba</p>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col gap-3"
                    >
                      {PAYMENT_METHODS.map((paymentMethod) => {
                        const baseMeta = PAYMENT_METHOD_META[paymentMethod]
                        const meta =
                          paymentMethod === "Hotovost" && isPickup
                            ? {
                                ...baseMeta,
                                fee: "zdarma",
                                description: "Platba v hotovosti na prodejně",
                              }
                            : baseMeta
                        const isSelected = field.value === paymentMethod
                        return (
                          <label
                            key={paymentMethod}
                            htmlFor={`payment-${paymentMethod}`}
                            className={cn(
                              "flex items-center gap-4 rounded-lg border-2 p-4 cursor-pointer transition-colors",
                              isSelected
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/40 hover:bg-muted/40",
                            )}
                          >
                            <RadioGroupItem
                              value={paymentMethod}
                              id={`payment-${paymentMethod}`}
                              className="sr-only"
                            />
                            <div
                              className={cn(
                                "flex items-center justify-center w-10 h-10 rounded-full shrink-0",
                                isSelected
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground",
                              )}
                            >
                              {meta?.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm leading-none mb-1">
                                {meta?.label ?? paymentMethod}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {meta?.description}
                              </p>
                            </div>
                            <span
                              className={cn(
                                "text-xs font-semibold shrink-0",
                                meta?.fee === "zdarma"
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-muted-foreground",
                              )}
                            >
                              {meta?.fee}
                            </span>
                          </label>
                        )
                      })}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              Pokračovat
            </Button>
          </form>
        </Form>
      </Card>

      <ShippingNotice />
    </div>
  )
}

export default PaymentMethodForm
