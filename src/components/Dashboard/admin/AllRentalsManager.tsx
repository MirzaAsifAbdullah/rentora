"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  EyeIcon,
  Loader2Icon,
  RefreshCwIcon,
  ScrollTextIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { changeRentalStatusAction, getAllRentalsAdminAction } from "@/lib/action"
import type {
  AdminRental,
  RentalBookingStatus,
  RentalPaymentStatus,
} from "@/lib/fetch"

/* Payment badges. The webhook is the only thing that writes this field. */
const PAYMENT_META: Record<
  RentalPaymentStatus,
  { label: string; badgeClassName: string }
> = {
  paid: {
    label: "Paid",
    badgeClassName: "border-[#80bd50]/50 bg-[#80bd50]/10 text-[#5b8c35]",
  },
  failed: {
    label: "Failed",
    badgeClassName:
      "border-destructive/40 bg-destructive/10 font-semibold text-destructive",
  },
  cancelled: {
    label: "Cancelled",
    badgeClassName:
      "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  pending: {
    label: "Pending",
    badgeClassName: "text-muted-foreground",
  },
}

const BOOKING_META: Record<
  RentalBookingStatus,
  { label: string; badgeClassName: string }
> = {
  pending: {
    label: "Pending",
    badgeClassName:
      "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  needs_review: {
    label: "Needs Review",
    badgeClassName: "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300",
  },
  confirmed: {
    label: "Confirmed",
    badgeClassName: "border-[#80bd50]/50 bg-[#80bd50]/10 text-[#5b8c35]",
  },
  active: {
    label: "Active",
    badgeClassName:
      "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300",
  },
  completed: {
    label: "Completed",
    badgeClassName:
      "border-teal-500/40 bg-teal-500/10 text-teal-600 dark:text-teal-300",
  },
  cancelled: {
    label: "Cancelled",
    badgeClassName:
      "border-destructive/40 bg-destructive/10 font-semibold text-destructive",
  },
}

/** Statuses the dropdown offers. `needs_review` is only ever shown, an admin resolves it by picking another status. */
const MANAGEABLE_STATUSES: RentalBookingStatus[] = [
  "pending",
  "confirmed",
  "active",
  "completed",
  "cancelled",
]

