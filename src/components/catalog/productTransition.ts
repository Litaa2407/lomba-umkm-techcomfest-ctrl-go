// Shared-element page transition for product photos.
//
// A product photo carries the same `view-transition-name` on the card and on
// the detail page, and the browser morphs one into the other. Names must be
// unique on a page, so a card only takes the name while it is the one taking
// part: when it is opening its product, or when it is the product the visitor
// is coming back from.

let lastViewedProductId: string | null = null
let clickedProductId: string | null = null

export function productPhotoTransitionName(productId: string) {
  return `product-photo-${productId}`
}

export function rememberViewedProduct(productId: string) {
  lastViewedProductId = productId
}

export function isLastViewedProduct(productId: string) {
  return lastViewedProductId === productId
}

// The card that was just clicked. Back to a product page also counts as
// "opening" it, and then no card should fly.
export function rememberClickedProduct(productId: string | null) {
  clickedProductId = productId
}

export function isClickedProduct(productId: string) {
  return clickedProductId === productId
}

// Shared-element transition for an artisan's logo: from the "Dibuat oleh"
// card on a product page to the logo at the top of the artisan's page, and
// back again with Back.
let makerJumpArtisanId: string | null = null

export function artisanLogoTransitionName(artisanId: string) {
  return `artisan-logo-${artisanId}`
}

export function rememberMakerJump(artisanId: string | null) {
  makerJumpArtisanId = artisanId
}

export function isMakerJump(artisanId: string) {
  return makerJumpArtisanId === artisanId
}

export function lastViewedProduct() {
  return lastViewedProductId
}
