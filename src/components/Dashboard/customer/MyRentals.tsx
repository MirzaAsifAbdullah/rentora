"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  ClipboardListIcon,
  ExternalLinkIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getCustomerRentalsAction } from "@/lib/action"
import { BOOKING_META, PAYMENT_META } from "@/lib/rental-meta"
import type { CustomerRental } from "@/lib/fetch"

const HEAD_CELL =
  "h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase"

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

function formatAmount(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency || "usd").toUpperCase(),
    }).format(value)
  } catch {
    return `$${value.toFixed(2)}`
  }
}

export function MyRentals() {
  const [rentals, setRentals] = useState<CustomerRental[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getCustomerRentalsAction()

    if (result.success) {
      setRentals(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getCustomerRentalsAction().then((result) => {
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

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">My Rentals</h1>
        <p className="text-sm text-muted-foreground">
          Every booking you have placed on Rentora.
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
            <Table className="min-w-[960px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className={`${HEAD_CELL} w-[24%] pl-5`}>
                    Equipment Name
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[14%]`}>
                    Rental Start Date
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[14%]`}>
                    Rental End Date
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[14%]`}>
                    Booking Date
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[12%] text-right`}>
                    Total Amount
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[11%] text-center`}>
                    Payment Status
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[11%] pr-5 text-center`}>
                    Booking Status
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
                    <TableRow key={rental._id}>
                      <TableCell className="pl-5">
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

                      <TableCell className="text-sm">
                        {formatDate(rental.startDate)}
                      </TableCell>

                      <TableCell className="text-sm">
                        {formatDate(rental.endDate)}
                      </TableCell>

                      <TableCell className="text-sm">
                        {formatDate(rental.createdAt ?? "")}
                      </TableCell>

                      <TableCell className="text-right text-sm font-medium tabular-nums">
                        {formatAmount(rental.totalPrice, rental.currency)}
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge variant="outline" className={payment.badgeClassName}>
                          {payment.label}
                        </Badge>
                      </TableCell>

                      <TableCell className="pr-5 text-center">
                        <Badge variant="outline" className={booking.badgeClassName}>
                          {booking.label}
                        </Badge>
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

function TableSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="hidden h-4 w-24 md:block" />
          <Skeleton className="hidden h-5 w-20 md:block" />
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
          Bookings you place will appear here.
        </p>
      </div>
      <Button
        nativeButton={false}
        render={<Link href="/equipment" />}
        variant="outline"
        size="sm"
        className="mt-1 gap-2"
      >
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
