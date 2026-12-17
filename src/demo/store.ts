// Demo store: every account, shop and product of demo mode, kept in this
// browser's localStorage. Pages read it through useDemo(); every change goes
// through the functions below, which check who is allowed to make it (the
// part a real backend would enforce on the server).
import { useSyncExternalStore } from 'react'
import weavingImage from '../assets/handmade-anyaman.jpg'
import productWeaving from '../assets/products/witrove-tas-tenun-1.webp'
import { demoSellerShop } from './demoShop'
import type {
  Account,
  DemoState,
  HoursGroup,
  LogEntry,
  Product,
  SensitiveField,
  Shop,
  ShopNoteField,
} from './types'

const KEY = 'surocraft-demo'
// Raise when the seed changes (store.ts or demoShop.ts): browsers holding
// an older version start over from the new seed.
// 2: the demo seller gets a ready-made live shop. 3: it becomes a crochet shop
const VERSION = 3

/* Helpers ------------------------------------------------------------- */

const newId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

// Not real security (this is a demo in the browser): it only keeps the
// password from sitting in storage as plain text
function hashPassword(text: string) {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (const char of `surocraft:${text}`) {
    const code = char.charCodeAt(0)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

export function accountByEmail(email: string) {
  return (
    state.accounts.find(
      (account) => account.email === normalizeEmail(email),
    ) ?? null
  )
}

export const defaultHours = (): HoursGroup[] => [
  {
    id: 0,
    days: [true, true, true, true, true, true, false],
    open: '09:00',
    close: '17:00',
  },
]

/* Seed ---------------------------------------------------------------- */

export const DEMO_ACCOUNTS = {
  admin: { email: 'admin@surocraft.id', password: 'admin123' },
  seller: { email: 'penjual@surocraft.id', password: 'penjual123' },
}

function seed(): DemoState {
  const now = Date.now()
  const admin: Account = {
    id: 'admin-demo',
    name: 'Admin SuroCraft',
    email: DEMO_ACCOUNTS.admin.email,
    passwordHash: hashPassword(DEMO_ACCOUNTS.admin.password),
    role: 'admin',
    createdAt: now,
  }
  const seller: Account = {
    id: 'seller-demo',
    name: 'Penjual Demo',
    email: DEMO_ACCOUNTS.seller.email,
    passwordHash: hashPassword(DEMO_ACCOUNTS.seller.password),
    role: 'seller',
    createdAt: now,
  }
  // The owner of the sample application below; nobody can sign in as them
  const sampleOwner: Account = {
    id: 'seller-sample',
    name: 'Contoh Pemohon',
    email: 'contoh@surocraft.id',
    passwordHash: '',
    role: 'seller',
    createdAt: now,
  }
  // A made-up application so the admin's queue is not empty on a first
  // visit. Marked as a sample everywhere and never shown in the catalog.
  const sample: Shop = {
    id: 'shop-sample',
    slug: 'contoh-anyaman-fiktif',
    ownerId: sampleOwner.id,
    status: 'pending',
    ownerName: 'Contoh Pemohon (fiktif)',
    name: 'Contoh Anyaman Fiktif',
    category: 'Anyaman',
    story:
      'Pengajuan contoh untuk demo alur admin. Usaha ini tidak nyata: semua datanya dibuat untuk memperlihatkan cara pemeriksaan.',
    logo: weavingImage,
    neighborhood: 'Kenjeran',
    address: 'Contoh alamat, Kec. Kenjeran, Surabaya (fiktif).',
    mapsUrl: 'https://maps.app.goo.gl/contohFiktif',
    hours: defaultHours(),
    hoursText: 'Senin–Sabtu 09.00–17.00, Minggu tutup.',
    whatsapp: '081200000000',
    email: '',
    social: '',
    proofPhotos: [weavingImage],
    samples: [
      {
        name: 'Tas anyaman (contoh)',
        price: 150000,
        materials: 'Eceng gondok',
        photo: productWeaving,
      },
    ],
    nib: '',
    step: 3,
    isSample: true,
    createdAt: now - 86400000,
    submittedAt: now - 86400000,
  }
  // The demo seller already runs a live shop with products, so a judge who
  // signs in as them sees a filled dashboard (see demoShop.ts)
  const demoShop = demoSellerShop(seller.id, admin.id, now)
  return {
    version: VERSION,
    accounts: [admin, seller, sampleOwner],
    shops: [sample, demoShop.shop],
    products: demoShop.products,
    log: [demoShop.log],
    sessionId: null,
    catalogOverrides: {
      inactiveShopIds: [],
      removedProductIds: [],
      shopReasons: {},
      productReasons: {},
    },
    catalogStamp: 0,
  }
}

/* Storage and subscription -------------------------------------------- */

function read(): DemoState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed.version === VERSION) {
        parsed.catalogOverrides = {
          inactiveShopIds: parsed.catalogOverrides?.inactiveShopIds ?? [],
          removedProductIds: parsed.catalogOverrides?.removedProductIds ?? [],
          shopReasons: parsed.catalogOverrides?.shopReasons ?? {},
          productReasons: parsed.catalogOverrides?.productReasons ?? {},
        }
        return parsed
      }
    }
  } catch {
    // unreadable: start over below
  }
  const fresh = seed()
  write(fresh)
  return fresh
}

