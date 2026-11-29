"use server"

import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  API_BASE_URL,
  type AdminUser,
  type Equipment,
  type EquipmentInput,
  type EquipmentStatus,
  type EquipmentUpdateInput,
} from "@/lib/fetch"
import { isUserRole, type UserRole } from "@/lib/roles"

export type ActionResult<T = null> =
  | { success: true; data: T; message?: string }
  | { success: false; message: string }

const MAX_IMAGE_SIZE = 7 * 1024 * 1024

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message === "fetch failed") {
    return `Could not reach the backend at ${API_BASE_URL}. Please make sure the server is running.`
  }

  return error instanceof Error ? error.message : "Something went wrong."
}

/* Reads the signed-in user from Better Auth; the email comes from the session, so the browser cannot fake it. */
async function getOwner() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.email) {
    throw new Error("Please sign in with an owner account.")
  }

  if (session.user.role !== "owner") {
    throw new Error("Only owner accounts can manage equipment.")
  }

  return {
    email: session.user.email,
    name: session.user.name ?? "",
  }
}

/* Reads the signed-in admin from Better Auth; Express re-checks that role in MongoDB before doing anything. */
async function getAdminEmail() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.email) {
    throw new Error("Please sign in to continue.")
  }

  if (session.user.role !== "admin") {
    throw new Error("Only admin accounts can manage users.")
  }

  return session.user.email
}

/** POST /all-equipments — add a new equipment for the signed-in owner. */
export async function createEquipmentAction(
  input: EquipmentInput
): Promise<ActionResult<Equipment>> {
  try {
    const owner = await getOwner()

    const response = await fetch(`${API_BASE_URL}/all-equipments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...input,
        ownerEmail: owner.email,
        ownerName: owner.name,
      }),
      cache: "no-store",
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to add equipment.",
      }
    }

    return {
      success: true,
      data: data as Equipment,
      message: "Equipment added successfully and sent for review.",
    }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    }
  }
}

/** GET /all-equipments?ownerEmail=… — load the signed-in owner's listings. */
export async function getMyEquipmentsAction(): Promise<
  ActionResult<Equipment[]>
> {
  try {
    const owner = await getOwner()

    const response = await fetch(
      `${API_BASE_URL}/all-equipments?ownerEmail=${encodeURIComponent(owner.email)}`,
      { cache: "no-store" }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load your equipment.",
      }
    }

    // Documents created before the availability toggle existed are available.
    const equipments = (data as Equipment[]).map((equipment) => ({
      ...equipment,
      isAvailable: equipment.isAvailable !== false,
    }))

    return { success: true, data: equipments }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

const EQUIPMENT_UPDATE_FIELDS: (keyof EquipmentUpdateInput)[] = [
  "name",
  "description",
  "category",
  "location",
  "price",
  "rentalType",
  "availableQuantity",
  "condition",
  "brand",
  "model",
  "image",
  "terms",
  "isAvailable",
]

/** PATCH /all-equipments/:id — update one of the signed-in owner's listings. */
export async function updateEquipmentAction(
  id: string,
  input: EquipmentUpdateInput
): Promise<ActionResult<Equipment>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    const owner = await getOwner()

    // Only whitelisted fields are forwarded; the owner email comes from the session and status is not editable by owners.
    const changes: Record<string, unknown> = {}

    for (const field of EQUIPMENT_UPDATE_FIELDS) {
      if (input[field] !== undefined) {
        changes[field] = input[field]
      }
    }

    if (Object.keys(changes).length === 0) {
      return { success: false, message: "There is nothing to update." }
    }

    const response = await fetch(
      `${API_BASE_URL}/all-equipments/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...changes, ownerEmail: owner.email }),
        cache: "no-store",
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to update the equipment.",
      }
    }

    return {
      success: true,
      data: {
        ...(data as Equipment),
        isAvailable: (data as Equipment).isAvailable !== false,
      },
      message: "Equipment updated successfully.",
    }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/** DELETE /all-equipments/:id — remove one of the signed-in owner's listings. */
export async function deleteEquipmentAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    const owner = await getOwner()

    const response = await fetch(
      `${API_BASE_URL}/all-equipments/${encodeURIComponent(id)}?ownerEmail=${encodeURIComponent(owner.email)}`,
      { method: "DELETE", cache: "no-store" }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to delete the equipment.",
      }
    }

    return {
      success: true,
      data: null,
      message: data?.message ?? "Equipment deleted successfully.",
    }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/** POST /upload-image — send the image to ImgBB and return its URL. */
