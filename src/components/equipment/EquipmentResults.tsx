import Link from "next/link"
import { connection } from "next/server"
import { headers } from "next/headers"
import { PackageSearchIcon, RefreshCwIcon, SearchXIcon } from "lucide-react"

import { EquipmentCard } from "@/components/equipment/EquipmentCard"
import { EquipmentPagination } from "@/components/equipment/EquipmentPagination"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { auth } from "@/lib/auth"
import {
  buildEquipmentSearchParams,
  countActiveFilters,
  getEquipmentList,
  getWishlist,
  type EquipmentFilters,
} from "@/lib/fetch"
type EquipmentResultsProps = {
  filters: EquipmentFilters
}

export async function EquipmentResults({ filters }: EquipmentResultsProps) {
  // Opt out of the prerender pass: Better Auth's session lookup stamps
  // Date.now()/new Date() while signing, which cacheComponents rejects as an
  // unstable value. This subtree streams per request instead.
  await connection()

  const requestHeaders = await headers()

  const [listResult, sessionResult] = await Promise.allSettled([
    getEquipmentList(filters),
    auth.api.getSession({ headers: requestHeaders }),
  ])

  // A failed session lookup only downgrades the links, it never hides a listing.
  if (listResult.status === "rejected") {
    return <EquipmentErrorState filters={filters} />
  }

  const result = listResult.value
  const session = sessionResult.status === "fulfilled" ? sessionResult.value : null

  if (result.items.length === 0) {
    return <EquipmentEmptyState hasFilters={countActiveFilters(filters) > 0} />
  }

  // One lookup gives every card its saved state, so the hearts never need a request each.
  // Only customers own a wishlist, so other roles skip the request entirely.
  const canWishlist = session?.user?.role === "customer"

  const wishlistToken = canWishlist
    ? await auth.api
        .getToken({ headers: requestHeaders })
        .then((result) => result?.token ?? null)
        .catch(() => null)
    : null

  const wishlistItems =
    canWishlist && session?.user?.email
      ? await getWishlist(session.user.email, wishlistToken).catch(() => [])
      : []

  const wishlistIds = new Map(
    wishlistItems.map((item) => [item.equipmentId, item._id])
  )

  const start = (result.page - 1) * result.limit + 1
  const end = Math.min(result.page * result.limit, result.total)

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-[12px] text-zinc-500">
          Showing{" "}
          <span className="font-semibold text-zinc-800">
            {start}–{end}
          </span>{" "}
          of <span className="font-semibold text-zinc-800">{result.total}</span>{" "}
          equipment
        </p>

        <p className="hidden text-[11px] font-medium tracking-wide text-zinc-400 uppercase sm:block">
          Page {result.page} of {result.totalPages}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {result.items.map((equipment) => (
          <EquipmentCard
            key={equipment._id}
            equipment={equipment}
            isSignedIn={Boolean(session?.user)}
            wishlistId={wishlistIds.get(equipment._id)}
          />
        ))}
      </div>

      <EquipmentPagination
        filters={filters}
        page={result.page}
        totalPages={result.totalPages}
      />
    </div>
  )
}

function EquipmentEmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <Card className="items-center rounded-2xl border border-dashed border-zinc-300 bg-white py-20 text-center ring-0 [--card-spacing:0px]">
      <CardContent className="flex flex-col items-center px-6">
        <div className="flex size-14 items-center justify-center rounded-full bg-[#eef6e6] text-[#6da640]">
          <SearchXIcon className="size-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-zinc-900">
          {hasFilters ? "No equipment matches your filters" : "No equipment yet"}
        </h2>
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-zinc-500">
          {hasFilters
            ? "Try a different category, location or price range, or clear the filters to see everything."
            : "Approved listings will appear here as soon as owners publish them."}
        </p>

        {hasFilters ? (
          <Button
            nativeButton={false}
            render={<Link href="/equipment" />}
            size="lg"
            className="mt-5 h-10 gap-2 rounded-full bg-[#2b2118] px-5 text-[12px] font-semibold text-white hover:bg-[#80bd50]"
          >
            <RefreshCwIcon className="size-3.5" />
            Clear all filters
          </Button>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href="/" />}
            variant="outline"
            size="lg"
            className="mt-5 h-10 gap-2 rounded-full border-zinc-200 bg-white px-5 text-[12px] font-semibold text-zinc-700 hover:border-[#80bd50] hover:bg-white hover:text-[#4f7d2a]"
          >
            <PackageSearchIcon className="size-3.5" />
            Back to home
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

function EquipmentErrorState({ filters }: { filters: EquipmentFilters }) {
  return (
    <Card className="items-center rounded-2xl border border-dashed border-rose-200 bg-white py-20 text-center ring-0 [--card-spacing:0px]">
      <CardContent className="flex flex-col items-center px-6">
        <div className="flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-500">
          <RefreshCwIcon className="size-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-zinc-900">
          Could not load equipment
        </h2>
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-zinc-500">
          The marketplace service is not responding right now. Make sure the
          Express API is running, then try again.
        </p>
        <Button
          nativeButton={false}
          render={<Link href={retryHref(filters)} />}
          size="lg"
          className="mt-5 h-10 gap-2 rounded-full bg-[#2b2118] px-5 text-[12px] font-semibold text-white hover:bg-[#80bd50]"
        >
          <RefreshCwIcon className="size-3.5" />
          Try again
        </Button>
      </CardContent>
    </Card>
  )
}

function retryHref(filters: EquipmentFilters) {
  const query = buildEquipmentSearchParams(filters).toString()

  return query ? `/equipment?${query}` : "/equipment"
}
