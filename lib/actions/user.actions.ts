"use server"

import {
  shippingAddressSchema,
  signInFormSchema,
  signUpFormSchema,
  paymentMethodSchema,
  checkoutMethodsSchema,
  updateUserSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators"
import { auth, signIn, signOut } from "@/auth"
import { isRedirectError } from "next/dist/client/components/redirect-error"
import { hashSync } from "bcrypt-ts-edge"
import { prisma } from "@/db/prisma"
import { formatError } from "../utils"
import { ShippingAddress } from "@/types"
import { z } from "zod"
import { PAGE_SIZE } from "../constants"
import { Prisma } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { getMyCart } from "./cart.actions"
import { assertAdmin } from "../auth-guard"
import { archivedGuestEmail } from "../guest"
import { cookies } from "next/headers"
import {
  GUEST_USER_COOKIE,
  GUEST_COOKIE_MAX_AGE,
  getCurrentUserId,
} from "../current-user"
import { sendWelcomeEmail, sendPasswordResetEmail } from "@/email"
import crypto from "crypto"

// Sign in user with credentials
export async function signInWithCredentials(
  prevState: unknown,
  formData: FormData,
) {
  try {
    // Validate form data
    const user = signInFormSchema.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    })

    // Sign in user
    await signIn("credentials", user)

    return { success: true, message: "Přihlášení proběhlo úspěšně." }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error
    }

    return { success: false, message: "Nesprávný e-mail nebo heslo." }
  }
}

// Sign user out
export async function signOutUser() {
  const currentCart = await getMyCart()
  if (currentCart?.id) {
    await prisma.cart.delete({ where: { id: currentCart.id } })
  }
  await signOut()
}

// Sign up user
export async function signUpUser(prevState: unknown, formData: FormData) {
  try {
    const user = signUpFormSchema.parse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    })

    const plainPassword = user.password

    user.password = hashSync(user.password, 10)

    // Kdo už nakoupil jako host, má záznam se stejným e-mailem.
    const guest = await prisma.user.findFirst({
      where: {
        email: user.email.trim().toLowerCase(),
        role: "guest",
        password: null,
      },
    })

    if (guest) {
      // Bez cookie hosta by znalost e-mailu stačila k přístupu k jeho
      // objednávkám, proto se vlastnictví ověřuje e-mailem přes obnovu hesla.
      if ((await cookies()).get(GUEST_USER_COOKIE)?.value !== guest.id) {
        return {
          success: false,
          message:
            "Na tento e-mail už máte objednávku. Heslo k účtu si nastavíte přes „Zapomenuté heslo“ na přihlašovací stránce.",
        }
      }
      user.email = guest.email
      await prisma.user.update({
        where: { id: guest.id },
        data: { name: user.name, password: user.password, role: "user" },
      })
    } else {
      await prisma.user.create({
        data: {
          name: user.name,
          email: user.email,
          password: user.password,
        },
      })
    }

    try {
      await sendWelcomeEmail({ name: user.name, email: user.email })
    } catch (emailError) {
      console.error("Nepodařilo se odeslat uvítací e-mail:", emailError)
    }

    await signIn("credentials", { email: user.email, password: plainPassword })

    return { success: true, message: "Registrace proběhla úspěšně." }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error
    }

    return { success: false, message: formatError(error) }
  }
}

const PASSWORD_RESET_PREFIX = "reset:"
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000 // 1 hour

const hashResetToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex")

