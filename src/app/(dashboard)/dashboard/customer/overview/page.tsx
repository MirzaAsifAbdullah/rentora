import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { CustomerOverview } from "@/components/Dashboard/customer/CustomerOverview"
import { auth } from "@/lib/auth"

// This page reads the session before rendering so guests can be redirected.
export const instant = false

export default async function CustomerOverviewPage() {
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
          <h1 className="text-2xl font-semibold tracking-tight">
            Customer Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            A quick look at your rentals and saved items.
          </p>
        </header>

        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Your account role is{" "}
          <span className="font-semibold">{session.user.role}</span>. Only
          customer accounts can see this overview.
        </div>
      </section>
    )
  }

  return <CustomerOverview />
}
