import type { UserRole } from "@/lib/roles"

export const EQUIPMENT_CATEGORIES = [
  { value: "construction", label: "Construction & Heavy Equipment" },
  { value: "power-tools", label: "Power Tools" },
  { value: "garden-outdoor", label: "Garden & Outdoor" },
  { value: "agriculture", label: "Agriculture Equipment" },
  { value: "photography-video", label: "Photography & Video" },
  { value: "audio-dj", label: "Audio & DJ" },
  { value: "event-party", label: "Event & Party" },
  { value: "cleaning", label: "Cleaning Equipment" },
  { value: "automotive", label: "Automotive & Transport" },
  { value: "electronics", label: "Electronics" },
  { value: "camping", label: "Camping & Hiking" },
  { value: "sports-fitness", label: "Sports & Fitness" },
  { value: "other", label: "Other" },
] as const

export const RENTAL_TYPES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
] as const

export const EQUIPMENT_CONDITIONS = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
] as const

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number]["value"]
export type RentalType = (typeof RENTAL_TYPES)[number]["value"]
export type EquipmentCondition =
  (typeof EQUIPMENT_CONDITIONS)[number]["value"]
export type EquipmentStatus = "pending" | "approved" | "rejected"

export type Equipment = {
  _id: string
  name: string
  description: string
  category: EquipmentCategory
  location: string
  price: number
  rentalType: RentalType
  availableQuantity: number
  condition: EquipmentCondition
  brand: string
  model: string
  image: string
  terms: string
  status: EquipmentStatus
  isAvailable: boolean
  ownerEmail: string
  ownerName?: string
  createdAt: string
}

export type EquipmentInput = {
  name: string
  description: string
  category: EquipmentCategory
  location: string
  price: number
  rentalType: RentalType
  availableQuantity: number
  condition: EquipmentCondition
  brand: string
  model: string
  image: string
  terms: string
}

export type EquipmentUpdateInput = Partial<EquipmentInput> & {
  isAvailable?: boolean
}

export type AdminUser = {
  _id: string
  name: string
  email: string
  role: UserRole
  image: string
  createdAt: string | null
}

/** Payment outcome of a booking. Only the Stripe webhook ever writes it. */
export type RentalPaymentStatus = "pending" | "paid" | "failed" | "cancelled"

export type RentalBookingStatus =
  | "pending"
  | "needs_review"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled"

export type AdminRental = {
  _id: string
  equipmentId: string
  equipmentName: string
  customerName: string
  customerEmail: string
  customerImage: string
  ownerName: string
  ownerEmail: string
  ownerImage: string
  startDate: string
  endDate: string
  days: number
  quantity: number
  unitPrice: number | null
  totalPrice: number
  currency: string
  paymentStatus: RentalPaymentStatus
  rentalStatus: RentalBookingStatus
  availabilityConflict: boolean
  createdAt: string | null
}

export type OwnerRentalStatus = "confirmed" | "completed" | "cancelled"

export type OwnerRental = {
  _id: string
  equipmentId: string
  equipmentName: string
  customerName: string
  customerEmail: string
  phone: string
  address: string
  instructions: string
  startDate: string
  endDate: string
  days: number
  quantity: number
  totalPrice: number
  currency: string
  paymentStatus: RentalPaymentStatus
  rentalStatus: RentalBookingStatus
  createdAt: string | null
}

/** A booking as seen by the customer who placed it. */
export type CustomerRental = {
  _id: string
  equipmentId: string
  equipmentName: string
  startDate: string
  endDate: string
  days: number
  quantity: number
  totalPrice: number
  currency: string
  paymentStatus: RentalPaymentStatus
  rentalStatus: RentalBookingStatus
  createdAt: string | null
}

export type AdminStats = {
  customers: number
  owners: number
  admins: number
  todayAmount: number
  todayCount: number
  allTimeAmount: number
  allTimeCount: number
}

export type OwnerStats = {
  todayAmount: number
  todayCount: number
  allTimeAmount: number
  allTimeCount: number
  liveCount: number
  pendingCount: number
}

/** A wishlist row as stored in MongoDB. */
export type WishlistEntry = {
  _id: string
  equipmentId: string
  createdAt: string | null
}

/** A wishlist row joined with the saved equipment. */
export type WishlistItem = WishlistEntry & {
  equipment: Equipment
}

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "")

export const EQUIPMENT_PAGE_SIZE = 9

