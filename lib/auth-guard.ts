import { auth } from "@/auth"
import { redirect } from "next/navigation"

/**
 * Pro serverové akce: ty jdou zavolat i mimo admin stránky, takže si roli
 * musí ověřit samy. Na rozdíl od requireAdmin() nepřesměrovává, ale vyhodí chybu.
 */
export async function assertAdmin() {
  const session = await auth()

  if (session?.user?.role !== "admin") {
    throw new Error("K této akci nemáte oprávnění.")
  }
}

export async function requireAdmin() {
  const session = await auth()

  if (session?.user?.role !== "admin") {
    redirect("/unauthorized")
  }

  return session
}
