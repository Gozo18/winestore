"use client"

import Wordmark from "@/components/shared/wordmark"
import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

const STORAGE_KEY = "age_verified"

export default function AgeVerificationModal() {
  const [open, setOpen] = useState(false)
  const [denied, setDenied] = useState(false)

  useEffect(() => {
    const verified = localStorage.getItem(STORAGE_KEY)
    if (!verified) setOpen(true)
  }, [])

  const handleConfirm = () => {
    localStorage.setItem(STORAGE_KEY, "true")
    setOpen(false)
  }

  const handleDeny = () => {
    setDenied(true)
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-md text-center bg-card border shadow-2xl [&>button]:hidden">
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent rounded-t-lg" />

        <DialogHeader className="items-center gap-2">
          {/* Decorative */}
          <p className="text-gold text-xs tracking-[0.4em] select-none">
            ❧ ✦ ❧ ✦ ❧
          </p>

          <Wordmark className="w-[150px] mx-auto" />

          <DialogTitle className="font-display text-3xl font-medium">
            Vítejte ve Víno Iris
          </DialogTitle>

          <DialogDescription className="text-muted-foreground text-sm tracking-wide">
            Tento web obsahuje alkoholické nápoje.
          </DialogDescription>
        </DialogHeader>

        {/* Age box */}
        <div className="border border-gold/50 rounded-sm px-6 py-5 my-2">
          <span className="block font-display text-5xl lining-nums leading-none mb-2">
            18+
          </span>
          <p className="text-muted-foreground text-sm tracking-wide">
            Je vám 18 let nebo více?
          </p>
        </div>

        {denied && (
          <p role="alert" className="text-sm text-destructive">
            Je nám líto, obsah webu je určený jen osobám starším 18 let.
          </p>
        )}

        <DialogFooter className="flex-col gap-3 sm:flex-col">
          <Button
            onClick={handleConfirm}
            className="w-full uppercase text-sm"
          >
            Ano, je mi 18+
          </Button>
          <Button
            variant="ghost"
            onClick={handleDeny}
            className="w-full text-muted-foreground hover:text-foreground
              hover:bg-transparent border hover:border-gold
              text-sm tracking-wide transition-all duration-200 cursor-pointer !mx-0"
          >
            Ne, je mi méně než 18
          </Button>
        </DialogFooter>

        {/* Disclaimer */}
        <p className="text-muted-foreground text-xs leading-relaxed tracking-wide mt-1">
          Vstupem potvrzujete, že jste dosáhli zákonného věku pro konzumaci
          alkoholu ve vaší zemi. Alkohol škodí zdraví — pijte zodpovědně.
        </p>

        {/* Decorative */}
        <p className="text-gold text-xs tracking-[0.4em] select-none">
          ❧ ✦ ❧ ✦ ❧
        </p>
      </DialogContent>
    </Dialog>
  )
}
