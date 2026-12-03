import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function EquipmentCardSkeleton() {
  return (
    <Card className="h-full gap-0 rounded-2xl bg-white pt-0 pb-0 ring-1 ring-zinc-200/80 [--card-spacing:0px]">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <CardContent className="flex flex-1 flex-col p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-2 h-3 w-1/3" />
        <div className="mt-3 flex gap-2">
          <Skeleton className="h-6 w-24 rounded-md" />
          <Skeleton className="h-6 w-20 rounded-md" />
        </div>
        <Skeleton className="mt-3 h-3 w-1/2" />
        <div className="mt-5 flex items-end justify-between border-t border-dashed border-zinc-200 pt-4">
          <div className="space-y-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      </CardContent>
    </Card>
  )
}

export function EquipmentResultsSkeleton() {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-3.5 w-48" />
        <Skeleton className="hidden h-3.5 w-24 sm:block" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, index) => (
          <EquipmentCardSkeleton key={index} />
        ))}
      </div>
    </div>
  )
}

export function EquipmentBrowserSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
      <div className="hidden lg:block">
        <Card className="gap-0 rounded-2xl bg-white ring-1 ring-zinc-200/80 [--card-spacing:--spacing(5)]">
          <CardContent className="space-y-6">
            <Skeleton className="h-5 w-28" />
            <div className="space-y-3">
              <Skeleton className="h-3 w-20" />
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-4 w-full" />
              ))}
            </div>
            <div className="space-y-3 border-t border-zinc-100 pt-5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="min-w-0">
        <Skeleton className="h-[68px] w-full rounded-2xl" />
        <div className="mt-6">
          <EquipmentResultsSkeleton />
        </div>
      </div>
    </div>
  )
}

export function EquipmentDetailSkeleton() {
  return (
    <div className="pb-16">
      <Skeleton className="h-4 w-40" />

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,1fr)] xl:gap-8">
        <div className="min-w-0 space-y-6">
          <Skeleton className="aspect-[16/10] w-full rounded-2xl" />

          <Card className="gap-0 rounded-2xl bg-white ring-1 ring-zinc-200/80 [--card-spacing:--spacing(6)]">
            <CardContent className="space-y-4">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-3/4" />
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="gap-0 rounded-2xl bg-white ring-1 ring-zinc-200/80 [--card-spacing:--spacing(6)]">
            <CardContent className="space-y-3">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit gap-0 rounded-2xl bg-white ring-1 ring-zinc-200/80 [--card-spacing:--spacing(6)]">
          <CardContent>
            <Skeleton className="h-6 w-28 rounded-md" />
            <Skeleton className="mt-3 h-8 w-3/4" />
            <Skeleton className="mt-2 h-4 w-1/3" />
            <Skeleton className="mt-2 h-4 w-1/2" />
            <Skeleton className="mt-5 h-24 w-full rounded-xl" />
            <Skeleton className="mt-4 h-12 w-full rounded-full" />
            <div className="mt-6 flex items-center gap-3 border-t border-zinc-100 pt-4">
              <Skeleton className="size-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