export function AllRentalsManager() {
  const [rentals, setRentals] = useState<AdminRental[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [viewing, setViewing] = useState<AdminRental | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getAllRentalsAdminAction()

    if (result.success) {
      setRentals(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getAllRentalsAdminAction().then((result) => {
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

  async function handleStatusChange(item: AdminRental, status: RentalBookingStatus) {
    if (busyId || status === item.rentalStatus) {
      return
    }

    setBusyId(item._id)

    const result = await changeRentalStatusAction(item._id, status)

    if (result.success) {
      setRentals((current) =>
        current.map((rental) =>
          rental._id === item._id ? result.data : rental
        )
      )
      setViewing((current) =>
        current && current._id === item._id ? result.data : current
      )
      toast.success(
        `Booking is now ${BOOKING_META[status].label.toLowerCase()}.`
      )
    } else {
      toast.error(result.message)
    }

    setBusyId(null)
  }

  const needsReviewCount = rentals.filter(
    (rental) => rental.rentalStatus === "needs_review"
  ).length

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">All Rentals</h1>
        <p className="text-sm text-muted-foreground">
          Every booking on the platform in one table. Move bookings through
          their status and keep an eye on anything flagged for review.
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold">Bookings</h2>
            {!loading && !error ? (
              <>
                <Badge variant="secondary" className="rounded-full">
                  {rentals.length}
                </Badge>
                {needsReviewCount > 0 ? (
                  <Badge
                    variant="outline"
                    className="rounded-full border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300"
                  >
                    {needsReviewCount} need review
                  </Badge>
                ) : null}
              </>
            ) : null}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-none px-3"
            onClick={load}
            disabled={loading}
          >
            <RefreshCwIcon
              className={cn("size-4", loading && "animate-spin")}
            />
            Refresh
          </Button>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : rentals.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[1100px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="h-12 pl-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Customer
                  </TableHead>
                  <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Owner
                  </TableHead>
                  <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Equipment
                  </TableHead>
                  <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Rental Duration
                  </TableHead>
                  <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Booking Amount
                  </TableHead>
                  <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Payment
                  </TableHead>
                  <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Booking
                  </TableHead>
                  <TableHead className="h-12 pr-5 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rentals.map((rental) => {
                  const payment =
                    PAYMENT_META[rental.paymentStatus] ?? PAYMENT_META.pending
                  const booking =
                    BOOKING_META[rental.rentalStatus] ?? BOOKING_META.pending
                  const busy = busyId === rental._id

                  return (
                    <TableRow key={rental._id} className="h-20">
                      <TableCell className="pl-5">
                        <PersonCell
                          name={rental.customerName}
                          email={rental.customerEmail}
                          image={rental.customerImage}
                        />
                      </TableCell>

                      <TableCell>
                        <PersonCell
                          name={rental.ownerName}
                          email={rental.ownerEmail}
                          image={rental.ownerImage}
                        />
                      </TableCell>

                      <TableCell>
                        <p className="max-w-[180px] truncate text-sm font-medium">
                          {rental.equipmentName || "Removed equipment"}
                        </p>
                      </TableCell>

                      <TableCell>
                        <p className="text-sm">
                          {formatDateRange(rental.startDate, rental.endDate)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {rental.days} day(s) · {rental.quantity} unit(s)
                        </p>
                      </TableCell>

                      <TableCell className="text-sm font-medium tabular-nums">
                        <p>{formatAmount(rental.totalPrice, rental.currency)}</p>
                        <p className="text-xs font-normal text-muted-foreground">
                          {formatAmount(rental.unitPrice, rental.currency)} per
                          unit
                        </p>
                      </TableCell>

                      <TableCell>
                        <Badge variant="outline" className={payment.badgeClassName}>
                          {payment.label}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge variant="outline" className={booking.badgeClassName}>
                          {booking.label}
                        </Badge>
                      </TableCell>

                      <TableCell className="pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-8 rounded-none text-muted-foreground hover:text-foreground"
                            disabled={busy}
                            onClick={() => setViewing(rental)}
                            aria-label={`View booking for ${rental.equipmentName}`}
                            title="Booking details"
                          >
                            <EyeIcon className="size-3.5" />
                          </Button>

                          <BookingStatusMenu
                            rental={rental}
                            saving={busy}
                            disabled={Boolean(busyId)}
                            onChange={handleStatusChange}
                          />

                          {busy ? (
                            <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {viewing ? (
        <BookingDetailsDialog
          rental={viewing}
          saving={busyId === viewing._id}
          onClose={() => setViewing(null)}
          onChange={handleStatusChange}
        />
      ) : null}
    </section>
  )
}

function BookingStatusMenu({
  rental,
  saving,
  disabled,
  onChange,
}: {
  rental: AdminRental
  saving: boolean
  disabled: boolean
  onChange: (rental: AdminRental, status: RentalBookingStatus) => void
}) {
  const current = BOOKING_META[rental.rentalStatus] ?? BOOKING_META.pending

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        aria-label={`Change booking status for ${rental.equipmentName}`}
        className="inline-flex h-9 items-center gap-2 rounded-none border border-input bg-background px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
      >
        {saving ? (
          <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
        ) : (
          <span>{current.label}</span>
        )}
        <ChevronDownIcon className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Change booking status</DropdownMenuLabel>
          {MANAGEABLE_STATUSES.map((status) => {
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

function BookingDetailsDialog({
  rental,
  saving,
  onClose,
  onChange,
}: {
  rental: AdminRental
  saving: boolean
  onClose: () => void
  onChange: (rental: AdminRental, status: RentalBookingStatus) => void
}) {
  const payment =
    PAYMENT_META[rental.paymentStatus] ?? PAYMENT_META.pending
  const booking = BOOKING_META[rental.rentalStatus] ?? BOOKING_META.pending

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) {
          onClose()
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Booking details</DialogTitle>
          <DialogDescription>
            {rental.equipmentName || "Removed equipment"} ·{" "}
            {formatDateRange(rental.startDate, rental.endDate)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={payment.badgeClassName}>
              {payment.label}
            </Badge>
            <Badge variant="outline" className={booking.badgeClassName}>
              {booking.label}
            </Badge>
            {rental.availabilityConflict ? (
              <Badge
                variant="outline"
                className="border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300"
              >
                Overbooked
              </Badge>
            ) : null}
          </div>

          <DetailSection
            title="Customer"
            rows={[
              ["Name", rental.customerName || "—"],
              ["Email", rental.customerEmail || "—"],
            ]}
          />

          <DetailSection
            title="Owner"
            rows={[
              ["Name", rental.ownerName || "—"],
              ["Email", rental.ownerEmail || "—"],
            ]}
          />

          <DetailSection
            title="Rental"
            rows={[
              ["Dates", formatDateRange(rental.startDate, rental.endDate)],
              ["Duration", `${rental.days} day(s)`],
              ["Quantity", `${rental.quantity} unit(s)`],
              ["Unit price", formatAmount(rental.unitPrice, rental.currency)],
              ["Total", formatAmount(rental.totalPrice, rental.currency)],
              ["Booked on", formatDate(rental.createdAt)],
            ]}
          />

          <div className="rounded-lg border bg-muted/30 p-4 text-sm">
            <p className="mb-2 font-medium">Manage this booking</p>
            <div className="flex flex-wrap gap-2">
              {MANAGEABLE_STATUSES.map((status) => {
                const isCurrent = status === rental.rentalStatus

                return (
                  <Button
                    key={status}
                    variant="outline"
                    size="sm"
                    className={cn(
                      "h-8 gap-1 rounded-none px-3",
                      status === "cancelled" &&
                        "border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive",
                      status === "confirmed" &&
                        "border-[#80bd50]/40 text-[#5b8c35] hover:bg-[#80bd50]/10 hover:text-[#4f7a2e]"
                    )}
                    disabled={isCurrent || saving}
                    onClick={() => onChange(rental, status)}
                  >
                    {isCurrent ? (
                      <CheckIcon className="size-3.5" />
                    ) : null}
                    {BOOKING_META[status].label}
                  </Button>
                )
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function DetailSection({
  title,
  rows,
}: {
  title: string
  rows: [string, string][]
}) {
  return (
    <div className="rounded-lg border p-4">
      <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </p>
      <dl className="space-y-1.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="truncate text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function PersonCell({
  name,
  email,
  image,
}: {
  name: string
  email: string
  image: string
}) {
  const imageRef = useRef<HTMLImageElement>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  // The picture can fail before React hydrates (onError never fires then), so check the already-loaded element once it mounts.
  useEffect(() => {
    const element = imageRef.current

    if (element?.complete && element.naturalWidth === 0) {
      setFailedSrc(image)
    }
  }, [image])

  const initials = (name || email.split("@")[0] || "?")
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex items-center gap-3">
      {!image || failedSrc === image ? (
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#edf5e7] text-xs font-bold text-[#5b8c35]">
          {initials}
        </div>
      ) : (
        <div className="size-9 shrink-0 overflow-hidden rounded-full bg-muted ring-1 ring-inset ring-black/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imageRef}
            src={image}
            alt={name || email}
            loading="lazy"
            onError={() => setFailedSrc(image)}
            className="size-full object-cover"
          />
        </div>
      )}

      <div className="min-w-0">
        <p className="max-w-[170px] truncate text-sm font-medium">
          {name || "Unnamed"}
        </p>
        <p className="max-w-[170px] truncate text-xs text-muted-foreground">
          {email || "—"}
        </p>
      </div>
    </div>
  )
}

function formatAmount(amount: number | null, currency: string) {
  if (amount === null || !Number.isFinite(amount)) {
    return "—"
  }

  return `${amount.toFixed(2)} ${currency.toUpperCase()}`
}

function formatDateRange(startDate: string, endDate: string) {
  const start = formatDate(startDate)
  const end = formatDate(endDate)

  if (start === "—" || end === "—") {
    return start === "—" ? end : start
  }

  return `${start} – ${end}`
}

function formatDate(value: string | null) {
  if (!value) {
    return "—"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function TableSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-5">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-3 w-44" />
          </div>
          <Skeleton className="hidden h-4 w-32 sm:block" />
          <Skeleton className="hidden h-4 w-28 sm:block" />
          <Skeleton className="hidden h-5 w-20 sm:block" />
          <Skeleton className="h-8 w-36" />
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <ScrollTextIcon className="size-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No bookings yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Rentals paid through checkout will show up here as soon as customers
          start booking.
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
        <p className="text-sm font-medium">Could not load rentals</p>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
        <RefreshCwIcon className="size-4" />
        Try again
      </Button>
    </div>
  )
}
