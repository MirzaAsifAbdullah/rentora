"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  EyeIcon,
  PackageOpenIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EditEquipmentDialog } from "@/components/Dashboard/owner/EditEquipmentDialog"
import { deleteEquipmentAction, getMyEquipmentsAction } from "@/lib/action"
import { EQUIPMENT_CATEGORY_SHORT_LABELS } from "@/lib/equipment-meta"
import type { Equipment } from "@/lib/fetch"

const STATUS_BADGE_CLASS: Record<string, string> = {
  pending: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  approved: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
}

const HEAD_CELL = "h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase"

export function MyEquipmentManager() {
  const [equipments, setEquipments] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getMyEquipmentsAction()
    if (result.success) {
      setEquipments(result.data)
    } else {
      setError(result.message)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getMyEquipmentsAction().then((result) => {
      if (cancelled) {
        return
      }

      if (result.success) {
        setEquipments(result.data)
      } else {
        setError(result.message)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const handleSaved = (updated: Equipment) => {
    setEquipments((current) =>
      current.map((item) => (item._id === updated._id ? { ...item, ...updated } : item))
    )
    setEditing(null)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    const result = await deleteEquipmentAction(deleteId)
    setDeleting(false)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    setEquipments((current) => current.filter((item) => item._id !== deleteId))
    setDeleteId(null)
    toast.success("Equipment deleted.")
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">My Equipment</h1>
          <p className="text-sm text-muted-foreground">
            Manage every product you have listed for rent.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard/owner/add-equipment" />}
          className="h-10 gap-2 rounded-none bg-[#80bd50] px-5 font-semibold text-white hover:bg-[#6da640]"
        >
          <PlusIcon className="size-4" />
          Add Equipment
        </Button>
      </header>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex items-center gap-2 border-b px-5 py-4">
          <h2 className="text-sm font-semibold">All Equipment</h2>
          {!loading && !error ? (
            <Badge variant="secondary" className="rounded-full">
              {equipments.length}
            </Badge>
          ) : null}
        </div>

        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : equipments.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[920px]">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className={`${HEAD_CELL} w-[32%] pl-5`}>
                    Equipment Name
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[16%]`}>Category</TableHead>
                  <TableHead className={`${HEAD_CELL} w-[15%] text-right`}>
                    Rental Price
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[13%] text-center`}>
                    Available Quantity
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[10%] text-center`}>
                    Status
                  </TableHead>
                  <TableHead className={`${HEAD_CELL} w-[14%] pr-5 text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {equipments.map((item) => {
                  const status = item.status || "pending"
                  const badgeClass =
                    STATUS_BADGE_CLASS[status] ?? STATUS_BADGE_CLASS.pending

                  return (
                    <TableRow key={item._id} className="h-16">
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                            {item.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.image}
                                alt={item.name}
                                loading="lazy"
                                className="size-full object-cover"
                              />
                            ) : (
                              <PackageOpenIcon className="size-4 text-muted-foreground" />
                            )}
                          </div>
                          <p className="truncate text-sm font-medium">{item.name}</p>
                        </div>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {EQUIPMENT_CATEGORY_SHORT_LABELS[item.category] ??
                          item.category}
                      </TableCell>

                      <TableCell className="text-right text-sm font-medium tabular-nums">
                        ${Number(item.price).toFixed(2)}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}
                          / {item.rentalType}
                        </span>
                      </TableCell>

                      <TableCell className="text-center text-sm tabular-nums">
                        {item.availableQuantity}
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge variant="outline" className={badgeClass}>
                          {status}
                        </Badge>
                      </TableCell>

                      <TableCell className="pr-5">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1.5 px-3"
                            onClick={() => setEditing(item)}
                          >
                            <PencilIcon className="size-4" />
                            Update
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1.5 px-3 text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(item._id)}
                          >
                            <Trash2Icon className="size-4" />
                            Delete
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1.5 px-3"
                            nativeButton={false}
                            render={<Link href={`/equipment/${item._id}`} />}
                          >
                            <EyeIcon className="size-4" />
                            View Details
                          </Button>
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

      {editing ? (
        <EditEquipmentDialog
          key={editing._id}
          equipment={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      ) : null}

      <AlertDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteId(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete this equipment?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the listing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} onClick={() => setDeleteId(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}

function TableSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex h-16 items-center gap-4 px-5">
          <Skeleton className="size-10 rounded-lg" />
          <Skeleton className="h-3.5 w-40 flex-1" />
          <Skeleton className="hidden h-4 w-20 sm:block" />
          <Skeleton className="hidden h-4 w-16 sm:block" />
          <Skeleton className="hidden h-5 w-20 md:block" />
          <Skeleton className="hidden h-8 w-56 lg:block" />
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <PackageOpenIcon className="size-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No equipment listed yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Add your first product so customers can start renting it.
        </p>
      </div>
      <Button
        nativeButton={false}
        render={<Link href="/dashboard/owner/add-equipment" />}
        className="h-9 gap-2 rounded-none bg-[#80bd50] px-4 font-semibold text-white hover:bg-[#6da640]"
      >
        <PlusIcon className="size-4" />
        Add Equipment
      </Button>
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
        <p className="text-sm font-medium">Could not load your equipment</p>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
        <RefreshCwIcon className="size-4" />
        Try again
      </Button>
    </div>
  )
}
