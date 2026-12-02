"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  ClipboardListIcon,
  ExternalLinkIcon,
  Loader2Icon,
  MapPinIcon,
  MessageSquareTextIcon,
  PhoneIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  changeOwnerRentalStatusAction,
  getOwnerRentalsAction,
} from "@/lib/action"
import { BOOKING_META, PAYMENT_META } from "@/lib/rental-meta"
import type { OwnerRental, OwnerRentalStatus } from "@/lib/fetch"

const HEAD_CELL = "h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase"

const OWNER_STATUSES: OwnerRentalStatus[] = ["confirmed", "completed", "cancelled"]

function formatDate(value: string) {
  if (!value) {
    return "—"
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "C"
  )
}

export function MyEquipmentRentals() {
  const [rentals, setRentals] = useState<OwnerRental[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getOwnerRentalsAction()
    if (result.success) {
      setRentals(result.data)
    } else {
      setError(result.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getOwnerRentalsAction().then((result) => {
      if (cancelled) {
        return
      }

      if (result.success) {
        setRentals(result.data)
      } else {
        setError(result.message)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleStatusChange(rental: OwnerRental, status: OwnerRentalStatus) {
    if (savingId) {
      return
    }

    setSavingId(rental._id)
    const result = await changeOwnerRentalStatusAction(rental._id, status)
    setSavingId(null)

    if (!result.success) {
      toast.error(result.message)
      return
    }

    setRentals((current) =>
      current.map((item) => (item._id === rental._id ? { ...item, ...result.data } : item))
    )
    toast.success(`Booking marked as ${BOOKING_META[status].label.toLowerCase()}.`)
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          My Equipment Rentals
        </h1>
        <p className="text-sm text-muted-foreground">
          Every booking placed for the equipment you own.
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex items-center gap-2 border-b px-5 py-4">
          <h2 className="text-sm font-semibold">All Rentals</h2>
          {!loading && !error ? (
            <Badge variant="secondary" className="rounded-full">
              {rentals.length}
            </Badge>
          ) : null}
        </div>

        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : rentals.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[1120px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className={`${HEAD_CELL} w-[24%] pl-5`}>
                    Customer Information
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[14%]`}>
                    Equipment Information
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[15%]`}>
                    Rental Duration
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[8%] text-center`}>
                    Required Quantity
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[10%] text-right`}>
                    Booking Amount
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[8%] text-center`}>
                    Payment Status
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[8%] text-center`}>
                    Booking Status
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[13%] pr-5 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rentals.map((rental) => {
                  const payment =
                    PAYMENT_META[rental.paymentStatus] ?? PAYMENT_META.pending
                  const booking =
                    BOOKING_META[rental.rentalStatus] ?? BOOKING_META.pending

                  return (
                    <TableRow key={rental._id} className="align-top">
                      <TableCell className="pl-5">
                        <div className="flex items-start gap-3 py-1">
                          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#80bd50]/15 text-xs font-semibold text-[#5b8c35]">
                            {getInitials(rental.customerName)}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <div>
                              <p className="truncate text-sm font-medium">
                                {rental.customerName || "Customer"}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {rental.customerEmail || "—"}
                              </p>
                            </div>
                            <p
                              className="flex items-start gap-1.5 text-xs text-muted-foreground"
                              title={rental.phone || undefined}
                            >
                              <PhoneIcon className="mt-0.5 size-3.5 shrink-0" />
                              <span className="truncate">
                                {rental.phone || "No phone provided"}
                              </span>
                            </p>
                            <p
                              className="flex items-start gap-1.5 text-xs text-muted-foreground"
                              title={rental.address || undefined}
                            >
                              <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                              <span className="line-clamp-2">
                                {rental.address || "No address provided"}
                              </span>
                            </p>
                            <p
                              className="flex items-start gap-1.5 text-xs text-muted-foreground"
                              title={rental.instructions || undefined}
                            >
                              <MessageSquareTextIcon className="mt-0.5 size-3.5 shrink-0" />
                              <span className="line-clamp-2">
                                {rental.instructions || "No special instructions"}
                              </span>
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <p className="truncate text-sm font-medium">
                          {rental.equipmentName || "Equipment"}
                        </p>
                        {rental.equipmentId ? (
                          <Link
                            href={`/equipment/${rental.equipmentId}`}
                            className="inline-flex items-center gap-1 text-xs text-[#5b8c35] hover:underline"
                          >
                            View equipment
                            <ExternalLinkIcon className="size-3" />
                          </Link>
                        ) : null}
                      </TableCell>

                      <TableCell>
                        <p className="text-sm">
                          {formatDate(rental.startDate)} →{" "}
                          {formatDate(rental.endDate)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {rental.days} {rental.days === 1 ? "day" : "days"}
                        </p>
                      </TableCell>

                      <TableCell className="text-center text-sm tabular-nums">
                        {rental.quantity}
                      </TableCell>

                      <TableCell className="text-right text-sm font-medium tabular-nums">
                        ${Number(rental.totalPrice).toFixed(2)}
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge variant="outline" className={payment.badgeClassName}>
                          {payment.label}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge variant="outline" className={booking.badgeClassName}>
                          {booking.label}
                        </Badge>
                      </TableCell>

                      <TableCell className="pr-5 text-right">
                        <BookingStatusMenu
                          rental={rental}
                          saving={savingId === rental._id}
                          disabled={Boolean(savingId)}
                          onChange={handleStatusChange}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </section>
  )
}

function BookingStatusMenu({
  rental,
  saving,
  disabled,
  onChange,
}: {
  rental: OwnerRental
  saving: boolean
  disabled: boolean
  onChange: (rental: OwnerRental, status: OwnerRentalStatus) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        aria-label={`Change booking status for ${rental.equipmentName}`}
        className="inline-flex h-8 items-center gap-1.5 rounded-none border border-input bg-background px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
      >
        {saving ? (
          <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
        ) : (
          <span>Update Status</span>
        )}
        <ChevronDownIcon className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Mark booking as</DropdownMenuLabel>
          {OWNER_STATUSES.map((status) => {
            const meta = BOOKING_META[status]
            const isCurrent = status === rental.rentalStatus

            return (
              <DropdownMenuItem
                key={status}
                disabled={isCurrent}
                onClick={() => onChange(rental, status)}
                className={
                  status === "cancelled"
                    ? "text-destructive focus:bg-destructive/10 focus:text-destructive"
                    : undefined
                }
              >
                {meta.label}
                {isCurrent ? <CheckIcon className="ml-auto size-4" /> : null}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function TableSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="hidden h-4 w-28 sm:block" />
          <Skeleton className="hidden h-5 w-24 md:block" />
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <ClipboardListIcon className="size-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No rentals yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Bookings placed for your equipment will appear here.
        </p>
      </div>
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
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <TriangleAlertIcon className="size-6 text-destructive" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">Could not load your rentals</p>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
        <RefreshCwIcon className="size-4" />
        Try again
      </Button>
    </div>
  )
}
