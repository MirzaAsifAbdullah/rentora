import { CalendarCheckIcon, CreditCard, SearchIcon, TruckIcon } from "lucide-react"

const STEPS = [
  {
    step: "01",
    icon: SearchIcon,
    title: "Find your equipment",
    description:
      "Search the marketplace by name, category, location or price and check real availability for your dates.",
  },
  {
    step: "02",
    icon: CalendarCheckIcon,
    title: "Pick your dates",
    description:
      "Choose the start and end of your rental. Availability is re-checked so nothing gets double-booked.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Complete checkout through Stripe. Your card details stay with Stripe, never with the owner.",
  },
  {
    step: "04",
    icon: TruckIcon,
    title: "Collect and return",
    description:
      "Meet the owner, use the equipment for your rental period and hand it back when the job is done.",
  },
] as const

export function HowItWorks() {
  return (
    <section className="bg-[#f6f5f1] py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6da640] uppercase">
            How it works
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-zinc-900 sm:text-4xl">
            Four steps from search to job site
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            No phone calls, no paperwork, no surprises — the whole rental happens
            in the platform.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step) => (
            <li
              key={step.step}
              className="relative rounded-2xl bg-white p-6 ring-1 ring-zinc-200/80"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-[#80bd50]/15 text-[#5b8c35] dark:text-[#9ed477]">
                  <step.icon className="size-5" aria-hidden />
                </span>
                <span className="font-serif text-3xl font-medium text-zinc-200 tabular-nums">
                  {step.step}
                </span>
              </div>

              <h3 className="mt-5 text-[15px] font-semibold text-zinc-900">
                {step.title}
              </h3>
              <p className="mt-2 text-[13px] leading-6 text-zinc-500">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
