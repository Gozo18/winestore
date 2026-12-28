// Bez "use server": vrací celý záznam uživatele včetně hashe hesla.
import { prisma } from "@/db/prisma"

// Get user by ID
export async function getUserById(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId },
  })
  if (!user) {
    throw new Error("Uživatel nenalezen.")
  }
  return user
}
