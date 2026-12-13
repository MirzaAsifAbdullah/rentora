import { StarIcon } from "lucide-react"
import { cn } from "cn"

const REVIEWS = [
  {
    name: "Amara Nolan",
    context: "Rented a scissor lift · Construction",
    rating: 5,
    comment:
      "Booked a lift for a two-day site job and it was waiting for me when I arrived. The price I saw online was exactly what I paid.",
  },
  {
    name: "Daniel Reyes",
    context: "Rented a camera kit · Photography",
    rating: 5,
    comment:
      "I needed a full lens set for a weekend shoot. Owner replied within an hour and the gear was spotless. Will rent again.",
  },
  {
    name: "Priya Raman",
    context: "Rented a trailer · Automotive",
    rating: 4,
    comment:
      "Simple checkout and I liked that payment went through Stripe. Availability for my dates was accurate, nothing got double-booked.",
  },
  {
    name: "Tomás Silva",
    context: "Rented a projector · Event equipment",
    rating: 5,
    comment:
      "Great for a one-off conference rental. Flexible weekly rate saved us buying equipment we would only use once.",
  },
  {
    name: "Hannah Cole",
    context: "Rented a pressure washer · Agriculture",
    rating: 4,
    comment:
      "Straightforward from search to return. Seeing that every owner is verified before listing is what made me book here.",
  },
] as const

function Stars({ rating }: { rating: number }) {
  return (
    <span
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <StarIcon
          key={index}
          aria-hidden
          className={cn(
            "size-3.5",
            index < rating
              ? "fill-amber-400 text-amber-400"
              : "fill-zinc-200 text-zinc-200"
          )}
        />
      ))}
    </span>
  )
}

export function ReviewsSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6da640] uppercase">
              Customer reviews
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-zinc-900 sm:text-4xl">
              What renters say about Rentora
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Feedback from customers who found the equipment they needed without
              buying it.
            </p>
          </div>

          <div className="rounded-2xl bg-[#f6f5f1] px-5 py-4 ring-1 ring-zinc-200/80">
            <p className="font-serif text-3xl font-medium text-zinc-900 tabular-nums">
              4.6
            </p>
            <p className="text-[12px] text-zinc-500">average of 5 reviews</p>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((review) => (
            <figure
              key={review.name}
              className="flex h-full flex-col rounded-2xl bg-[#f6f5f1] p-6 ring-1 ring-zinc-200/80"
            >
              <Stars rating={review.rating} />

              <blockquote className="mt-4 flex-1 text-[13px] leading-6 text-zinc-600">
                “{review.comment}”
              </blockquote>

              <figcaption className="mt-5 flex items-center gap-3 border-t border-zinc-200/80 pt-4">
                <span
                  aria-hidden
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#80bd50]/20 text-[12px] font-semibold text-[#4f7d2a]"
                >
                  {review.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-zinc-900">
                    {review.name}
                  </span>
                  <span className="block truncate text-[12px] text-zinc-500">
                    {review.context}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
