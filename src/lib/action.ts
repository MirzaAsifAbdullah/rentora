"use server"

import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  API_BASE_URL,
  type AdminRental,
  type AdminStats,
  type AdminUser,
  type CustomerRental,
  type Equipment,
  type EquipmentInput,
  type EquipmentStatus,
  type EquipmentUpdateInput,
  type OwnerRental,
  type OwnerRentalStatus,
  type OwnerStats,
  type RentalBookingStatus,
  type WishlistEntry,
  type WishlistItem,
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

/* Fetches a JWT (for Express API) using the current session cookies/headers. */
async function getServerAuthToken(): Promise<string | null> {
  try {
    const baseURL =
      process.env.BETTER_AUTH_URL ||
      (process.env.NODE_ENV === "development"
        ? "http://localhost:3000"
        : "");
    const response = await fetch(`${baseURL}/api/auth/token`, {
      method: "GET",
      headers: await headers(),
      cache: "no-store",
    });
    if (!response.ok) {
      // Status code only — never the cookies or the response body.
      console.warn(`[auth] GET /api/auth/token returned ${response.status}`);
      return null;
    }
    const data = (await response.json().catch(() => null)) as { token?: string } | null;
    if (!data?.token) {
      console.warn("[auth] GET /api/auth/token returned no token");
      return null;
    }
    return data.token;
  } catch (error) {
    // Error name only — never headers, cookies or the token.
    console.error(
      `[auth] GET /api/auth/token failed: ${error instanceof Error ? error.name : "unknown error"}`
    );
    return null;
  }
}

/* Reads the signed-in customer from Better Auth; only their own email is sent to Express. */
async function getCustomer() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.email) {
    throw new Error("Please sign in with a customer account.")
  }

  if (session.user.role !== "customer") {
    throw new Error("Only customer accounts can view their rentals.")
  }

  return session.user.email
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

/* Reads the signed-in user from Better Auth; any role may use the wishlist, and the email never comes from the browser. */
async function getSessionEmail() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.email) {
    throw new Error("Please sign in to use your wishlist.")
  }

  return session.user.email
}

export async function getWishlistAction(): Promise<
  ActionResult<WishlistItem[]>
