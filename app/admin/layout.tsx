import Wordmark from "@/components/shared/wordmark"
import Link from "next/link"
import AdminMenu from "@/components/shared/header/adminMenu"
import MainNav from "@/app/admin/main-nav"
import AdminSearch from "@/components/admin/admin-search"

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <div className="flex flex-col">
        <div className="border-b container mx-auto">
          <div className="flex items-center h-16 gap-3 px-3 sm:px-4">
            <Link href="/" className="shrink-0">
              <Wordmark className="w-[84px] sm:w-[136px]" />
            </Link>
            <MainNav className="lg:mx-3" />
            <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2">
              <AdminSearch />

              <AdminMenu />
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 p-8 pt-6 container mx-auto">
          {children}
        </div>
      </div>
    </>
  )
}
