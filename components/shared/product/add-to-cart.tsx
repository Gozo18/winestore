"use client"

import { Cart, CartItem } from "@/types"
import { Button } from "@/components/ui/button"
import { Plus, Minus, Loader } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { addItemToCart, removeItemFromCart } from "@/lib/actions/cart.actions"
import { useTransition } from "react"
import { useCarton } from "@/components/shared/carton/carton-provider"

const AddToCart = ({ cart, item }: { cart?: Cart; item: CartItem }) => {
  const { toast } = useToast()
  const { add, remove } = useCarton()

  const [isPending, startTransition] = useTransition()

  const handleAddToCart = (e: React.MouseEvent<HTMLElement>) => {
    const from = e.currentTarget
    startTransition(async () => {
      // Optimistický stav + let lahve do kartonu (viz CartonProvider).
      add(item, from)
      const res = await addItemToCart(item)

      // Úspěch se neoznamuje toastem: lahev doletí do kartonu v panelu
      // (CartonDock), který ukazuje stav i odkaz do košíku.
      if (!res.success) {
        toast({
          variant: "destructive",
          description: res.message,
        })
      }
    })
  }

  // Handle remove from cart
  const handleRemoveFromCart = () => {
    startTransition(async () => {
      remove(item.productId)
      const res = await removeItemFromCart(item.productId)

      // Odebrání se potvrzuje změnou kartonu; toast jen při chybě.
      if (!res.success) {
        toast({
          variant: "destructive",
          description: res.message,
        })
      }
    })
  }

  // Check if item is in cart
  const existItem =
    cart && cart.items.find((x) => x.productId === item.productId)

  return existItem ? (
    <div>
      <Button type="button" variant="outline" onClick={handleRemoveFromCart}>
        {isPending ? (
          <Loader className="h-4 w-4 animate-spin" />
        ) : (
          <Minus className="h-4 w-4" />
        )}
      </Button>
      <span className="px-2">{existItem.qty}</span>
      <Button type="button" variant="outline" onClick={handleAddToCart}>
        {isPending ? (
          <Loader className="h-4 w-4 animate-spin" />
        ) : (
          <Plus className="h-4 w-4" />
        )}
      </Button>
    </div>
  ) : (
    <Button
      className="w-full text-xs sm:text-sm gap-1 sm:gap-2 px-1 sm:px-4"
      type="button"
      onClick={handleAddToCart}
    >
      {isPending ? <Loader className="h-4 w-4 animate-spin" /> : <Plus />}
      Přidat do košíku
    </Button>
  )
}

export default AddToCart