> {
  try {
    const email = await getSessionEmail()
    const token = await getServerAuthToken()
    const response = await fetch(
      `${API_BASE_URL}/wishlist/${encodeURIComponent(email)}`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    if (!response.ok) {
      const data = await response.json().catch(() => null)
      return {
        success: false,
        message: (data as { message?: string } | null)?.message ?? "Failed to load the wishlist.",
      }
    }

    const items = (await response.json()) as WishlistItem[]
    return {
      success: true,
      data: items.map((item) => ({
        ...item,
        equipment: {
          ...item.equipment,
          isAvailable: item.equipment.isAvailable !== false,
        },
      })),
    }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function addToWishlistAction(
  equipmentId: string
): Promise<ActionResult<WishlistEntry>> {
  try {
    if (!equipmentId) {
      return { success: false, message: "Missing equipment id." }
    }

    await getSessionEmail()
    const token = await getServerAuthToken()

    const response = await fetch(`${API_BASE_URL}/wishlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ equipmentId }),
      cache: "no-store",
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to add to your wishlist.",
      }
    }

    return {
      success: true,
      data: data as WishlistEntry,
      message: "Added to wishlist.",
    }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function removeFromWishlistAction(
  wishlistId: string
): Promise<ActionResult<null>> {
  try {
    if (!wishlistId) {
      return { success: false, message: "Missing wishlist item id." }
    }

    await getSessionEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/wishlist/${encodeURIComponent(wishlistId)}`,
      {
        method: "DELETE",
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to remove the wishlist item.",
      }
    }

    return {
      success: true,
      data: null,
      message: data?.message ?? "Removed from wishlist.",
    }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function createEquipmentAction(
  input: EquipmentInput
): Promise<ActionResult<Equipment>> {
  try {
    await getOwner()
    const token = await getServerAuthToken()
    const response = await fetch(`${API_BASE_URL}/all-equipments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        ...input,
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

export async function getMyEquipmentsAction(): Promise<
  ActionResult<Equipment[]>
> {
  try {
    await getOwner()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/owner-equipments`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load your equipment.",
      }
    }

    const equipments = (data as Equipment[]).map((equipment) => ({
      ...equipment,
      isAvailable: equipment.isAvailable !== false,
    }))

    return { success: true, data: equipments }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function getOwnerRentalsAction(): Promise<ActionResult<OwnerRental[]>> {
  try {
    await getOwner()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/owner-rentals`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load your rentals.",
      }
    }

    return { success: true, data: data as OwnerRental[] }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function getCustomerRentalsAction(): Promise<
  ActionResult<CustomerRental[]>
> {
  try {
    await getCustomer()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/customer-rentals`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load your rentals.",
      }
    }

    return { success: true, data: data as CustomerRental[] }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function changeOwnerRentalStatusAction(
  id: string,
  rentalStatus: OwnerRentalStatus
): Promise<ActionResult<OwnerRental>> {
  try {
    await getOwner()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/owner-rentals/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ rentalStatus }),
        cache: "no-store",
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to change the booking status.",
      }
    }

    return { success: true, data: data as OwnerRental }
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

export async function updateEquipmentAction(
  id: string,
  input: EquipmentUpdateInput
): Promise<ActionResult<Equipment>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    await getOwner()

    const changes: Record<string, unknown> = {}

    for (const field of EQUIPMENT_UPDATE_FIELDS) {
      if (input[field] !== undefined) {
        changes[field] = input[field]
      }
    }

    if (Object.keys(changes).length === 0) {
      return { success: false, message: "There is nothing to update." }
    }

    const token = await getServerAuthToken()
    const response = await fetch(
      `${API_BASE_URL}/all-equipments/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ ...changes }),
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

export async function deleteEquipmentAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    await getOwner()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/all-equipments/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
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

export async function uploadEquipmentImageAction(
  formData: FormData
): Promise<ActionResult<string>> {
  try {
    await getOwner()
    const token = await getServerAuthToken()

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
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

export async function getAllUsersAction(): Promise<ActionResult<AdminUser[]>> {
  try {
    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/all-users`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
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

    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/all-users/${encodeURIComponent(userId)}/role`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ role }),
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

export async function getAllEquipmentsAdminAction(): Promise<
  ActionResult<Equipment[]>
> {
  try {
    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/admin-equipments`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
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

    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/admin-equipments/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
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

export async function adminUpdateEquipmentAction(
  id: string,
  input: EquipmentUpdateInput
): Promise<ActionResult<Equipment>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    await getAdminEmail()
    const token = await getServerAuthToken()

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
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ ...changes }),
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

export async function adminDeleteEquipmentAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    if (!id) {
      return { success: false, message: "Missing equipment id." }
    }

    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/admin-equipments/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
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

export async function getAllRentalsAdminAction(): Promise<
  ActionResult<AdminRental[]>
> {
  try {
    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/admin-rentals`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load rentals.",
      }
    }

    return { success: true, data: (data as AdminRental[]) ?? [] }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

/* PATCH /admin-rentals/:id/status — moves a booking through its lifecycle; payment status is never sent, only the Stripe webhook writes it. */
export async function changeRentalStatusAction(
  id: string,
  rentalStatus: RentalBookingStatus
): Promise<ActionResult<AdminRental>> {
  try {
    if (!id) {
      return { success: false, message: "Missing rental id." }
    }

    const allowed: RentalBookingStatus[] = [
      "pending",
      "confirmed",
      "active",
      "completed",
      "cancelled",
    ]

    if (!allowed.includes(rentalStatus)) {
      return { success: false, message: "Invalid rental status." }
    }

    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/admin-rentals/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ rentalStatus }),
        cache: "no-store",
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to change the rental status.",
      }
    }

    return { success: true, data: data as AdminRental }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function getAdminStatsAction(): Promise<ActionResult<AdminStats>> {
  try {
    await getAdminEmail()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/admin-stats`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load stats.",
      }
    }

    return { success: true, data: data as AdminStats }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export async function getOwnerStatsAction(): Promise<ActionResult<OwnerStats>> {
  try {
    await getOwner()
    const token = await getServerAuthToken()

    const response = await fetch(
      `${API_BASE_URL}/owner-stats`,
      {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        success: false,
        message: data?.message ?? "Failed to load stats.",
      }
    }

    return { success: true, data: data as OwnerStats }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}

export type ProfileUpdateInput = {
  name: string
  phone: string
  address: string
  image: string
}

/* Updates the signed-in user's own profile through Better Auth; the user id comes from the session cookie and `role` is never accepted (input:false in auth.ts). */
export async function updateProfileAction(
  input: ProfileUpdateInput
): Promise<ActionResult<ProfileUpdateInput>> {
  try {
    const requestHeaders = await headers()
    const session = await auth.api.getSession({ headers: requestHeaders })

    if (!session?.user?.email) {
      return {
        success: false,
        message: "Please sign in to update your profile.",
      }
    }

    const name = input.name.trim()
    const phone = input.phone.trim()
    const address = input.address.trim()
    const image = input.image.trim()

    if (name.length < 2 || name.length > 60) {
      return {
        success: false,
        message: "Name must be between 2 and 60 characters.",
      }
    }

    if (phone.length > 20) {
      return {
        success: false,
        message: "Phone number must be 20 characters or fewer.",
      }
    }

    if (address.length > 160) {
      return { success: false, message: "Address must be 160 characters or fewer." }
    }

    if (image && !/^https?:\/\//i.test(image)) {
      return {
        success: false,
        message: "Profile picture must be an http(s) link.",
      }
    }

    await auth.api.updateUser({
      body: { name, phone, address, image: image || null },
      headers: requestHeaders,
    })

    return { success: true, data: { name, phone, address, image } }
  } catch (error) {
    return { success: false, message: getErrorMessage(error) }
  }
}
