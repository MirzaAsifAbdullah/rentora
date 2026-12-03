import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { MyRentals } from "@/components/Dashboard/customer/MyRentals"
import { auth } from "@/lib/auth"

// This page reads the session before rendering so guests can be redirected.
export const instant = false

export default async function CustomerMyRentalsPage() {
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
          <h1 className="text-2xl font-semibold tracking-tight">My Rentals</h1>
          <p className="text-sm text-muted-foreground">
            Review the equipment bookings you have placed.
          </p>
        </header>

        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Your account role is{" "}
          <span className="font-semibold">{session.user.role}</span>. Only
          customer accounts can see their rentals here.
        </div>
      </section>
    )
  }

  return <MyRentals />
}
