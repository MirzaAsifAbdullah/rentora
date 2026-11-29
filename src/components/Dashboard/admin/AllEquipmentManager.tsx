"use client"

import { useCallback, useEffect, useState } from "react"
import {
  CheckIcon,
  Loader2Icon,
  PackageOpenIcon,
  PencilIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
  Trash2Icon,
  XIcon,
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
import {
  adminDeleteEquipmentAction,
  adminUpdateEquipmentAction,
  changeEquipmentStatusAction,
  getAllEquipmentsAdminAction,
} from "@/lib/action"
import {
  RENTAL_TYPES,
  type Equipment,
  type EquipmentStatus,
} from "@/lib/fetch"
import { EQUIPMENT_CATEGORY_SHORT_LABELS } from "@/lib/equipment-meta"

// Pending is amber, approved is brand green, rejected is red.
const STATUS_META: Record<
  EquipmentStatus,
  { label: string; badgeClassName: string }
> = {
  pending: {
    label: "Pending",
    badgeClassName:
      "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  approved: {
    label: "Approved",
    badgeClassName: "border-[#80bd50]/50 bg-[#80bd50]/10 text-[#5b8c35]",
  },
  rejected: {
    label: "Rejected",
    badgeClassName:
      "border-destructive/40 bg-destructive/10 font-semibold text-destructive",
  },
}

export function AllEquipmentManager() {
  const [equipments, setEquipments] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Equipment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getAllEquipmentsAdminAction()

    if (result.success) {
      setEquipments(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getAllEquipmentsAdminAction().then((result) => {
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

  async function handleStatusChange(item: Equipment, status: EquipmentStatus) {
    if (busyId) {
      return
    }

    setBusyId(item._id)

    const result = await changeEquipmentStatusAction(item._id, status)

    if (result.success) {
      setEquipments((current) =>
        current.map((equipment) =>
          equipment._id === item._id ? result.data : equipment
        )
      )
      toast.success(`${item.name} is now ${STATUS_META[status].label.toLowerCase()}.`)
    } else {
      toast.error(result.message)
    }

    setBusyId(null)
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) {
      return
    }

    setDeleting(true)

    const result = await adminDeleteEquipmentAction(deleteTarget._id)

    if (result.success) {
      setEquipments((current) =>
        current.filter((equipment) => equipment._id !== deleteTarget._id)
      )
      toast.success(`"${deleteTarget.name}" was deleted.`)
      setDeleteTarget(null)
    } else {
      toast.error(result.message)
    }

    setDeleting(false)
  }

  const pendingCount = equipments.filter(
    (equipment) => equipment.status === "pending"
  ).length

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          All Equipment
        </h1>
        <p className="text-sm text-muted-foreground">
          Every listing on the platform. Approve or reject items waiting for
          review, fix details or remove listings.
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold">Marketplace</h2>
            {!loading && !error ? (
              <>
                <Badge variant="secondary" className="rounded-full">
                  {equipments.length}
                </Badge>
                {pendingCount > 0 ? (
                  <Badge
                    variant="outline"
                    className="rounded-full border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  >
                    {pendingCount} pending
                  </Badge>
                ) : null}
              </>
            ) : null}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-none px-3"
            onClick={load}
            disabled={loading}
          >
            <RefreshCwIcon
              className={`size-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : equipments.length === 0 ? (
          <EmptyState />
        ) : (
          <Table className="min-w-[980px]">
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="h-12 pl-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Equipment
                </TableHead>
                <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Owner
                </TableHead>
                <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Price
                </TableHead>
                <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Status
                </TableHead>
                <TableHead className="h-12 pr-5 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {equipments.map((item) => {
                const statusMeta =
                  STATUS_META[item.status] ?? STATUS_META.pending
                const busy = busyId === item._id
                const rentalLabel =
                  RENTAL_TYPES.find((type) => type.value === item.rentalType)
                    ?.label ?? item.rentalType

                return (
                  <TableRow key={item._id} className="h-20">
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                          {item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                              className="size-full object-contain p-1"
                            />
                          ) : (
                            <PackageOpenIcon className="size-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate text-sm font-medium">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {EQUIPMENT_CATEGORY_SHORT_LABELS[
                              item.category as keyof typeof EQUIPMENT_CATEGORY_SHORT_LABELS
                            ] ?? item.category}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="min-w-0">
                        <p className="max-w-[180px] truncate text-sm">
                          {item.ownerName || "Unnamed owner"}
                        </p>
                        <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                          {item.ownerEmail}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="text-sm font-medium tabular-nums">
                      <p>${Number(item.price).toFixed(2)}</p>
                      <p className="text-xs font-normal text-muted-foreground">
                        per {rentalLabel.toLowerCase()}
                      </p>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline" className={statusMeta.badgeClassName}>
                        {statusMeta.label}
                      </Badge>
                    </TableCell>

                    <TableCell className="pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 rounded-none border-[#80bd50]/40 px-2.5 text-[#5b8c35] hover:bg-[#80bd50]/10 hover:text-[#4f7a2e]"
                          disabled={busy || item.status === "approved"}
                          onClick={() => handleStatusChange(item, "approved")}
                          title="Approve this listing"
                        >
                          <CheckIcon className="size-3.5" />
                          Approve
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 rounded-none border-destructive/40 px-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={busy || item.status === "rejected"}
                          onClick={() => handleStatusChange(item, "rejected")}
                          title="Reject this listing"
                        >
                          <XIcon className="size-3.5" />
                          Reject
                        </Button>

                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8 rounded-none text-muted-foreground hover:text-foreground"
                          disabled={busy}
                          onClick={() => setEditing(item)}
                          aria-label={`Update ${item.name}`}
                          title="Update details"
                        >
                          <PencilIcon className="size-3.5" />
                        </Button>

                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8 rounded-none text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                          disabled={busy}
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.name}`}
                          title="Delete listing"
                        >
                          <Trash2Icon className="size-3.5" />
                        </Button>

                        {busy ? (
                          <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {editing ? (
        <EditEquipmentDialog
          key={editing._id}
          equipment={editing}
          saveAction={adminUpdateEquipmentAction}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setEquipments((current) =>
              current.map((equipment) =>
                equipment._id === updated._id ? updated : equipment
              )
            )
            setEditing(null)
          }}
        />
      ) : null}

      <DeleteEquipmentDialog
        equipment={deleteTarget}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  )
}

function DeleteEquipmentDialog({
  equipment,
  deleting,
  onCancel,
  onConfirm,
}: {
  equipment: Equipment | null
  deleting: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <AlertDialog
      open={Boolean(equipment)}
      onOpenChange={(open) => {
        if (!open && !deleting) {
          onCancel()
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <TriangleAlertIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete this equipment?</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="font-medium text-foreground">{equipment?.name}</span>{" "}
            will be permanently removed from the marketplace. This action
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting} onClick={onCancel}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={deleting}
            onClick={onConfirm}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {deleting ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Deleting…
              </>
            ) : (
              <>
                <Trash2Icon className="size-4" />
                Delete
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function TableSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-5">
          <Skeleton className="size-11 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-44" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="hidden h-4 w-32 sm:block" />
          <Skeleton className="hidden h-4 w-20 sm:block" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-8 w-44" />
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
        <p className="text-sm font-medium">No equipment yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Listings added by owners will show up here waiting for review.
        </p>
      </div>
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
        <p className="text-sm font-medium">Could not load equipment</p>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
        <RefreshCwIcon className="size-4" />
        Try again
      </Button>
    </div>
  )
}
