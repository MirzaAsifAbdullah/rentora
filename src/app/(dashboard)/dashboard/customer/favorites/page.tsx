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

  if (session.user.role !== "customer") {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Favorites</h1>
          <p className="text-sm text-muted-foreground">
            The equipment you have saved for later.
          </p>
        </header>

        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Your account role is{" "}
          <span className="font-semibold">{session.user.role}</span>. Only
          customer accounts can see their favorites.
        </div>
      </section>
    )
  }

  return <WishlistManager />
}