export const EQUIPMENT_SORT_OPTIONS = [
  { value: "newest", label: "Recently Added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const

export type EquipmentSort = (typeof EQUIPMENT_SORT_OPTIONS)[number]["value"]

/* URL-backed state of the public listing; every value is a string so it round-trips through searchParams. */
export type EquipmentFilters = {
  search: string
  categories: EquipmentCategory[]
  location: string
  rentalTypes: RentalType[]
  minPrice: string
  maxPrice: string
  availableOnly: boolean
  sort: EquipmentSort
  page: number
}

export type EquipmentListResponse = {
  items: Equipment[]
  total: number
  page: number
  limit: number
  totalPages: number
}

const CATEGORY_VALUES = new Set<string>(
  EQUIPMENT_CATEGORIES.map((category) => category.value)
)
const RENTAL_TYPE_VALUES = new Set<string>(
  RENTAL_TYPES.map((rentalType) => rentalType.value)
)
const SORT_VALUES = new Set<string>(
  EQUIPMENT_SORT_OPTIONS.map((option) => option.value)
)

/* Category values written by older versions of the owner form; still in the database, so the UI normalises them. */
export const LEGACY_CATEGORY_ALIASES: Record<string, EquipmentCategory> = {
  "tools-equipment": "power-tools",
  "outdoor-equipment": "camping",
  photography: "photography-video",
  "construction-equipment": "construction",
  garden: "garden-outdoor",
  audio: "audio-dj",
  event: "event-party",
  "cleaning-equipment": "cleaning",
  "automotive-transport": "automotive",
  sports: "sports-fitness",
}

/** Legacy categories grouped by the canonical category they belong to. */
const CATEGORY_QUERY_ALIASES = Object.entries(LEGACY_CATEGORY_ALIASES).reduce<
  Record<string, string[]>
>((aliases, [legacy, canonical]) => {
  aliases[canonical] = [...(aliases[canonical] ?? []), legacy]

  return aliases
}, {})

function readString(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? ""
  }

  return value ?? ""
}

/** Accepts `category=a,b` as well as repeated `category=a&category=b`. */
function readList(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value : [value]

  return raw
    .flatMap((entry) => (entry ? entry.split(",") : []))
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function isEquipmentCategory(value: string): value is EquipmentCategory {
  return CATEGORY_VALUES.has(value)
}

export function normalizeEquipmentCategory(
  value: string
): EquipmentCategory | null {
  if (isEquipmentCategory(value)) {
    return value
  }

  return LEGACY_CATEGORY_ALIASES[value] ?? null
}

function isRentalType(value: string): value is RentalType {
  return RENTAL_TYPE_VALUES.has(value)
}

function isEquipmentSort(value: string): value is EquipmentSort {
  return SORT_VALUES.has(value)
}

export function parseEquipmentFilters(
  params: Record<string, string | string[] | undefined>
): EquipmentFilters {
  const sort = readString(params.sort)
  const page = Number.parseInt(readString(params.page), 10)
  const categories = readList(params.category)
    .map(normalizeEquipmentCategory)
    .filter((category): category is EquipmentCategory => category !== null)

  return {
    search: readString(params.search).trim(),
    categories: Array.from(new Set(categories)),
    location: readString(params.location).trim(),
    rentalTypes: readList(params.rentalType).filter(isRentalType),
    minPrice: readString(params.minPrice).trim(),
    maxPrice: readString(params.maxPrice).trim(),
    availableOnly:
      readString(params.available) === "1" ||
      readString(params.available) === "true",
    sort: isEquipmentSort(sort) ? sort : "newest",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

export function buildEquipmentSearchParams(filters: EquipmentFilters) {
  const params = new URLSearchParams()

  if (filters.search) {
    params.set("search", filters.search)
  }

  if (filters.categories.length > 0) {
    params.set("category", filters.categories.join(","))
  }

  if (filters.location) {
    params.set("location", filters.location)
  }

  if (filters.rentalTypes.length > 0) {
    params.set("rentalType", filters.rentalTypes.join(","))
  }

  if (filters.minPrice) {
    params.set("minPrice", filters.minPrice)
  }

  if (filters.maxPrice) {
    params.set("maxPrice", filters.maxPrice)
  }

  if (filters.availableOnly) {
    params.set("available", "1")
  }

  if (filters.sort !== "newest") {
    params.set("sort", filters.sort)
  }

  if (filters.page > 1) {
    params.set("page", String(filters.page))
  }

  return params
}

/* Same as buildEquipmentSearchParams but expands a category into the legacy values older listings stored. */
export function buildEquipmentApiSearchParams(filters: EquipmentFilters) {
  const params = buildEquipmentSearchParams(filters)

  if (filters.categories.length > 0) {
    params.set(
      "category",
      filters.categories
        .flatMap((category) => [
          category,
          ...(CATEGORY_QUERY_ALIASES[category] ?? []),
        ])
        .join(",")
    )
  }

  return params
}

export function countActiveFilters(filters: EquipmentFilters) {
  return (
    (filters.search ? 1 : 0) +
    filters.categories.length +
    (filters.location ? 1 : 0) +
    filters.rentalTypes.length +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.availableOnly ? 1 : 0)
  )
}

/* Without an email it returns approved equipment (public marketplace); with one it returns that owner's listings. */
export async function getEquipments(
  ownerEmail?: string
): Promise<Equipment[]> {
  const query = ownerEmail
    ? `?ownerEmail=${encodeURIComponent(ownerEmail)}`
    : ""

  const response = await fetch(`${API_BASE_URL}/all-equipments${query}`, {
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error("Failed to get equipments.")
  }

  const equipments = (await response.json()) as Equipment[]

  return equipments.map((equipment) => ({
    ...equipment,
    isAvailable: equipment.isAvailable !== false,
  }))
}

export async function getEquipmentList(
  filters: EquipmentFilters
): Promise<EquipmentListResponse> {
  const params = buildEquipmentApiSearchParams(filters)
  params.set("paginate", "true")
  params.set("limit", String(EQUIPMENT_PAGE_SIZE))

  const response = await fetch(
    `${API_BASE_URL}/equipment-search?${params.toString()}`,
    { cache: "no-store" }
  )

  if (!response.ok) {
    throw new Error("Failed to load equipment.")
  }

  const data = (await response.json()) as
    | EquipmentListResponse
    | Equipment[]

  // Keep the page usable if an older backend still returns a plain array.
  if (Array.isArray(data)) {
    const items = data.map((equipment) => ({
      ...equipment,
      isAvailable: equipment.isAvailable !== false,
    }))

    return {
      items,
      total: items.length,
      page: 1,
      limit: items.length,
      totalPages: 1,
    }
  }

  return {
    items: (data.items ?? []).map((equipment) => ({
      ...equipment,
      isAvailable: equipment.isAvailable !== false,
    })),
    total: data.total ?? 0,
    page: data.page ?? 1,
    limit: data.limit ?? EQUIPMENT_PAGE_SIZE,
    totalPages: data.totalPages ?? 1,
  }
}

export async function getFeaturedEquipment(
  limit = 6
): Promise<Equipment[]> {
  const params = new URLSearchParams({
    paginate: "true",
    limit: String(limit),
    sort: "newest",
  })

  const response = await fetch(
    `${API_BASE_URL}/equipment-search?${params.toString()}`,
    { cache: "no-store" }
  )

  if (!response.ok) {
    throw new Error("Failed to load featured equipment.")
  }

  const data = (await response.json()) as
    | EquipmentListResponse
    | Equipment[]

  // The backend already applies `limit` in MongoDB; the slice only guards older array responses.
  const items = Array.isArray(data) ? data : (data.items ?? [])

  return items.slice(0, limit).map((equipment) => ({
    ...equipment,
    isAvailable: equipment.isAvailable !== false,
  }))
}

/* Bearer header for Express routes protected by verifyToken; null/empty simply omits it. */
function bearerHeaders(token?: string | null): Record<string, string> | undefined {
  return token ? { Authorization: `Bearer ${token}` } : undefined
}

export async function getWishlist(
  email: string,
  token?: string | null
): Promise<WishlistItem[]> {
  const response = await fetch(
    `${API_BASE_URL}/wishlist/${encodeURIComponent(email)}`,
    { cache: "no-store", headers: bearerHeaders(token) }
  )

  if (!response.ok) {
    throw new Error("Failed to load the wishlist.")
  }

  const items = (await response.json()) as WishlistItem[]

  return items.map((item) => ({
    ...item,
    equipment: {
      ...item.equipment,
      isAvailable: item.equipment.isAvailable !== false,
    },
  }))
}

export async function getEquipmentById(
  id: string,
  token?: string | null
): Promise<Equipment | null> {
  const response = await fetch(
    `${API_BASE_URL}/all-equipments/${encodeURIComponent(id)}`,
    { cache: "no-store", headers: bearerHeaders(token) }
  )

  if (response.status === 404 || response.status === 401) {
    // 401 means the token was missing/expired; surface it as a load failure below.
    if (response.status === 401) {
      throw new Error("Unauthorized: please sign in again.")
    }
    return null
  }

  if (!response.ok) {
    throw new Error("Failed to load the equipment.")
  }

  const equipment = (await response.json()) as Equipment

  return {
    ...equipment,
    isAvailable: equipment.isAvailable !== false,
  }
}

export type EquipmentAvailability = {
  equipmentId: string
  totalQuantity: number
  reservedQuantity: number
  availableQuantity: number
  startDate: string
  endDate: string
}

export async function getEquipmentAvailability(
  id: string,
  startDate: string,
  endDate: string,
  signal?: AbortSignal
): Promise<EquipmentAvailability> {
  const params = new URLSearchParams({ startDate, endDate })

  const response = await fetch(
    `${API_BASE_URL}/all-equipments/${encodeURIComponent(id)}/availability?${params.toString()}`,
    { cache: "no-store", signal }
  )

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as
      | { message?: string }
      | null

    throw new Error(data?.message ?? "Failed to check availability.")
  }

  return (await response.json()) as EquipmentAvailability
}
