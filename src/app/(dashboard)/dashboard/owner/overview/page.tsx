"use client"

import Link from "next/link"
import { StoreIcon } from "lucide-react"

import { OwnerOverview } from "@/components/Dashboard/owner/OwnerOverview"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"

export default function OwnerOverviewPage() {
  const { data: session, isPending } = useSession()

  if (isPending) {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-xl" />
          ))}
        </div>
      </section>
    )
  }

  if (!session) {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            A quick summary of your revenue and listings.
          </p>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/30 p-10 text-center">
          <StoreIcon className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            You need to sign in with an owner account to see the overview.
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

  if (session.user.role !== "owner") {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            A quick summary of your revenue and listings.
          </p>
        </header>

        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Your account role is{" "}
          <span className="font-semibold">{session.user.role}</span>. Only owner
          accounts can see the overview.
        </div>
      </section>
    )
  }

  return <OwnerOverview />
}
