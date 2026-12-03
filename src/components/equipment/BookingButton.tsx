"use client"

import { CalendarPlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

type BookingButtonProps = {
  equipmentName: string
  disabled?: boolean
}

/* The bookings API is not live yet, so this stays an honest CTA. */
export function BookingButton({
  equipmentName,
  disabled = false,
}: BookingButtonProps) {
  return (
    <Button
      type="button"
      disabled={disabled}
      onClick={() =>
        toast.info(
          `Booking for "${equipmentName}" is coming soon. The rental request flow is not live yet.`
        )
      }
      size="lg"
      className="h-12 w-full gap-2 rounded-full bg-[#2b2118] text-sm font-semibold text-white hover:bg-[#80bd50]"
    >
      <CalendarPlusIcon className="size-4" />
      {disabled ? "Currently unavailable" : "Request booking"}
    </Button>
  )
}