// Request a password reset link
export async function requestPasswordReset(
  prevState: unknown,
  formData: FormData
) {
  // Always respond with the same message to prevent account enumeration
  const genericMessage =
    "Pokud k zadanému e-mailu existuje účet, odeslali jsme na něj odkaz pro obnovu hesla."

  try {
    const { email } = forgotPasswordSchema.parse({
      email: formData.get("email"),
    })

    const user = await prisma.user.findFirst({ where: { email } })

    if (user) {
      const identifier = `${PASSWORD_RESET_PREFIX}${email}`

      // Invalidate any previous reset tokens for this user
      await prisma.verificationToken.deleteMany({ where: { identifier } })

      const rawToken = crypto.randomBytes(32).toString("hex")
      const tokenHash = hashResetToken(rawToken)
      const expires = new Date(Date.now() + PASSWORD_RESET_TTL_MS)

      await prisma.verificationToken.create({
        data: { identifier, token: tokenHash, expires },
      })

      const resetUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/obnova-hesla?token=${rawToken}`

      try {
        await sendPasswordResetEmail({
          name: user.name,
          email: user.email,
          resetUrl,
        })
      } catch (emailError) {
        console.error(
          "Nepodařilo se odeslat e-mail pro obnovu hesla:",
          emailError
        )
      }
    }

    return { success: true, message: genericMessage }
  } catch (error) {
    if (isRedirectError(error)) throw error
    return { success: false, message: formatError(error) }
  }
}

// Set a new password using a reset token
export async function resetPassword(prevState: unknown, formData: FormData) {
  try {
    const { token, password } = resetPasswordSchema.parse({
      token: formData.get("token"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    })

    const tokenHash = hashResetToken(token)

    const record = await prisma.verificationToken.findFirst({
      where: {
        token: tokenHash,
        identifier: { startsWith: PASSWORD_RESET_PREFIX },
      },
    })

    if (!record || record.expires < new Date()) {
      if (record) {
        await prisma.verificationToken.deleteMany({
          where: { identifier: record.identifier, token: record.token },
        })
      }
      return {
        success: false,
        message: "Odkaz pro obnovu hesla je neplatný nebo vypršel.",
      }
    }

    const email = record.identifier.slice(PASSWORD_RESET_PREFIX.length)
    const user = await prisma.user.findFirst({ where: { email } })

    if (!user) {
      await prisma.verificationToken.deleteMany({
        where: { identifier: record.identifier },
      })
      return {
        success: false,
        message: "Odkaz pro obnovu hesla je neplatný nebo vypršel.",
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      // Host si nastavením hesla zakládá plnohodnotný účet.
      data: {
        password: hashSync(password, 10),
        ...(user.role === "guest" && { role: "user" }),
      },
    })

    await prisma.verificationToken.deleteMany({
      where: { identifier: record.identifier },
    })

    return {
      success: true,
      message: "Heslo bylo úspěšně změněno. Nyní se můžete přihlásit.",
    }
  } catch (error) {
    if (isRedirectError(error)) throw error
    return { success: false, message: formatError(error) }
  }
}

// Update the user´s address (works for both authenticated users and guests)
export async function updateUserAddress(data: ShippingAddress) {
  try {
    const userId = await getCurrentUserId()
    if (!userId) throw new Error("Uživatel nenalezen.")

    const address = shippingAddressSchema.parse(data)

    await prisma.user.update({
      where: { id: userId },
      data: { address },
    })

    return { success: true, message: "Adresa byla úspěšně aktualizována." }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

// Create a guest user record (no password) so a customer can check out without
// registering. Sets an HTTP-only cookie that subsequent server actions read
// through getCurrentUserId. If a registered user already owns the email the
// caller is asked to log in instead.
export async function createGuestUser({
  email,
  name,
}: {
  email: string
  name: string
}) {
  try {
    const normalizedEmail = email.trim().toLowerCase()
    const existing = await prisma.user.findFirst({
      where: { email: normalizedEmail },
    })

    if (existing) {
      // Host, který si nastavil heslo přes obnovu, už je plnohodnotný účet.
      if (existing.role !== "guest" || existing.password) {
        return {
          success: false,
          userId: null,
          message:
            "Tento e-mail už má účet. Přihlaste se, prosím, nebo zvolte jiný e-mail.",
        }
      }

      // Stejný prohlížeč (má cookie tohoto hosta) – pokračujeme se záznamem.
      const guestCookie = (await cookies()).get(GUEST_USER_COOKIE)?.value
      if (guestCookie === existing.id) {
        await setGuestUserCookie(existing.id)
        await attachSessionCartToUser(existing.id)
        return { success: true, userId: existing.id, message: "" }
      }
    }

    // Znalost e-mailu nestačí k přístupu k cizí adrese a telefonu: vzniká nový
    // prázdný záznam a ten starý o e-mail přijde.
    const newGuest = prisma.user.create({
      data: {
        email: normalizedEmail,
        name: name || normalizedEmail.split("@")[0],
        role: "guest",
      },
    })
    let created
    if (existing) {
      ;[, created] = await prisma.$transaction([
        prisma.user.update({
          where: { id: existing.id },
          data: { email: archivedGuestEmail(existing.id) },
        }),
        newGuest,
      ])
    } else {
      created = await newGuest
    }

    await setGuestUserCookie(created.id)
    await attachSessionCartToUser(created.id)

    return { success: true, userId: created.id, message: "" }
  } catch (error) {
    return { success: false, userId: null, message: formatError(error) }
  }
}

async function setGuestUserCookie(userId: string) {
  ;(await cookies()).set(GUEST_USER_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: GUEST_COOKIE_MAX_AGE,
    path: "/",
  })
}

async function attachSessionCartToUser(userId: string) {
  const sessionCartId = (await cookies()).get("sessionCartId")?.value
  if (!sessionCartId) return
  const cart = await prisma.cart.findFirst({ where: { sessionCartId } })
  // Cookie košíku patří tomuto prohlížeči, takže košík jde s ním i k novému
  // záznamu hosta.
  if (cart && cart.userId !== userId) {
    await prisma.cart.update({
      where: { id: cart.id },
      data: { userId },
    })
  }
}

// Update user´s payment method
export async function updateUserPaymentMethod(
  data: z.infer<typeof paymentMethodSchema>,
) {
  try {
    const userId = await getCurrentUserId()
    if (!userId) throw new Error("Uživatel nenalezen.")

    const paymentMethod = paymentMethodSchema.parse(data)

    await prisma.user.update({
      where: { id: userId },
      data: { paymentMethod: paymentMethod.type },
    })

    return {
      success: true,
      message: "Platební metoda byla úspěšně aktualizována.",
    }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

// Update user´s payment and delivery method together
export async function updateUserCheckoutMethods(
  data: z.infer<typeof checkoutMethodsSchema>,
) {
  try {
    const userId = await getCurrentUserId()
    if (!userId) throw new Error("Uživatel nenalezen.")

    const parsed = checkoutMethodsSchema.parse(data)

    await prisma.user.update({
      where: { id: userId },
      data: {
        paymentMethod: parsed.paymentMethod,
        deliveryMethod: parsed.deliveryMethod,
      },
    })

    return {
      success: true,
      message: "Platba a doprava byly úspěšně uloženy.",
    }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

// Update the user profile
export async function updateProfile(user: { name: string; email: string }) {
  try {
    const session = await auth()

    const currentUser = await prisma.user.findFirst({
      where: {
        id: session?.user?.id,
      },
    })

    if (!currentUser) throw new Error("Uživatel nenalezen.")

    await prisma.user.update({
      where: {
        id: currentUser.id,
      },
      data: {
        name: user.name,
      },
    })

    return {
      success: true,
      message: "Profil byl úspěšně aktualizován.",
    }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}

// Get all the users
export async function getAllUsers({
  limit = PAGE_SIZE,
  page,
  query,
}: {
  limit?: number
  page: number
  query: string
}) {
  await assertAdmin()

  const queryFilter: Prisma.UserWhereInput =
    query && query !== "all"
      ? {
          name: {
            contains: query,
            mode: "insensitive",
          } as Prisma.StringFilter,
        }
      : {}

  const data = await prisma.user.findMany({
    where: {
      ...queryFilter,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: (page - 1) * limit,
  })

  // Count musí respektovat stejný filtr jako findMany — jinak při aktivním
  // vyhledávání paginace ukazuje stránky, které neexistují.
  const dataCount = await prisma.user.count({
    where: { ...queryFilter },
  })

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  }
}

// Delete a user
export async function deleteUser(id: string) {
  try {
    await assertAdmin()

    // Smazáním uživatele by databáze smazala i jeho objednávky (účetní doklady).
    const orders = await prisma.order.count({ where: { userId: id } })
    if (orders > 0) {
      return {
        success: false,
        message: "Uživatel má objednávky, proto ho nelze smazat.",
      }
    }

    await prisma.user.delete({ where: { id } })

    revalidatePath("/admin/uzivatele")

    return {
      success: true,
      message: "Uživatel byl úspěšně smazán.",
    }
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    }
  }
}

// Update a user
export async function updateUser(user: z.infer<typeof updateUserSchema>) {
  try {
    await assertAdmin()

    await prisma.user.update({
      where: { id: user.id },
      data: {
        name: user.name,
        role: user.role,
      },
    })

    revalidatePath("/admin/users")

    return {
      success: true,
      message: "User updated successfully",
    }
  } catch (error) {
    return { success: false, message: formatError(error) }
  }
}
