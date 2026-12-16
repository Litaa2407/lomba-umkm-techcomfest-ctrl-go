// Puts the shops an admin approved in demo mode into the public catalog.
// The pages read `artisans` and `products` once, when their module loads, so
// this runs before the app is imported (main.tsx) and the page reloads when
// the demo catalog changes later (Layout.tsx).
import {
  artisans,
  products,
  type Artisan,
  type CraftCategory,
  type CraftProduct,
  type ProductImage,
} from '../data/products'
import { photoUrl } from './photos'
import { getDemoState } from './store'
import type { Shop } from './types'

const SKIP_INTRO_KEY = 'sc-skip-intro'

export const builtInArtisanIds = artisans.map((artisan) => artisan.id)

export function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('62')) return digits
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}

function toArtisan(shop: Shop): Artisan {
  return {
    id: shop.slug,
    name: shop.name,
    specialty: shop.category as CraftCategory,
    area: shop.neighborhood,
    neighborhood: shop.neighborhood,
    address: shop.address,
    operatingHours: shop.hoursText,
    gmaps_url: shop.mapsUrl,
    logo: photoUrl(shop.logo),
    story: shop.story,
    whatsappNumber: waNumber(shop.whatsapp),
    isDemo: true,
  }
}

let stamp = -1

export function syncCatalog() {
  const state = getDemoState()
  stamp = state.catalogStamp
  const live = state.shops.filter(
    (shop) => shop.status === 'approved' && shop.slug && !shop.isSample,
  )
  for (const shop of live) {
    if (artisans.some((artisan) => artisan.id === shop.slug)) continue
    const artisan = toArtisan(shop)
    artisans.push(artisan)
    for (const product of state.products) {
      if (product.shopId !== shop.id || product.status !== 'visible') continue
      if (product.photos.length === 0) continue
      const images = product.photos.map(
        (photo, index): ProductImage => ({
          src: photoUrl(photo),
          alt: `Foto ${product.name}${index > 0 ? ` ${index + 1}` : ''}`,
        }),
      ) as CraftProduct['images']
      products.push({
        id: `${shop.slug}-${product.id}`,
        name: product.name,
        category: artisan.specialty,
        price: product.price,
        description: product.description,
        materials: product.materials,
        gmaps_url: shop.mapsUrl,
        artisan,
        images,
      })
    }
  }
}

// Something the catalog shows changed since this page was loaded
export const catalogIsStale = () => getDemoState().catalogStamp !== stamp

// A reload that rebuilds the catalog skips the loading screen: the visitor
// already saw it in this tab
export function reloadInto(path: string) {
  sessionStorage.setItem(SKIP_INTRO_KEY, '1')
  window.location.assign(path)
}

export const skipIntro = (() => {
  if (typeof window === 'undefined') return false
  const skip = sessionStorage.getItem(SKIP_INTRO_KEY) === '1'
  sessionStorage.removeItem(SKIP_INTRO_KEY)
  return skip
})()
