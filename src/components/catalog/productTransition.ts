// Shared-element page transition for product photos.
//
// A product photo carries the same `view-transition-name` on the card and on
// the detail page, and the browser morphs one into the other. Names must be
// unique on a page, so a card only takes the name while it is the one taking
// part: when it is opening its product, or when it is the product the visitor
// is coming back from.

let lastViewedProductId: string | null = null

export function productPhotoTransitionName(productId: string) {
  return `product-photo-${productId}`
}

export function rememberViewedProduct(productId: string) {
  lastViewedProductId = productId
}

export function isLastViewedProduct(productId: string) {
  return lastViewedProductId === productId
}
