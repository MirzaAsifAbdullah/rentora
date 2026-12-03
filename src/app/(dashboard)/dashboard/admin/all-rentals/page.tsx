"use client"

import Link from "next/link"
import { ShieldCheckIcon } from "lucide-react"

import { AllRentalsManager } from "@/components/Dashboard/admin/AllRentalsManager"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"

export default function AdminAllRentalsPage() {
  const { data: session, isPending } = useSession()

  if (isPending) {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </section>
    )
  }

  if (!session) {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">All Rentals</h1>
          <p className="text-sm text-muted-foreground">
            Monitor every rental across the platform.
          </p>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/30 p-10 text-center">
          <ShieldCheckIcon className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            You need to sign in with an admin account to monitor rentals.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/sign-in" />}
            className="h-10 rounded-none bg-[#80bd50] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6da640]"
          >
            Go to sign in
          </Button>
        </div>
      </section>
    )
  }

  if (session.user.role !== "admin") {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">All Rentals</h1>
          <p className="text-sm text-muted-foreground">
            Monitor every rental across the platform.
          </p>
        </header>

        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Your account role is{" "}
          <span className="font-semibold">{session.user.role}</span>. Only admin
          accounts can monitor rentals.
        </div>
      </section>
    )
  }

  return <AllRentalsManager />
}
