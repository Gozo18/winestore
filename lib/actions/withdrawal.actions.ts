"use server"

import { withdrawalSchema } from "../validators"
import { sendWithdrawalEmails } from "@/email"
import { CONTACT } from "../constants/contact"

export type WithdrawalData = {
  name: string
  email: string
  orderNumber: string
  note?: string
}

// Funguje i bez přihlášení – zákon nedovoluje odstoupení podmiňovat účtem.
export async function submitWithdrawal(data: WithdrawalData) {
  const parsed = withdrawalSchema.safeParse(data)
  if (!parsed.success) {
    return {
      success: false as const,
      message: parsed.error.errors.map((e) => e.message).join(" "),
    }
  }

  const sentAt = new Date().toLocaleString("cs-CZ", {
    timeZone: "Europe/Prague",
    dateStyle: "long",
    timeStyle: "medium",
  })

  try {
    await sendWithdrawalEmails({ ...parsed.data, sentAt })
    return { success: true as const, sentAt }
  } catch (error) {
    console.error("[odstoupeni] e-mail se nepodařilo odeslat:", error)
    return {
      success: false as const,
      message: `Odstoupení se nepodařilo odeslat. Pošlete ho prosím e-mailem na ${CONTACT.email}.`,
    }
  }
}
