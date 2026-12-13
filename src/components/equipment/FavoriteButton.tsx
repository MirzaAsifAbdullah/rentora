"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { HeartIcon } from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { addToWishlistAction, removeFromWishlistAction } from "@/lib/action"
import { authClient } from "@/lib/auth-client"

type FavoriteButtonProps = {
  equipmentId: string
  equipmentName: string
  initialWishlistId?: string
  onRemoved?: () => void
}

export function FavoriteButton({
  equipmentId,
  equipmentName,
  initialWishlistId,
  onRemoved,
}: FavoriteButtonProps) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [wishlistId, setWishlistId] = useState(initialWishlistId)
  const [saving, setSaving] = useState(false)

  const role = (session?.user as { role?: string } | undefined)?.role

  // The wishlist API is customer-only, so other roles never see the heart.
  if (role === "owner" || role === "admin") {
    return null
  }

  const saved = Boolean(wishlistId)

  async function handleClick() {
    if (!session?.user) {
      toast.info("Sign in to save equipment to your wishlist.")
      router.push("/sign-in")
      return
    }

    if (saving) {
      return
    }

    setSaving(true)

    if (saved && wishlistId) {
      const result = await removeFromWishlistAction(wishlistId)
      setSaving(false)

      if (!result.success) {
        toast.error(result.message)
        return
      }

      setWishlistId(undefined)
      toast.success("Removed from wishlist.")
      onRemoved?.()
      return
    }

    const result = await addToWishlistAction(equipmentId)
    setSaving(false)

    if (!result.success) {
      toast.error(result.message)
      return
    }

    setWishlistId(result.data._id)
    toast.success("Added to wishlist.")
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      onClick={handleClick}
      disabled={isPending || saving}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${equipmentName} from your wishlist`
          : `Save ${equipmentName} to your wishlist`
      }
      title={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "group/heart size-9 rounded-full border border-white/70 bg-white/90 text-zinc-700 shadow-sm backdrop-blur hover:border-white hover:bg-white hover:text-rose-500 focus-visible:ring-white/70",
        saved && "border-white bg-white text-rose-500 hover:bg-white hover:text-rose-500"
      )}
    >
      <HeartIcon
        className={cn(
          "size-4 transition-transform group-hover/heart:scale-110",
          saved && "fill-rose-500"
        )}
      />
    </Button>
  )
}
