"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import {
  CalendarIcon,
  Loader2Icon,
  RotateCcwIcon,
  SaveIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { updateProfileAction, type ProfileUpdateInput } from "@/lib/action"
import { useSession } from "@/lib/auth-client"
import type { UserRole } from "@/lib/roles"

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

type SessionData = NonNullable<ReturnType<typeof useSession>["data"]>
type SessionUser = SessionData["user"]

type ProfileFormProps = {
  title: string
  description: string
}

/* Shared profile editor used by the customer, owner and admin dashboards. */
export function ProfileForm({ title, description }: ProfileFormProps) {
  const { data: session, isPending, refetch } = useSession()

  if (isPending) {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <Header title={title} description={description} />
        <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </section>
    )
  }

  if (!session) {
    return (
      <section className="flex flex-1 flex-col gap-6">
        <Header title={title} description={description} />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/30 p-10 text-center">
          <ShieldCheckIcon className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            You need to sign in to view your profile.
          </p>
          <Link
            href="/sign-in"
            className="inline-flex h-10 items-center justify-center rounded-none bg-[#80bd50] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6da640]"
          >
            Go to sign in
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <Header title={title} description={description} />
      {/* Keyed by account so switching users remounts the editor with fresh values. */}
      <ProfileEditor
        key={session.user.id}
        user={session.user}
        refetch={refetch}
      />
    </section>
  )
}

function seedFromUser(user: SessionUser): ProfileUpdateInput {
  return {
    name: user.name ?? "",
    phone: user.phone ?? "",
    address: user.address ?? "",
    image: user.image ?? "",
  }
}

function ProfileEditor({
  user,
  refetch,
}: {
  user: SessionUser
  refetch: () => Promise<void>
}) {
  const [form, setForm] = useState<ProfileUpdateInput>(() => seedFromUser(user))
  const [saved, setSaved] = useState<ProfileUpdateInput>(() =>
    seedFromUser(user)
  )
  const [saving, setSaving] = useState(false)

  const role = (user.role ?? "customer") as UserRole
  const roleMeta = ROLE_META[role] ?? ROLE_META.customer
  const dirty =
    form.name !== saved.name ||
    form.phone !== saved.phone ||
    form.address !== saved.address ||
    form.image !== saved.image

  function updateField(field: keyof ProfileUpdateInput, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleReset() {
    setForm(saved)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const name = form.name.trim()

    if (name.length < 2 || name.length > 60) {
      toast.error("Name must be between 2 and 60 characters.")
      return
    }

    if (form.phone.trim().length > 20) {
      toast.error("Phone number must be 20 characters or fewer.")
      return
    }

    if (form.address.trim().length > 160) {
      toast.error("Address must be 160 characters or fewer.")
      return
    }

    const image = form.image.trim()

    if (image && !/^https?:\/\//i.test(image)) {
      toast.error("Profile picture must be an http(s) link.")
      return
    }

    setSaving(true)

    const result = await updateProfileAction({
      name,
      phone: form.phone.trim(),
      address: form.address.trim(),
      image,
    })

    if (result.success) {
      setSaved(result.data)
      setForm(result.data)
      toast.success("Profile updated.")
      await refetch()
    } else {
      toast.error(result.message)
    }

    setSaving(false)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="h-fit rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex flex-col items-center gap-3 text-center">
          <ProfileAvatar
            src={form.image}
            name={form.name || user.name}
            email={user.email}
            className="size-20 text-xl"
          />
          <div className="space-y-1">
            <p className="text-base font-semibold leading-tight">
              {form.name || user.name}
            </p>
            <p className="break-all text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
          <Badge variant="outline" className={roleMeta.badgeClassName}>
            {roleMeta.label}
          </Badge>
        </div>

        <dl className="mt-5 space-y-2 border-t pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Member since</dt>
            <dd className="flex items-center gap-1 font-medium">
              <CalendarIcon className="size-3.5 text-muted-foreground" />
              {formatMemberSince(user.createdAt)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="truncate font-medium" title={user.email}>
              {user.email}
            </dd>
          </div>
        </dl>
      </aside>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="text-sm font-semibold">Profile details</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Your name, contact details and picture show up across the dashboard.
          Email and role are managed by the platform.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <Field
            label="Profile picture URL"
            htmlFor="profile-image"
            hint="Paste a direct http(s) image link. Leave empty to show your initials."
          >
            <Input
              id="profile-image"
              type="url"
              inputMode="url"
              value={form.image}
              onChange={(event) => updateField("image", event.target.value)}
              placeholder="https://example.com/photo.jpg"
              disabled={saving}
              maxLength={500}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="profile-name" required>
              <Input
                id="profile-name"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                disabled={saving}
                maxLength={60}
                required
              />
            </Field>

            <Field label="Phone" htmlFor="profile-phone">
              <Input
                id="profile-phone"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="+880 1700 000000"
                autoComplete="tel"
                disabled={saving}
                maxLength={20}
              />
            </Field>
          </div>

          <Field label="Address" htmlFor="profile-address">
            <textarea
              id="profile-address"
              value={form.address}
              onChange={(event) => updateField("address", event.target.value)}
              placeholder="Street, city, district"
              disabled={saving}
              maxLength={160}
              rows={3}
              className="flex min-h-[76px] w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30"
            />
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <p className="text-xs text-muted-foreground">
              {dirty ? "You have unsaved changes." : "All changes saved."}
            </p>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="gap-2 rounded-none px-4"
                onClick={handleReset}
                disabled={saving || !dirty}
              >
                <RotateCcwIcon className="size-4" />
                Reset
              </Button>
              <Button
                type="submit"
                className="gap-2 rounded-none bg-[#80bd50] px-5 font-semibold text-white hover:bg-[#6da640]"
                disabled={saving || !dirty}
              >
                {saving ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <SaveIcon className="size-4" />
                )}
                Save changes
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

function Header({ title, description }: ProfileFormProps) {
  return (
    <header className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </header>
  )
}

function Field({
  label,
  htmlFor,
  required = false,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/* Large picture with an initials fallback; also catches links that break before hydration. */
function ProfileAvatar({
  src,
  name,
  email,
  className,
}: {
  src: string
  name: string
  email: string
  className?: string
}) {
  const imageRef = useRef<HTMLImageElement>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  useEffect(() => {
    const element = imageRef.current

    if (element?.complete && element.naturalWidth === 0) {
      setFailedSrc(src)
    }
  }, [src])

  const initials = (name || email.split("@")[0] || "?")
    .slice(0, 2)
    .toUpperCase()

  if (!src || failedSrc === src) {
    return (
      <div
        className={cn(
          "flex size-16 shrink-0 items-center justify-center rounded-full bg-[#edf5e7] font-bold text-[#5b8c35]",
          className
        )}
      >
        {initials}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "size-16 shrink-0 overflow-hidden rounded-full bg-muted ring-1 ring-inset ring-black/5",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imageRef}
        src={src}
        alt={name || email}
        onError={() => setFailedSrc(src)}
        className="size-full object-cover"
      />
    </div>
  )
}

function formatMemberSince(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
}
