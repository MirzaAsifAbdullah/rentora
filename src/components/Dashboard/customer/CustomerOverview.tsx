"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  BanknoteIcon,
  ClipboardListIcon,
  HeartIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getCustomerRentalsAction, getWishlistAction } from "@/lib/action"

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export function CustomerOverview() {
  const [wishlistCount, setWishlistCount] = useState<number | null>(null)
  const [purchaseCount, setPurchaseCount] = useState<number | null>(null)
  const [totalSpent, setTotalSpent] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    const [wishlistResult, rentalsResult] = await Promise.all([
      getWishlistAction(),
      getCustomerRentalsAction(),
    ])

    if (!wishlistResult.success) {
      setError(wishlistResult.message)
      setLoading(false)
      return
    }

    if (!rentalsResult.success) {
      setError(rentalsResult.message)
      setLoading(false)
      return
    }

    setWishlistCount(wishlistResult.data.length)
    setPurchaseCount(rentalsResult.data.length)
    setTotalSpent(
      rentalsResult.data
        .filter((item) => item.paymentStatus === "paid")
        .reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0)
    )
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    Promise.all([getWishlistAction(), getCustomerRentalsAction()]).then(
      ([wishlistResult, rentalsResult]) => {
        if (cancelled) {
          return
        }

        if (!wishlistResult.success) {
          setError(wishlistResult.message)
          setLoading(false)
          return
        }

        if (!rentalsResult.success) {
          setError(rentalsResult.message)
          setLoading(false)
          return
        }

        setWishlistCount(wishlistResult.data.length)
        setPurchaseCount(rentalsResult.data.length)
        setTotalSpent(
          rentalsResult.data
            .filter((item) => item.paymentStatus === "paid")
            .reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0)
        )
        setLoading(false)
      }
    )

    return () => {
      cancelled = true
    }
  }, [])

  const cards = [
    {
      key: "purchases",
      label: "Total Purchases",
      value:
        purchaseCount === null
          ? "—"
          : purchaseCount.toLocaleString("en-US"),
      caption:
        purchaseCount === null
          ? "Bookings you have placed"
          : `${purchaseCount} booking${purchaseCount === 1 ? "" : "s"} placed`,
      href: "/dashboard/customer/my-rentals",
      icon: ClipboardListIcon,
      tileClassName:
        "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
      cardClassName: "border-emerald-500/30",
      accentClassName: "bg-emerald-500",
    },
    {
      key: "spent",
      label: "Total Spent",
      value: totalSpent === null ? "—" : moneyFormatter.format(totalSpent),
      caption: "Across all your paid rentals",
      href: "/dashboard/customer/my-rentals",
      icon: BanknoteIcon,
      tileClassName:
        "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
      cardClassName: "border-amber-500/40",
      accentClassName: "bg-amber-500",
    },
    {
      key: "wishlist",
      label: "Total Wishlist",
      value:
        wishlistCount === null ? "—" : wishlistCount.toLocaleString("en-US"),
      caption:
        wishlistCount === null
          ? "Items saved for later"
          : `${wishlistCount} item${wishlistCount === 1 ? "" : "s"} saved`,
      href: "/dashboard/customer/favorites",
      icon: HeartIcon,
      tileClassName:
        "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
      cardClassName: "border-rose-500/30",
      accentClassName: "bg-rose-500",
    },
  ] as const

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Customer Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            A quick look at your rentals and saved items.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 rounded-none px-3"
          onClick={load}
          disabled={loading}
        >
          <RefreshCwIcon className={cn("size-4", loading && "animate-spin")} />
          Refresh
        </Button>
      </header>

      {loading && wishlistCount === null && purchaseCount === null ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="size-10 rounded-lg" />
              </div>
              <Skeleton className="mt-4 h-8 w-24" />
              <Skeleton className="mt-2 h-3.5 w-36" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.key}
              className={cn(
                "relative overflow-hidden rounded-xl border bg-card p-5 shadow-sm",
                card.cardClassName
              )}
            >
              <div
                className={cn(
                  "absolute inset-x-0 top-0 h-1",
                  card.accentClassName
                )}
              />

              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </p>
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    card.tileClassName
                  )}
                >
                  <card.icon className="size-5" />
                </div>
              </div>

              <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{card.caption}</p>

              <Link
                href={card.href}
                className="mt-4 inline-flex text-xs font-medium text-[#5b8c35] hover:underline"
              >
                View details
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/30 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <TriangleAlertIcon className="size-6 text-destructive" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">Could not load the overview</p>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
        <RefreshCwIcon className="size-4" />
        Try again
      </Button>
    </div>
  )
}
