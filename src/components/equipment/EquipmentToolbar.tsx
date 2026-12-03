"use client"

import { useState } from "react"
import { SearchIcon, SlidersHorizontalIcon } from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EquipmentFilters } from "@/components/equipment/EquipmentFilters"
import { useEquipmentQuery } from "@/hooks/use-equipment-query"
import {
  EQUIPMENT_SORT_OPTIONS,
  countActiveFilters,
  type EquipmentFilters as EquipmentFiltersState,
  type EquipmentSort,
} from "@/lib/fetch"

type EquipmentToolbarProps = {
  filters: EquipmentFiltersState
}

export function EquipmentToolbar({ filters }: EquipmentToolbarProps) {
  const { update, isPending } = useEquipmentQuery(filters)
  // Keyed by the parent on the serialised filters so the field re-initialises from the URL.
  const [search, setSearch] = useState(filters.search)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const activeCount = countActiveFilters(filters)

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextSearch = search.trim()

    if (nextSearch !== filters.search) {
      update({ search: nextSearch })
    }
  }

  function changeSort(sort: EquipmentSort) {
    if (sort !== filters.sort) {
      update({ sort })
    }
  }

  return (
    <div
      aria-busy={isPending}
      className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center"
    >
      <form
        onSubmit={submitSearch}
        role="search"
        className="flex h-11 flex-1 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50/70 py-1 pr-1 pl-4 transition-colors focus-within:border-[#80bd50] focus-within:bg-white focus-within:ring-3 focus-within:ring-[#80bd50]/15"
      >
        <SearchIcon className="size-4 shrink-0 text-zinc-400" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by equipment name, category or brand..."
          aria-label="Search equipment"
          className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-[13px] text-zinc-800 shadow-none focus-visible:ring-0 sm:text-sm dark:bg-transparent"
        />
        <Button
          type="submit"
          size="lg"
          className="h-9 shrink-0 rounded-full bg-[#2b2118] px-5 text-[13px] font-semibold text-white hover:bg-[#80bd50]"
        >
          Search
        </Button>
      </form>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="h-10 gap-2 rounded-full border-zinc-200 bg-white px-4 text-[13px] font-semibold text-zinc-700 hover:border-[#80bd50] hover:bg-white hover:text-[#4f7d2a] lg:hidden"
              />
            }
          >
            <SlidersHorizontalIcon className="size-4" />
            Filters
            {activeCount > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#eef6e6] px-1.5 text-[11px] font-semibold text-[#4f7d2a]">
                {activeCount}
              </span>
            ) : null}
          </SheetTrigger>

          <SheetContent
            side="left"
            className="w-[90vw] max-w-sm overflow-y-auto bg-[#f6f5f1] p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Equipment filters</SheetTitle>
              <SheetDescription>
                Narrow down the equipment list by category, location, rental
                type, price and availability.
              </SheetDescription>
            </SheetHeader>

            <div className="p-4">
              <EquipmentFilters filters={filters} />
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] font-semibold tracking-wide text-zinc-400 uppercase sm:block">
            Sort by
          </span>

          <Select
            items={EQUIPMENT_SORT_OPTIONS}
            value={filters.sort}
            onValueChange={(value) => {
              if (value) {
                changeSort(value as EquipmentSort)
              }
            }}
          >
            <SelectTrigger
              size="default"
              aria-label="Sort equipment"
              className="h-10 gap-2 rounded-full border-zinc-200 bg-white py-0 pr-2.5 pl-4 text-[13px] font-semibold text-zinc-700 hover:border-[#80bd50] focus-visible:border-[#80bd50]"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent align="end">
              {EQUIPMENT_SORT_OPTIONS.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="py-1.5 text-[13px]"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
