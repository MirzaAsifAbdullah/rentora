"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CalendarDays, MapPin, Phone, ShoppingBag, ShieldAlert } from "lucide-react"
import { toast } from "sonner"

import {
  API_BASE_URL,
  getEquipmentAvailability,
  type EquipmentAvailability,
} from "@/lib/fetch"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { formatPrice, getRentalUnit } from "@/lib/equipment-display"
import { authClient, getAuthToken } from "@/lib/auth-client"

type RentalFormProps = {
  equipmentId: string
  equipmentName: string
  price: number
  rentalType: string
  availableQuantity: number
}

export function RentalForm({
  equipmentId,
  equipmentName,
  price,
  rentalType,
  availableQuantity,
}: RentalFormProps) {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [instructions, setInstructions] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Booking is customer-only on the API; surface that before the user submits.
  const { data: session } = authClient.useSession()
  const role = (session?.user as { role?: string } | undefined)?.role
  const isCustomer = role === "customer"
  const roleBlocked = Boolean(role) && !isCustomer

  // null means availability has not been checked yet, so we fall back to total stock.
  const [dateAvailability, setDateAvailability] =
    useState<EquipmentAvailability | null>(null)
  const [availabilityError, setAvailabilityError] = useState<{
    key: string
    message: string
  } | null>(null)

  const rentalUnit = getRentalUnit(rentalType)

  let duration = 0

  if (startDate && endDate) {
    const start = new Date(startDate)
    const end = new Date(endDate)

    const difference =
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)

    if (difference > 0) {
      duration = Math.ceil(difference)
    }
  }

  const hasValidDates = duration > 0

  let rentalUnits = duration

  if (rentalType.toLowerCase().includes("week")) {
    rentalUnits = Math.ceil(duration / 7)
  } else if (rentalType.toLowerCase().includes("month")) {
    rentalUnits = Math.ceil(duration / 30)
  }

  // Only use a result that belongs to the dates currently in the inputs.
  const availabilityKey = `${startDate}:${endDate}`
  const availabilityMatchesDates =
    dateAvailability?.startDate === startDate &&
    dateAvailability?.endDate === endDate
  const availabilityErrorForDates =
    availabilityError?.key === availabilityKey
      ? availabilityError.message
      : null

  const maxQuantity = availabilityMatchesDates
    ? dateAvailability.availableQuantity
    : availableQuantity
  const canRent = maxQuantity > 0

  // Keep the visible value inside the free quantity without an extra state update.
  const quantityLimit = Math.max(1, maxQuantity)
  const effectiveQuantity = Math.max(1, Math.min(quantity, quantityLimit))

  const totalPrice = price * rentalUnits * effectiveQuantity

  // A request is in flight while the dates are valid, no result exists yet and the last one did not fail.
  const checkingAvailability =
    hasValidDates && !availabilityMatchesDates && !availabilityErrorForDates

  // Ask the backend how many units are free for the chosen dates so the quantity stays inside real availability.
  useEffect(() => {
    if (!hasValidDates) {
      return
    }

    const controller = new AbortController()
    const key = `${startDate}:${endDate}`

    getEquipmentAvailability(equipmentId, startDate, endDate, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setDateAvailability(result)
          setAvailabilityError(null)
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        setDateAvailability(null)
        setAvailabilityError({
          key,
          message:
            error instanceof Error
              ? error.message
              : "Could not check availability for these dates.",
        })
      })

    return () => controller.abort()
  }, [equipmentId, startDate, endDate, hasValidDates])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (duration <= 0) {
      toast.error("Please select valid rental dates")
      return
    }

    if (checkingAvailability) {
      toast.error("Still checking availability. Please try again in a moment.")
      return
    }

    if (maxQuantity === 0) {
      toast.error("This equipment is fully booked for the selected dates.")
      return
    }

    if (roleBlocked) {
      toast.error(
        "Only customer accounts can book equipment. Sign in with a customer account."
      )
      return
    }

    if (effectiveQuantity > maxQuantity) {
      toast.error(`Only ${maxQuantity} unit(s) are available for these dates.`)
      return
    }

    try {
      setIsLoading(true)

      const token = await getAuthToken()
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      const response = await fetch(`${API_BASE_URL}/create-checkout-session`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          equipmentId,
          startDate,
          endDate,
          quantity: effectiveQuantity,
          phone,
          address,
          instructions,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Please sign in again to continue.")
        }
        if (response.status === 403) {
          throw new Error(
            "Only customer accounts can book equipment. Sign out and sign in with a customer account to rent."
          )
        }
        throw new Error(data.message || "Payment session creation failed")
      }

      if (!data.url) {
        throw new Error("Stripe checkout URL not found")
      }

      // Redirect customer to Stripe Checkout
      window.location.href = data.url
    } catch (error) {
      console.error(error)

      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      )

      setIsLoading(false)
    }
  }

  const inputClass =
    "h-11 rounded-xl border-zinc-200 bg-white px-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus-visible:border-[#80bd50] focus-visible:ring-[#80bd50]/15 dark:border-zinc-200 dark:bg-white"

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={`Rent ${equipmentName}`}
      className="mt-6 space-y-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">Rental price</p>
          <p className="mt-1 text-2xl font-bold text-[#5b8c35]">
            {formatPrice(price)}
            <span className="ml-1 text-xs font-medium text-zinc-400">
              / {rentalUnit}
            </span>
          </p>
        </div>

        <Badge
          className={`h-auto rounded-full border-0 px-3 py-1.5 text-xs font-semibold ${
            canRent
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {checkingAvailability
            ? "Checking availability…"
            : availabilityMatchesDates
              ? `${dateAvailability.availableQuantity} for these dates`
              : `${availableQuantity} in stock`}
        </Badge>
      </div>

      <Separator className="bg-zinc-100" />

      <div>
        <h2 className="text-base font-bold text-zinc-900">
          Rent this equipment
        </h2>
        <p className="mt-1 text-xs text-zinc-500">
          Fill in the details to request your rental.
        </p>
      </div>

      {roleBlocked ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <ShieldAlert
            className="mt-0.5 size-4 shrink-0 text-amber-600"
            aria-hidden
          />
          <div className="text-sm leading-6 text-amber-800">
            <p className="font-semibold">
              Booking is for customer accounts
            </p>
            <p className="mt-1">
              You’re signed in as a{" "}
              <span className="font-semibold">{role}</span>. Sign out and sign
              in with a customer account to rent equipment.
            </p>
            <Link
              href="/sign-in"
              className="mt-2 inline-flex font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
            >
              Sign in with a customer account
            </Link>
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <div>
          <label
            htmlFor="startDate"
            className="mb-2 block text-sm font-semibold text-zinc-700"
          >
            Rental start date
          </label>

          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />

            <Input
              id="startDate"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="endDate"
            className="mb-2 block text-sm font-semibold text-zinc-700"
          >
            Rental end date
          </label>

          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />

            <Input
              id="endDate"
              type="date"
              required
              min={startDate || undefined}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="quantity"
          className="mb-2 block text-sm font-semibold text-zinc-700"
        >
          Quantity
        </label>

        <Input
          id="quantity"
          type="number"
          min={1}
          max={quantityLimit}
          required
          disabled={!canRent || checkingAvailability}
          value={effectiveQuantity}
          onChange={(e) =>
            setQuantity(
              Math.max(1, Math.min(quantityLimit, Number(e.target.value) || 1))
            )
          }
          className={inputClass}
        />

        <p className="mt-2 text-xs text-zinc-500">
          {checkingAvailability
            ? "Checking availability for your dates…"
            : availabilityMatchesDates
              ? `${dateAvailability.availableQuantity} of ${dateAvailability.totalQuantity} unit(s) available for ${startDate} to ${endDate}.`
              : `${availableQuantity} unit(s) in total. Choose dates to see date-specific availability.`}
        </p>

        {availabilityErrorForDates ? (
          <p className="mt-1 text-xs text-red-600">
            {availabilityErrorForDates}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-semibold text-zinc-700"
        >
          Contact phone
        </label>

        <div className="relative">
          <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />

          <Input
            id="phone"
            type="tel"
            required
            placeholder="Enter your phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="address"
          className="mb-2 block text-sm font-semibold text-zinc-700"
        >
          Delivery address
        </label>

        <div className="relative">
          <MapPin className="absolute left-3 top-3 size-4 text-zinc-400" />

          <Input
            id="address"
            type="text"
            required
            placeholder="Enter your delivery address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={`${inputClass} pl-10`}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="instructions"
          className="mb-2 block text-sm font-semibold text-zinc-700"
        >
          Special instructions
          <span className="ml-1 font-normal text-zinc-400">(Optional)</span>
        </label>

        <Textarea
          id="instructions"
          rows={3}
          placeholder="Delivery instructions, additional requirements..."
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          className="resize-none rounded-xl border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus-visible:border-[#80bd50] focus-visible:ring-[#80bd50]/15 dark:border-zinc-200 dark:bg-white"
        />
      </div>

      <Card className="rounded-2xl bg-[#fafaf8] ring-1 ring-zinc-200 [--card-spacing:--spacing(4)]">
        <CardContent>
          <div className="flex justify-between text-sm text-zinc-500">
            <span>
              {rentalUnits} {rentalUnit}
              {rentalUnits !== 1 ? "s" : ""} × {effectiveQuantity}
            </span>
            <span>{formatPrice(totalPrice)}</span>
          </div>

          <Separator className="my-3 bg-zinc-200" />

          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-zinc-800">Total amount</span>

            <span className="text-xl font-bold text-[#5b8c35]">
              {formatPrice(totalPrice)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Button
        type="submit"
        disabled={
          isLoading ||
          !canRent ||
          duration <= 0 ||
          checkingAvailability ||
          roleBlocked
        }
        className="h-12 w-full gap-2 rounded-xl bg-[#2b2118] text-sm font-semibold text-white hover:bg-[#5b8c35]"
      >
        <ShoppingBag className="size-4" />

        {isLoading ? "Redirecting to payment..." : "Pay & Rent"}
      </Button>

      <p className="text-center text-xs text-zinc-400">
        Your rental request will be reviewed before confirmation.
      </p>
    </form>
  )
}
