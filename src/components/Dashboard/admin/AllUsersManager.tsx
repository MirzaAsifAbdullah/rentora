"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  Loader2Icon,
  RefreshCwIcon,
  TriangleAlertIcon,
  UsersRoundIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { changeUserRoleAction, getAllUsersAction } from "@/lib/action"
import type { AdminUser } from "@/lib/fetch"
import { USER_ROLES, type UserRole } from "@/lib/roles"

// How each role is shown in the table. Admins stand out in red,
// owners in the brand green and customers stay neutral.
const ROLE_META: Record<UserRole, { label: string; badgeClassName: string }> = {
  customer: {
    label: "Customer",
    badgeClassName: "text-muted-foreground",
  },
  owner: {
    label: "Owner",
    badgeClassName: "border-[#80bd50]/50 bg-[#80bd50]/10 text-[#5b8c35]",
  },
  admin: {
    label: "Admin",
    badgeClassName:
      "border-destructive/40 bg-destructive/10 font-semibold text-destructive",
  },
}

export function AllUsersManager() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getAllUsersAction()

    if (result.success) {
      setUsers(result.data)
    } else {
      setError(result.message)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    getAllUsersAction().then((result) => {
      if (cancelled) {
        return
      }

      if (result.success) {
        setUsers(result.data)
      } else {
        setError(result.message)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleRoleChange(user: AdminUser, role: UserRole) {
    // One change at a time keeps the table easy to follow.
    if (role === user.role || savingId) {
      return
    }

    setSavingId(user._id)

    const result = await changeUserRoleAction(user._id, role)

    if (result.success) {
      setUsers((current) =>
        current.map((existing) =>
          existing._id === user._id ? result.data : existing
        )
      )
      toast.success(
        `${user.name || user.email} is now ${ROLE_META[role].label.toLowerCase()}.`
      )
    } else {
      toast.error(result.message)
    }

    setSavingId(null)
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">All Users</h1>
        <p className="text-sm text-muted-foreground">
          Every registered account on one screen. Use the dropdown on a row to
          turn a customer into an owner or an admin.
        </p>
      </header>

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Registered Users</h2>
            {!loading && !error ? (
              <Badge variant="secondary" className="rounded-full">
                {users.length}
              </Badge>
            ) : null}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-none px-3"
            onClick={load}
            disabled={loading}
          >
            <RefreshCwIcon className={cn("size-4", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : users.length === 0 ? (
          <EmptyState />
        ) : (
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="h-12 pl-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  User
                </TableHead>
                <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Role
                </TableHead>
                <TableHead className="h-12 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Joined
                </TableHead>
                <TableHead className="h-12 pr-5 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.map((user) => {
                const roleMeta = ROLE_META[user.role] ?? ROLE_META.customer

                return (
                  <TableRow key={user._id} className="h-16">
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {user.name || "Unnamed user"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline" className={roleMeta.badgeClassName}>
                        {roleMeta.label}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </TableCell>

                    <TableCell className="pr-5 text-right">
                      <RoleMenu
                        user={user}
                        saving={savingId === user._id}
                        disabled={Boolean(savingId)}
                        onChange={handleRoleChange}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </section>
  )
}

/** Dropdown that picks the role for one user row. */
function RoleMenu({
  user,
  saving,
  disabled,
  onChange,
}: {
  user: AdminUser
  saving: boolean
  disabled: boolean
  onChange: (user: AdminUser, role: UserRole) => void
}) {
  const current = ROLE_META[user.role] ?? ROLE_META.customer

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        aria-label={`Change role for ${user.name || user.email}`}
        className="inline-flex h-9 items-center gap-2 rounded-none border border-input bg-background px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
      >
        {saving ? (
          <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
        ) : (
          <span>{current.label}</span>
        )}
        <ChevronDownIcon className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Change role</DropdownMenuLabel>
          {USER_ROLES.map((role) => {
            const meta = ROLE_META[role]
            const isCurrent = role === user.role

            return (
              <DropdownMenuItem
                key={role}
                disabled={isCurrent}
                onClick={() => onChange(user, role)}
                className={
                  role === "admin"
                    ? "text-destructive focus:bg-destructive/10 focus:text-destructive"
                    : undefined
                }
              >
                {meta.label}
                {isCurrent ? (
                  <CheckIcon className="ml-auto size-4" />
                ) : null}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * The profile picture stored on the user document (`image` field). Accounts
 * created by email/password have no picture, and links can break, so it falls
 * back to the same initials circle as before. Remote URLs are not configured
 * in `next.config.ts`, so this uses a plain <img> like the rest of the app.
 */
function UserAvatar({ user }: { user: AdminUser }) {
  const imageRef = useRef<HTMLImageElement>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const image = user.image

  // The picture can fail before React hydrates (onError never fires then),
  // so check the already-loaded element once it mounts.
  useEffect(() => {
    const element = imageRef.current

    if (element?.complete && element.naturalWidth === 0) {
      setFailedSrc(image)
    }
  }, [image])

  if (!image || failedSrc === image) {
    return (
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#edf5e7] text-sm font-bold text-[#5b8c35]">
        {getInitials(user)}
      </div>
    )
  }

  return (
    <div className="size-10 shrink-0 overflow-hidden rounded-full bg-muted ring-1 ring-inset ring-black/5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imageRef}
        src={image}
        alt={user.name || user.email}
        loading="lazy"
        onError={() => setFailedSrc(image)}
        className="size-full object-cover"
      />
    </div>
  )
}

function getInitials(user: AdminUser) {
  const source = user.name || user.email.split("@")[0] || "?"

  return source.slice(0, 2).toUpperCase()
}

function formatDate(value: string | null) {
  if (!value) {
    return "—"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function TableSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="hidden h-5 w-20 sm:block" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="h-9 w-28" />
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <UsersRoundIcon className="size-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No users yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Registered accounts will show up here as soon as people sign up.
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
        <p className="text-sm font-medium">Could not load users</p>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
        <RefreshCwIcon className="size-4" />
        Try again
      </Button>
    </div>
  )
}
