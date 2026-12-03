
import type { ReactNode } from "react"
import Link from "next/link"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import {
  ArrowLeft,
  Boxes,
  CalendarDays,
  CircleDollarSign,
  MapPin,
  Tag,
  UserRound,
} from "lucide-react"

import { EquipmentCategoryIcon } from "@/components/equipment/EquipmentCategoryIcon"
import { EquipmentImage } from "@/components/equipment/EquipmentImage"
import { FavoriteButton } from "@/components/equipment/FavoriteButton"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { auth } from "@/lib/auth"
import { getEquipmentById, getWishlist } from "@/lib/fetch"
import { EQUIPMENT_STATUS_HINTS } from "@/lib/equipment-meta"
import {
  formatPrice,
  getCategoryShortLabel,
  getCategoryTone,
  getConditionLabel,
  getRentalUnit,
} from "@/lib/equipment-display"
import { cn } from "@/lib/utils"
import { RentalForm } from "./RentalForm"

type EquipmentDetailProps = {
  params: Promise<{ id: string }>
}

export async function EquipmentDetail({ params }: EquipmentDetailProps) {
  const { id } = await params

  const requestHeaders = await headers()
  const session = await auth.api
    .getSession({ headers: requestHeaders })
    .catch(() => null)

  if (!session?.user) {
    redirect("/sign-in")
  }

  const [equipment, wishlistItems] = await Promise.all([
    getEquipmentById(id).catch(() => null),
    getWishlist(session.user.email).catch(() => []),
  ])

  if (!equipment) {
    notFound()
  }

  const wishlistId = wishlistItems.find(
    (item) => item.equipmentId === equipment._id
  )?._id

  const role = (session.user as { role?: string }).role
  const isOwner = equipment.ownerEmail === session.user.email
  const canPreview = isOwner || role === "admin"

  if (equipment.status !== "approved" && !canPreview) {
    notFound()
  }

  const available =
    equipment.isAvailable && (equipment.availableQuantity ?? 0) > 0

  const rentalUnit = getRentalUnit(equipment.rentalType)

  const brandLine = [equipment.brand, equipment.model]
    .filter(Boolean)
    .join(" · ")

  const ownerName = equipment.ownerName?.trim() || "Rentora owner"

  const statusHint = EQUIPMENT_STATUS_HINTS[equipment.status]

  return (
    <div className="mx-auto max-w-7xl pb-16">
      <Link
        href="/equipment"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-[#5b8c35]"
      >
        <ArrowLeft className="size-4" />
        Back to equipment
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,0.85fr)] lg:gap-8">

        <Card className="relative gap-0 overflow-hidden rounded-3xl bg-white pt-0 pb-0 ring-1 ring-zinc-200/80 shadow-sm [--card-spacing:0px] lg:col-start-1 lg:row-start-1">
          <div className="relative aspect-[16/10] bg-zinc-100">
            <EquipmentImage
              src={equipment.image}
              alt={equipment.name}
            />

            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
              <FavoriteButton
                equipmentId={equipment._id}
                equipmentName={equipment.name}
                initialWishlistId={wishlistId}
              />

              <Badge
                className={cn(
                  "h-auto rounded-full border-0 px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur",
                  available ? "bg-emerald-500/95" : "bg-zinc-800/90"
                )}
              >
                {available ? "Available" : "Unavailable"}
              </Badge>
            </div>
          </div>
        </Card>

        <aside className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-start">
          <Card className="rounded-3xl bg-white ring-1 ring-zinc-200/80 shadow-sm [--card-spacing:--spacing(6)]">
            <CardContent>
              <div className="flex items-center justify-between gap-3">
                <Badge
                  className={cn(
                    "h-auto items-center gap-2 rounded-lg border-0 px-3 py-1.5 text-xs font-semibold",
                    getCategoryTone(equipment.category)
                  )}
                >
                  <EquipmentCategoryIcon category={equipment.category} />
                  {getCategoryShortLabel(equipment.category)}
                </Badge>

                <span className="text-xs text-zinc-400">
                  Rentora listing
                </span>
              </div>

              <h1 className="mt-5 text-2xl leading-tight font-bold tracking-tight text-zinc-900 sm:text-3xl">
                {equipment.name}
              </h1>

              {brandLine && (
                <p className="mt-2 text-sm text-zinc-500">
                  {brandLine}
                </p>
              )}

              <div className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
                <MapPin className="size-4 shrink-0 text-[#6da640]" />
                {equipment.location}
              </div>

              <Separator className="my-6 bg-zinc-100" />

              <RentalForm
                equipmentId={equipment._id.toString()}
                equipmentName={equipment.name}
                price={equipment.price}
                rentalType={equipment.rentalType}
                availableQuantity={available ? (equipment.availableQuantity ?? 0) : 0}
              />

              <div className="mt-6 border-t border-zinc-100 pt-5">
                <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  Listed by
                </p>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#edf5e7] text-sm font-bold text-[#5b8c35]">
                    {getInitials(ownerName)}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {ownerName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">
                      <UserRound className="size-3.5" />
                      Equipment owner
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {equipment.status !== "approved" && (
            <Card className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 ring-0 [--card-spacing:--spacing(4)]">
              <CardContent>
                <p className="text-sm font-semibold text-amber-800">
                  Preview only
                </p>
                <p className={cn("mt-1 text-xs leading-5", statusHint.className)}>
                  {statusHint.label}. This listing is not visible on the public
                  marketplace yet.
                </p>
              </CardContent>
            </Card>
          )}
        </aside>

        <Card className="rounded-3xl bg-white ring-1 ring-zinc-200/80 shadow-sm [--card-spacing:--spacing(7)] lg:col-start-1 lg:row-start-2">
          <CardContent>
            <div>
              <h2 className="text-lg font-bold text-zinc-900">
                About this equipment
              </h2>

              <p className="mt-3 text-sm leading-7 whitespace-pre-line text-zinc-600">
                {equipment.description ||
                  "The owner has not added a description yet."}
              </p>
            </div>

            <Separator className="my-7 bg-zinc-100" />

            <h2 className="text-lg font-bold text-zinc-900">
              Specifications
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Spec
                icon={<Tag />}
                label="Condition"
                value={getConditionLabel(equipment.condition)}
              />

              <Spec
                icon={<CalendarDays />}
                label="Rental type"
                value={`Per ${rentalUnit}`}
              />

              <Spec
                icon={<Boxes />}
                label="Available quantity"
                value={`${equipment.availableQuantity ?? 0} units`}
              />

              <Spec
                icon={<CircleDollarSign />}
                label="Rental price"
                value={`${formatPrice(equipment.price)} / ${rentalUnit}`}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl bg-white ring-1 ring-zinc-200/80 shadow-sm [--card-spacing:--spacing(7)] lg:col-start-1 lg:row-start-3">
          <CardContent>
            <h2 className="text-lg font-bold text-zinc-900">
              Rental terms
            </h2>

            <p className="mt-3 text-sm leading-7 whitespace-pre-line text-zinc-600">
              {equipment.terms ||
                "The owner has not added rental terms yet. Please confirm pickup, return and deposit details before booking."}
            </p>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}

function Spec({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <Card
      size="sm"
      className="flex-row items-start gap-3 rounded-2xl bg-[#fafaf8] ring-1 ring-zinc-100 [--card-spacing:--spacing(4)]"
    >
      <CardContent className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#edf5e7] text-[#5b8c35] [&_svg]:size-4">
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium text-zinc-400">
            {label}
          </p>
          <p className="mt-1 text-sm font-semibold text-zinc-800">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

function getInitials(value: string) {
  return (
    value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "R"
  )
}
