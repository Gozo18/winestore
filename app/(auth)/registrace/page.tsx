import Wordmark from "@/components/shared/wordmark"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Metadata } from "next"
import Link from "next/link"
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import SignUpForm from "./sign-up-form"

export const metadata: Metadata = {
  title: "Registrace",
}

const SignUpPage = async (props: {
  searchParams: Promise<{
    callbackUrl: string
  }>
}) => {
  const { callbackUrl } = await props.searchParams

  const session = await auth()

  if (session) {
    redirect(callbackUrl || "/")
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <Card>
        <CardHeader className="space-y-4">
          <Link href="/" className="flex-center">
            <Wordmark className="w-[150px] mx-auto" />
          </Link>
          <CardTitle className="text-center">Registrace</CardTitle>
          <CardDescription className="text-center">
            Zaregistrujte váš účet.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SignUpForm />
        </CardContent>
      </Card>
    </div>
  )
}

export default SignUpPage