function write(next: DemoState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    throw new Error(
      'Penyimpanan browser penuh atau tidak tersedia. Coba hapus beberapa data demo.',
    )
  }
}

let state: DemoState = typeof window === 'undefined' ? seed() : read()
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

// Another tab changed the demo data: follow it
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return
    state = read()
    notify()
  })
}

function commit(change: (draft: DemoState) => void, { catalog = false } = {}) {
  const next = structuredClone(state)
  change(next)
  if (catalog) next.catalogStamp += 1
  write(next)
  state = next
  notify()
}

export function getDemoState() {
  return state
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useDemo() {
  return useSyncExternalStore(subscribe, getDemoState, getDemoState)
}

export function useSession() {
  const current = useDemo()
  return current.accounts.find((account) => account.id === current.sessionId) ?? null
}

export const shopOf = (current: DemoState, ownerId: string) =>
  current.shops.find((shop) => shop.ownerId === ownerId)

/* Accounts ------------------------------------------------------------ */

export function registerSeller(name: string, email: string, password: string) {
  const address = normalizeEmail(email)
  if (state.accounts.some((account) => account.email === address)) {
    return 'Email ini sudah terdaftar. Silakan masuk.'
  }
  const account: Account = {
    id: newId(),
    name: name.trim(),
    email: address,
    passwordHash: hashPassword(password),
    role: 'seller',
    createdAt: Date.now(),
  }
  commit((draft) => {
    draft.accounts.push(account)
    draft.sessionId = account.id
  })
  return account
}

export function signIn(email: string, password: string) {
  const account = accountByEmail(email)
  if (!account || account.passwordHash !== hashPassword(password)) return null
  commit((draft) => {
    draft.sessionId = account.id
  })
  return account
}

export function verifyLocalSellerPassword(email: string, password: string) {
  const account = accountByEmail(email)
  return Boolean(
    account &&
      account.role === 'seller' &&
      account.passwordHash &&
      account.passwordHash === hashPassword(password),
  )
}

export function activateSellerSession(email: string) {
  const account = accountByEmail(email)
  if (!account || account.role !== 'seller') return null
  commit((draft) => {
    draft.sessionId = account.id
  })
  return account
}

export function signOut() {
  commit((draft) => {
    draft.sessionId = null
  })
}

function requireRole(role: Account['role']) {
  const account = state.accounts.find((entry) => entry.id === state.sessionId)
  if (!account || account.role !== role) {
    throw new Error('Tidak punya akses untuk tindakan ini.')
  }
  return account
}

/* Seller: the application --------------------------------------------- */

type ShopDraftFields = Partial<
  Omit<
    Shop,
    | 'id'
    | 'slug'
    | 'ownerId'
    | 'status'
    | 'adminNote'
    | 'fieldNotes'
    | 'rejectReason'
    | 'deactivateReason'
    | 'pendingChange'
    | 'isSample'
    | 'createdAt'
    | 'submittedAt'
    | 'decidedAt'
  >
>

const EDITABLE_STATUSES: Shop['status'][] = ['draft', 'needs_fix']

export function saveApplication(fields: ShopDraftFields) {
  const seller = requireRole('seller')
  commit((draft) => {
    const shop = shopOf(draft, seller.id)
    if (!shop) {
      draft.shops.push({
        id: newId(),
        slug: '',
        ownerId: seller.id,
        status: 'draft',
        ownerName: seller.name,
        name: '',
        category: '',
        story: '',
        logo: '',
        neighborhood: '',
        address: '',
        mapsUrl: '',
        hours: defaultHours(),
        hoursText: '',
        whatsapp: '',
        email: seller.email,
        social: '',
        proofPhotos: [],
        samples: [],
        nib: '',
        step: 1,
        createdAt: Date.now(),
        ...fields,
      })
      return
    }
    if (!EDITABLE_STATUSES.includes(shop.status)) {
      throw new Error('Pengajuan ini sedang diperiksa dan belum bisa diubah.')
    }
    Object.assign(shop, fields)
  })
}

export function submitApplication() {
  const seller = requireRole('seller')
  commit((draft) => {
    const shop = shopOf(draft, seller.id)
    if (!shop || !EDITABLE_STATUSES.includes(shop.status)) return
    shop.status = 'pending'
    shop.submittedAt = Date.now()
    shop.adminNote = undefined
  })
}

// After a rejection: start again from the previous answers
export function reopenApplication() {
  const seller = requireRole('seller')
  commit((draft) => {
    const shop = shopOf(draft, seller.id)
    if (!shop || shop.status !== 'rejected') return
    shop.status = 'draft'
    shop.step = 1
    shop.fieldNotes = undefined
  })
}

/* Seller: a live shop ------------------------------------------------- */

type ProfileFields = Partial<
  Pick<Shop, 'story' | 'logo' | 'hours' | 'hoursText' | 'email' | 'social'>
>

function liveShopOfSeller(draft: DemoState) {
  const seller = draft.accounts.find((entry) => entry.id === draft.sessionId)
  const shop = seller && shopOf(draft, seller.id)
  if (!seller || seller.role !== 'seller' || !shop || shop.status !== 'approved') {
    throw new Error('Toko belum aktif.')
  }
  return shop
}

export function updateProfile(fields: ProfileFields) {
  commit(
    (draft) => {
      Object.assign(liveShopOfSeller(draft), fields)
    },
    { catalog: true },
  )
}

export function requestChange(fields: Partial<Pick<Shop, SensitiveField>>) {
  commit((draft) => {
    const shop = liveShopOfSeller(draft)
    shop.pendingChange = { fields, submittedAt: Date.now() }
  })
}

export function cancelChange() {
  commit((draft) => {
    liveShopOfSeller(draft).pendingChange = undefined
  })
}

type ProductFields = Pick<
  Product,
  'name' | 'price' | 'materials' | 'description' | 'photos'
>

export const MAX_PRODUCTS = 30

export function saveProduct(fields: ProductFields, productId?: string) {
  commit(
    (draft) => {
      const shop = liveShopOfSeller(draft)
      if (productId) {
        const product = draft.products.find(
          (entry) => entry.id === productId && entry.shopId === shop.id,
        )
        if (!product) throw new Error('Produk tidak ditemukan.')
        Object.assign(product, fields, { updatedAt: Date.now() })
        return
      }
      if (draft.products.filter((entry) => entry.shopId === shop.id).length >= MAX_PRODUCTS) {
        throw new Error(`Maksimal ${MAX_PRODUCTS} produk per toko.`)
      }
      draft.products.push({
        id: newId(),
        shopId: shop.id,
        status: 'visible',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        ...fields,
      })
    },
    { catalog: true },
  )
}

export function setProductHidden(productId: string, hidden: boolean) {
  commit(
    (draft) => {
      const shop = liveShopOfSeller(draft)
      const product = draft.products.find(
        (entry) => entry.id === productId && entry.shopId === shop.id,
      )
      // a product an admin took down stays down until the admin restores it
      if (!product || product.status === 'removed') return
      product.status = hidden ? 'hidden' : 'visible'
    },
    { catalog: true },
  )
}

export function deleteProduct(productId: string) {
  commit(
    (draft) => {
      const shop = liveShopOfSeller(draft)
      draft.products = draft.products.filter(
        (entry) => !(entry.id === productId && entry.shopId === shop.id),
      )
    },
    { catalog: true },
  )
}

/* Admin --------------------------------------------------------------- */

function adminCommit(
  action: string,
  target: string,
  change: (draft: DemoState) => void,
  note?: string,
) {
  const admin = requireRole('admin')
  commit(
    (draft) => {
      change(draft)
      const entry: LogEntry = {
        id: newId(),
        at: Date.now(),
        adminId: admin.id,
        action,
        target,
        note,
      }
      draft.log.unshift(entry)
    },
    { catalog: true },
  )
}

const findShop = (draft: DemoState, shopId: string) => {
  const shop = draft.shops.find((entry) => entry.id === shopId)
  if (!shop) throw new Error('Toko tidak ditemukan.')
  return shop
}

function catalogOverridesOf(draft: DemoState) {
  if (!draft.catalogOverrides) {
    draft.catalogOverrides = {
      inactiveShopIds: [],
      removedProductIds: [],
      shopReasons: {},
      productReasons: {},
    }
  }
  return draft.catalogOverrides
}

function uniqueSlug(draft: DemoState, name: string, reserved: string[]) {
  const base = slugify(name) || 'toko'
  let slug = base
  for (let n = 2; reserved.includes(slug) || draft.shops.some((s) => s.slug === slug); n += 1) {
    slug = `${base}-${n}`
  }
  return slug
}

// reserved: ids already used by the artisans built into the catalog
export function approveShop(shopId: string, reserved: string[]) {
  const name = state.shops.find((entry) => entry.id === shopId)?.name ?? ''
  adminCommit('Menyetujui toko', name, (draft) => {
    const shop = findShop(draft, shopId)
    if (shop.isSample) {
      throw new Error('Pengajuan contoh tidak bisa disetujui. Ia hanya untuk latihan memeriksa.')
    }
    shop.status = 'approved'
    shop.decidedAt = Date.now()
    shop.fieldNotes = undefined
    shop.adminNote = undefined
    if (!shop.slug) shop.slug = uniqueSlug(draft, shop.name, reserved)
    // the sample products of the application become the shop's first products
    if (!draft.products.some((entry) => entry.shopId === shop.id)) {
      for (const sample of shop.samples) {
        draft.products.push({
          id: newId(),
          shopId: shop.id,
          name: sample.name,
          price: sample.price,
          materials: sample.materials,
          description: `${sample.name} dari ${shop.name}, dibuat dari ${sample.materials.toLowerCase()}.`,
          photos: [sample.photo],
          status: 'visible',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        })
      }
    }
  })
}

export function askForFixes(
  shopId: string,
  note: string,
  fieldNotes: Partial<Record<ShopNoteField, string>>,
) {
  const name = state.shops.find((entry) => entry.id === shopId)?.name ?? ''
  adminCommit(
    'Meminta perbaikan',
    name,
    (draft) => {
      const shop = findShop(draft, shopId)
      shop.status = 'needs_fix'
      shop.adminNote = note
      shop.fieldNotes = fieldNotes
      shop.decidedAt = Date.now()
    },
    note,
  )
}

export function rejectShop(shopId: string, reason: string) {
  const name = state.shops.find((entry) => entry.id === shopId)?.name ?? ''
  adminCommit(
    'Menolak pengajuan',
    name,
    (draft) => {
      const shop = findShop(draft, shopId)
      shop.status = 'rejected'
      shop.rejectReason = reason
      shop.decidedAt = Date.now()
    },
    reason,
  )
}

export function setShopActive(shopId: string, active: boolean, reason = '') {
  const name = state.shops.find((entry) => entry.id === shopId)?.name ?? ''
  adminCommit(
    active ? 'Mengaktifkan kembali toko' : 'Menonaktifkan toko',
    name,
    (draft) => {
      const shop = findShop(draft, shopId)
      shop.status = active ? 'approved' : 'deactivated'
      shop.deactivateReason = active ? undefined : reason
    },
    reason || undefined,
  )
}

export function setCatalogShopActive(
  shopId: string,
  name: string,
  active: boolean,
  reason = '',
) {
  adminCommit(
    active ? 'Mengaktifkan kembali toko katalog' : 'Menonaktifkan toko katalog',
    name,
    (draft) => {
      const overrides = catalogOverridesOf(draft)
      overrides.inactiveShopIds = active
        ? overrides.inactiveShopIds.filter((id) => id !== shopId)
        : [...new Set([...overrides.inactiveShopIds, shopId])]
      if (active) delete overrides.shopReasons[shopId]
      else overrides.shopReasons[shopId] = reason
    },
    reason || undefined,
  )
}

export function setCatalogProductRemoved(
  productId: string,
  name: string,
  removed: boolean,
  reason = '',
) {
  adminCommit(
    removed ? 'Menurunkan produk katalog' : 'Memulihkan produk katalog',
    name,
    (draft) => {
      const overrides = catalogOverridesOf(draft)
      overrides.removedProductIds = removed
        ? [...new Set([...overrides.removedProductIds, productId])]
        : overrides.removedProductIds.filter((id) => id !== productId)
      if (removed) overrides.productReasons[productId] = reason
      else delete overrides.productReasons[productId]
    },
    reason || undefined,
  )
}

export function decideChange(shopId: string, accept: boolean, note = '') {
  const name = state.shops.find((entry) => entry.id === shopId)?.name ?? ''
  adminCommit(
    accept ? 'Menyetujui perubahan data' : 'Menolak perubahan data',
    name,
    (draft) => {
      const shop = findShop(draft, shopId)
      if (accept && shop.pendingChange) Object.assign(shop, shop.pendingChange.fields)
      shop.pendingChange = undefined
      shop.adminNote = accept ? undefined : note
    },
    note || undefined,
  )
}

export function setProductRemoved(productId: string, removed: boolean, reason = '') {
  const name = state.products.find((entry) => entry.id === productId)?.name ?? ''
  adminCommit(
    removed ? 'Menurunkan produk' : 'Memulihkan produk',
    name,
    (draft) => {
      const product = draft.products.find((entry) => entry.id === productId)
      if (!product) throw new Error('Produk tidak ditemukan.')
      product.status = removed ? 'removed' : 'visible'
      product.removedReason = removed ? reason : undefined
    },
    reason || undefined,
  )
}

// Back to the first visit: the demo accounts and the sample application
export function resetDemo() {
  const fresh = seed()
  write(fresh)
  state = fresh
  notify()
}
