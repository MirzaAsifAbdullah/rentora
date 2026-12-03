"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  HeartIcon,
  RefreshCwIcon,
  SearchIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { EquipmentCard } from "@/components/equipment/EquipmentCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getWishlistAction } from "@/lib/action"
import type { WishlistItem } from "@/lib/fetch"

export function WishlistManager() {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getWishlistAction()

    if (result.success) {
      setItems(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getWishlistAction().then((result) => {
      if (cancelled) {
        return
      }

      if (result.success) {
        setItems(result.data)
      } else {
        setError(result.message)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  function handleRemoved(removedId: string) {
    setItems((current) => current.filter((item) => item._id !== removedId))
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">My Wishlist</h1>
          <p className="text-sm text-muted-foreground">
            Equipment you saved to rent later.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/equipment" />}
          variant="outline"
          className="h-10 gap-2"
        >
          <SearchIcon className="size-4" />
          Browse equipment
        </Button>
      </header>

      {loading ? (
        <WishlistSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Saved equipment</h2>
            <Badge variant="secondary" className="rounded-full">
              {items.length}
            </Badge>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <EquipmentCard
                key={item._id}
                equipment={item.equipment}
                isSignedIn
                wishlistId={item._id}
                onWishlistRemoved={() => handleRemoved(item._id)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

function WishlistSkeleton() {
  return (
    <div>
      <Skeleton className="h-4 w-36" />

      <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-3 p-4">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-500">
        <HeartIcon className="size-6" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-zinc-900">
        Your wishlist is empty
      </h2>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-zinc-500">
        Tap the heart on any equipment to save it here for later.
      </p>
      <Button
        nativeButton={false}
        render={<Link href="/equipment" />}
        className="mt-5 h-10 gap-2 rounded-full bg-[#2b2118] px-5 text-[12px] font-semibold text-white transition-colors hover:bg-[#80bd50]"
      >
        <SearchIcon className="size-3.5" />
        Browse equipment
      </Button>
    </div>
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-rose-200 bg-white px-6 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-500">
        <TriangleAlertIcon className="size-6" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-zinc-900">
        Could not load your wishlist
      </h2>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-zinc-500">
        {message}
      </p>
      <Button
        variant="outline"
        className="mt-5 h-10 gap-2 rounded-full px-5"
        onClick={onRetry}
      >
        <RefreshCwIcon className="size-4" />
        Try again
      </Button>
    </div>
  )
}
