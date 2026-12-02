import type { RentalBookingStatus, RentalPaymentStatus } from "@/lib/fetch"

export const PAYMENT_META: Record<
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

export const BOOKING_META: Record<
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
    badgeClassName:
      "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300",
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
