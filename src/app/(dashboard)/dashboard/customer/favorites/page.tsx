import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { WishlistManager } from "@/components/Dashboard/customer/WishlistManager"
import { auth } from "@/lib/auth"

// This page reads the session before rendering so guests can be redirected.
export const instant = false

export default async function CustomerFavoritesPage() {
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null)

  if (!session?.user) {
    redirect("/sign-in")
  }

  return <WishlistManager />
}
