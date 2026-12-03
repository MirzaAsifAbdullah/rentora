import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"
import { cn } from "cn"

import { EquipmentCategoryIcon } from "@/components/equipment/EquipmentCategoryIcon"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"
import { EQUIPMENT_CATEGORY_TONES } from "@/lib/equipment-meta"
import type { EquipmentCategory } from "@/lib/fetch"

const POPULAR_CATEGORIES: {
  value: EquipmentCategory
  label: string
  description: string
}[] = [
  {
    value: "construction",
    label: "Construction Equipment",
    description: "Heavy machines, lifts and site essentials.",
  },
  {
    value: "photography-video",
    label: "Photography Equipment",
    description: "Cameras, lenses, lighting and studio kits.",
  },
  {
    value: "automotive",
    label: "Vehicles & Transportation",
    description: "Cars, vans, trailers and transport gear.",
  },
  {
    value: "agriculture",
    label: "Agriculture Equipment",
    description: "Tractors, farming tools and field equipment.",
  },
  {
    value: "electronics",
    label: "Electronics",
    description: "Displays, devices and professional tech.",
  },
  {
    value: "event-party",
    label: "Event Equipment",
    description: "Sound, lighting and celebration rentals.",
  },
]

export function CategorySection() {
  return (
    <section className="bg-[#f6f5f1] py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6da640] uppercase">
            Browse by type
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-zinc-900 sm:text-4xl">
            Popular Categories
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Find the right equipment faster by starting with a category.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={`/equipment?category=${encodeURIComponent(category.value)}`}
              className="group/category block rounded-2xl focus-visible:ring-3 focus-visible:ring-[#80bd50]/40 focus-visible:outline-none"
            >
              <Card className="h-full flex-row items-start gap-0 rounded-2xl bg-white ring-1 ring-zinc-200/80 [--card-spacing:--spacing(5)] transition-all duration-300 group-hover/category:-translate-y-0.5 group-hover/category:ring-[#80bd50]/50 group-hover/category:shadow-[0_18px_40px_-28px_rgba(32,54,20,0.45)]">
                <CardContent className="flex items-start gap-4">
                  <Badge
                    variant="outline"
                    className={cn(
                      "size-12 shrink-0 justify-center rounded-xl border-0",
                      EQUIPMENT_CATEGORY_TONES[category.value]
                    )}
                  >
                    <span className="flex size-5 items-center justify-center">
                      <EquipmentCategoryIcon
                        category={category.value}
                        className="size-5"
                      />
                    </span>
                  </Badge>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-[15px] font-semibold text-zinc-900">
                        {category.label}
                      </CardTitle>
                      <ArrowUpRightIcon className="size-4 shrink-0 text-zinc-300 transition-colors group-hover/category:text-[#6da640]" />
                    </div>
                    <CardDescription className="mt-1 text-[12px] leading-5 text-zinc-500">
                      {category.description}
                    </CardDescription>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
