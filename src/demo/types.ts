// Demo mode: sellers, shops and products kept in this browser only
// (localStorage, photos in IndexedDB). A prototype of the seller and admin
// flow, not a real backend: see docs/ or the /masuk page notice.
import type { CraftCategory } from '../data/products'

export type Role = 'seller' | 'admin'

export type Account = {
  id: string
  name: string
  email: string
  passwordHash: string
  role: Role
  createdAt: number
}

// One row of the weekly schedule: days (Senin first) sharing one opening time
export type HoursGroup = {
  id: number
  days: boolean[]
  open: string
  close: string
}

export type ShopStatus =
  | 'draft'
  | 'pending'
  | 'needs_fix'
  | 'rejected'
  | 'approved'
  | 'deactivated'

// Fields only an admin may change on a live shop: a scammer taking over a
// trusted shop would change these first
export const SENSITIVE_FIELDS = [
  'name',
  'category',
  'neighborhood',
  'address',
  'mapsUrl',
  'whatsapp',
] as const

export type SensitiveField = (typeof SENSITIVE_FIELDS)[number]

export type SampleProduct = {
  name: string
  price: number
  materials: string
  photo: string
}

export type Shop = {
  id: string
  slug: string
  ownerId: string
  status: ShopStatus
  ownerName: string
  name: string
  category: CraftCategory | ''
  story: string
  logo: string
  neighborhood: string
  address: string
  mapsUrl: string
  hours: HoursGroup[]
  hoursText: string
  whatsapp: string
  email: string
  social: string
  proofPhotos: string[]
  samples: SampleProduct[]
  nib: string
  // the furthest step of the application filled in (1–3)
  step: number
  adminNote?: string
  fieldNotes?: Partial<Record<ShopNoteField, string>>
  rejectReason?: string
  deactivateReason?: string
  pendingChange?: {
    fields: Partial<Pick<Shop, SensitiveField>>
    submittedAt: number
  }
  // a fictional application shipped with the demo, never shown publicly
  isSample?: boolean
  createdAt: number
  submittedAt?: number
  decidedAt?: number
}

// Parts of an application an admin can ask to be fixed
export const SHOP_NOTE_FIELDS = {
  name: 'Nama UMKM',
  logo: 'Logo toko',
  story: 'Cerita usaha',
  address: 'Alamat',
  mapsUrl: 'Tautan Google Maps',
  whatsapp: 'Nomor WhatsApp',
  proofPhotos: 'Foto tempat usaha',
  samples: 'Contoh produk',
} as const

export type ShopNoteField = keyof typeof SHOP_NOTE_FIELDS

export type ProductStatus = 'visible' | 'hidden' | 'removed'

export type Product = {
  id: string
  shopId: string
  name: string
  price: number
  materials: string
  description: string
  photos: string[]
  status: ProductStatus
  removedReason?: string
  createdAt: number
  updatedAt: number
}

export type LogEntry = {
  id: string
  at: number
  adminId: string
  action: string
  target: string
  note?: string
}

export type DemoState = {
  version: number
  accounts: Account[]
  shops: Shop[]
  products: Product[]
  log: LogEntry[]
  sessionId: string | null
  catalogOverrides?: {
    inactiveShopIds: string[]
    removedProductIds: string[]
    shopReasons: Record<string, string>
    productReasons: Record<string, string>
  }
  // goes up whenever something the public catalog shows changes
  catalogStamp: number
}
