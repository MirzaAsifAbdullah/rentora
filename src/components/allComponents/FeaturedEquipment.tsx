import Link from "next/link"
import { connection } from "next/server"
import { headers } from "next/headers"
import { ArrowRightIcon, PackageSearchIcon, RefreshCwIcon } from "lucide-react"
import { cn } from "cn"

import { EquipmentCard } from "@/components/equipment/EquipmentCard"
import { EquipmentCardSkeleton } from "@/components/equipment/EquipmentSkeletons"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { auth } from "@/lib/auth"
import { getFeaturedEquipment, getWishlist } from "@/lib/fetch"

const FEATURED_LIMIT = 6

export async function FeaturedEquipment() {
  /*
   * Opt this subtree out of the prerender pass: the session lookup below runs
   * Better Auth, which stamps Date.now()/new Date() while it signs cookies and
   * JWTs. Without this, `cacheComponents` fails the prerender with
   * "unstable value while prerendering" even though headers() is read first.
   * The static shell still renders; this block streams in per request.
   */
  await connection()

  const requestHeaders = await headers()

  const [itemsResult, sessionResult] = await Promise.allSettled([
    getFeaturedEquipment(FEATURED_LIMIT),
    auth.api.getSession({ headers: requestHeaders }),
  ])

  if (itemsResult.status === "rejected") {
    return (
      <SectionShell>
        <SectionHeader />
        <StateCard
          icon={<RefreshCwIcon className="size-6" />}
          iconClassName="bg-rose-50 text-rose-500"
          borderClassName="border-rose-200"
          title="Featured equipment is unavailable"
          description="The marketplace service is not responding right now. Browse the full catalogue or try again shortly."
        >
          <Button
            nativeButton={false}
            render={<Link href="/equipment" />}
            size="lg"
            className="mt-5 h-10 gap-2 rounded-full bg-[#2b2118] px-5 text-[12px] font-semibold text-white hover:bg-[#80bd50]"
          >
            Browse all equipment
            <ArrowRightIcon className="size-3.5" />
          </Button>
        </StateCard>
      </SectionShell>
    )
  }

  const items = itemsResult.value
  const session =
    sessionResult.status === "fulfilled" ? sessionResult.value : null

  if (items.length === 0) {
    return (
      <SectionShell>
        <SectionHeader />
        <StateCard
          icon={<PackageSearchIcon className="size-6" />}
          iconClassName="bg-[#eef6e6] text-[#6da640]"
          title="Approved listings are on the way"
          description="Equipment appears here as soon as an owner publishes it and an admin approves it."
        >
          <Button
            nativeButton={false}
            render={<Link href="/equipment" />}
            variant="outline"
            size="lg"
            className="mt-5 h-10 gap-2 rounded-full border-zinc-200 bg-white px-5 text-[12px] font-semibold text-zinc-700 hover:border-[#80bd50] hover:bg-white hover:text-[#4f7d2a]"
          >
            Browse all equipment
            <ArrowRightIcon className="size-3.5" />
          </Button>
        </StateCard>
      </SectionShell>
    )
  }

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

  return (
    <SectionShell>
      <SectionHeader />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((equipment) => (
          <EquipmentCard
            key={equipment._id}
            equipment={equipment}
            isSignedIn={Boolean(session?.user)}
            wishlistId={wishlistIds.get(equipment._id)}
          />
        ))}
      </div>
    </SectionShell>
  )
}

export function FeaturedEquipmentSkeleton() {
  return (
    <SectionShell>
      <SectionHeader />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: FEATURED_LIMIT }).map((_, index) => (
          <EquipmentCardSkeleton key={index} />
        ))}
      </div>
    </SectionShell>
  )
}

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  )
}

function SectionHeader() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6da640] uppercase">
          Handpicked for you
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-zinc-900 sm:text-4xl">
          Featured Equipment
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-500">
          Six approved listings, ready to book for your next project.
        </p>
      </div>

      <Button
        nativeButton={false}
        render={<Link href="/equipment" />}
        variant="outline"
        size="lg"
        className="h-10 gap-2 rounded-full border-zinc-200 bg-white px-5 text-[12px] font-semibold text-zinc-700 hover:border-[#80bd50] hover:bg-white hover:text-[#4f7d2a]"
      >
        Browse all equipment
        <ArrowRightIcon className="size-3.5" />
      </Button>
    </div>
  )
}

function StateCard({
  icon,
  iconClassName,
  borderClassName,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  iconClassName?: string
  borderClassName?: string
  title: string
  description: string
  children?: React.ReactNode
}) {
  return (
    <Card
      className={cn(
        "mt-10 items-center rounded-2xl border border-dashed bg-white py-16 text-center ring-0 [--card-spacing:0px]",
        borderClassName ?? "border-zinc-300"
      )}
    >
      <CardContent className="flex flex-col items-center px-6">
        <div
          className={cn(
            "flex size-14 items-center justify-center rounded-full",
            iconClassName
          )}
        >
          {icon}
        </div>
        <h3 className="mt-4 text-base font-semibold text-zinc-900">{title}</h3>
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-zinc-500">
          {description}
        </p>
        {children}
      </CardContent>
    </Card>
  )
}