export async function uploadEquipmentImageAction(
  formData: FormData
): Promise<ActionResult<string>> {
  try {
    await getOwner()

    const file = formData.get("file")

    if (!(file instanceof File) || file.size === 0) {
      return { success: false, message: "Please choose an image file." }
    }

    if (!file.type.startsWith("image/")) {
      return { success: false, message: "Please choose a valid image file." }
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return {
        success: false,
        message: "Image is too large. Please choose a file under 7 MB.",
      }
    }

    const image = Buffer.from(await file.arrayBuffer()).toString("base64")

    const response = await fetch(`${API_BASE_URL}/upload-image`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image }),
      cache: "no-store",
    })

    const data = await response.json().catch(() => null)

    if (!response.ok || !data?.url) {
      return {
        success: false,
        message: data?.message ?? "Image upload failed.",
      }
    }

    return { success: true, data: data.url as string }
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error),
    }
  }
}

/** GET /all-users — every registered account, for the admin dashboard. */
export async function getAllUsersAction(): Promise<ActionResult<AdminUser[]>> {
  try {
    const adminEmail = await getAdminEmail()

    const response = await fetch(
      `${API_BASE_URL}/all-users?adminEmail=${encodeURIComponent(adminEmail)}`,
      { cache: "no-store" }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load users.",
      }
    }

    return { success: true, data: (data as AdminUser[]) ?? [] }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/** PATCH /all-users/:id/role — promote or demote one account (admin only). */
export async function changeUserRoleAction(
  userId: string,
  role: UserRole
): Promise<ActionResult<AdminUser>> {
  try {
    if (!userId) {
      return { success: false, message: "Missing user id." }
    }

    if (!isUserRole(role)) {
      return { success: false, message: "Invalid role." }
    }

    const adminEmail = await getAdminEmail()

    const response = await fetch(
      `${API_BASE_URL}/all-users/${encodeURIComponent(userId)}/role`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role, adminEmail }),
        cache: "no-store",
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to change the role.",
      }
    }

    return { success: true, data: data as AdminUser }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/** GET /admin-equipments — every listing, whatever its status (admin only). */
export async function getAllEquipmentsAdminAction(): Promise<
  ActionResult<Equipment[]>
> {
  try {
    const adminEmail = await getAdminEmail()

    const response = await fetch(
      `${API_BASE_URL}/admin-equipments?adminEmail=${encodeURIComponent(adminEmail)}`,
      { cache: "no-store" }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load equipment.",
      }
    }

    return { success: true, data: (data as Equipment[]) ?? [] }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/* PATCH /admin-equipments/:id/status — approve or reject a listing; the only path that ever changes status. */
export async function changeEquipmentStatusAction(
  id: string,
  status: EquipmentStatus
): Promise<ActionResult<Equipment>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    if (status !== "pending" && status !== "approved" && status !== "rejected") {
      return { success: false, message: "Invalid status." }
    }

    const adminEmail = await getAdminEmail()

    const response = await fetch(
      `${API_BASE_URL}/admin-equipments/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status, adminEmail }),
        cache: "no-store",
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to change the status.",
      }
    }

    return { success: true, data: data as Equipment }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/** PATCH /admin-equipments/:id — admin edit of listing details. */
export async function adminUpdateEquipmentAction(
  id: string,
  input: EquipmentUpdateInput
): Promise<ActionResult<Equipment>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    const adminEmail = await getAdminEmail()

    // Only whitelisted fields are forwarded; `status` is not one of them.
    const changes: Record<string, unknown> = {}

    for (const field of EQUIPMENT_UPDATE_FIELDS) {
      if (input[field] !== undefined) {
        changes[field] = input[field]
      }
    }

    if (Object.keys(changes).length === 0) {
      return { success: false, message: "There is nothing to update." }
    }

    const response = await fetch(
      `${API_BASE_URL}/admin-equipments/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...changes, adminEmail }),
        cache: "no-store",
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to update the equipment.",
      }
    }

    return { success: true, data: data as Equipment }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/** DELETE /admin-equipments/:id — remove any listing (admin only). */
export async function adminDeleteEquipmentAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    const adminEmail = await getAdminEmail()

    const response = await fetch(
      `${API_BASE_URL}/admin-equipments/${encodeURIComponent(id)}?adminEmail=${encodeURIComponent(adminEmail)}`,
      { method: "DELETE", cache: "no-store" }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to delete the equipment.",
      }
    }

    return { success: true, data: null }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}
