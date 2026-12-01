"use client"

import { useCallback, useEffect, useState } from "react"
import {
  BanknoteIcon,
  RefreshCwIcon,
  StoreIcon,
  TriangleAlertIcon,
  TrendingUpIcon,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getOwnerStatsAction } from "@/lib/action"
import type { OwnerStats } from "@/lib/fetch"

const CARDS = [
  {
    key: "today",
    label: "Revenue Today",
    icon: BanknoteIcon,
    tileClassName: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    cardClassName: "border-amber-500/40",
    accentClassName: "bg-amber-500",
  },
  {
    key: "allTime",
    label: "Revenue All Time",
    icon: TrendingUpIcon,
    tileClassName: "bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    cardClassName: "border-violet-500/40",
    accentClassName: "bg-violet-500",
  },
  {
    key: "posts",
    label: "Live & Pending Posts",
    icon: StoreIcon,
    tileClassName: "bg-[#80bd50]/15 text-[#5b8c35] dark:text-[#9ed477]",
    cardClassName: "border-[#80bd50]/40",
    accentClassName: "bg-[#80bd50]",
  },
] as const

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export function OwnerOverview() {
  const [stats, setStats] = useState<OwnerStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getOwnerStatsAction()

    if (result.success) {
      setStats(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getOwnerStatsAction().then((result) => {
      if (cancelled) {
        return
      }

      if (result.success) {
        setStats(result.data)
      } else {
        setError(result.message)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const values: Record<(typeof CARDS)[number]["key"], string> = {
    today: stats ? moneyFormatter.format(stats.todayAmount) : "$0.00",
    allTime: stats ? moneyFormatter.format(stats.allTimeAmount) : "$0.00",
    posts: stats ? `${stats.liveCount} live` : "0 live",
  }

  const captions: Record<(typeof CARDS)[number]["key"], string> = {
    today: stats
      ? `${stats.todayCount.toLocaleString("en-US")} paid booking${stats.todayCount === 1 ? "" : "s"} today`
      : "paid bookings received today",
    allTime: stats
      ? `${stats.allTimeCount.toLocaleString("en-US")} paid booking${stats.allTimeCount === 1 ? "" : "s"}`
      : "paid bookings received ever",
    posts: "listings on the marketplace",
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            A quick summary of your revenue and listings.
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

      {loading && !stats ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="size-10 rounded-lg" />
              </div>
              <Skeleton className="mt-4 h-8 w-28" />
              <Skeleton className="mt-2 h-3.5 w-36" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          {CARDS.map((card) => (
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

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {values[card.key]}
                </p>
                {card.key === "posts" && stats ? (
                  <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-300">
                    {stats.pendingCount} pending
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {captions[card.key]}
              </p>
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
