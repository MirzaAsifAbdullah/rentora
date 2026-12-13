import {
  BanknoteIcon,
  CalendarCheckIcon,
  ShieldCheckIcon,
  UserRoundCheckIcon,
} from "lucide-react"
import { cn } from "cn"

const BENEFITS = [
  {
    icon: BanknoteIcon,
    title: "Affordable rental prices",
    description:
      "Transparent daily, weekly and monthly rates with no hidden fees — you always see the full price before you book.",
    tileClassName:
      "bg-[#80bd50]/15 text-[#5b8c35] dark:bg-[#80bd50]/15 dark:text-[#9ed477]",
  },
  {
    icon: UserRoundCheckIcon,
    title: "Verified equipment owners",
    description:
      "Every listing is reviewed by our team before it goes live, so you rent from owners who actually own the gear.",
    tileClassName: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
  },
  {
    icon: CalendarCheckIcon,
    title: "Flexible rental periods",
    description:
      "Book by the day, the week or the month and change your dates while the equipment is still available.",
    tileClassName: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    icon: ShieldCheckIcon,
    title: "Secure payments",
    description:
      "Card details never touch our servers — payments run through Stripe Checkout and your booking is confirmed instantly.",
    tileClassName: "bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
  },
] as const

export function WhyChooseUs() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6da640] uppercase">
            Why choose us
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-zinc-900 sm:text-4xl">
            Rent the equipment, skip the ownership cost
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Rentora keeps renting simple, affordable and safe — for the people who
            need the gear and the owners who lend it.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {BENEFITS.map((benefit) => (
            <div
              key={benefit.title}
              className="group/benefit rounded-2xl bg-white p-6 ring-1 ring-zinc-200/80 transition-all duration-300 hover:-translate-y-0.5 hover:ring-[#80bd50]/50 hover:shadow-[0_18px_40px_-28px_rgba(32,54,20,0.45)]"
            >
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-xl",
                  benefit.tileClassName
                )}
              >
                <benefit.icon className="size-5" aria-hidden />
              </span>

              <h3 className="mt-5 text-[15px] font-semibold text-zinc-900">
                {benefit.title}
              </h3>
              <p className="mt-2 text-[13px] leading-6 text-zinc-500">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
