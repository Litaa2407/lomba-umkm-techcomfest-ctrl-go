import type { CraftProduct } from '../../data/products'

const lowercase = (value: string) => value.toLocaleLowerCase('id-ID')

export function searchTokens(query: string) {
  return lowercase(query).split(/\s+/).filter(Boolean)
}

function searchableText(product: CraftProduct) {
  return lowercase(
    [
      product.name,
      product.category,
      product.materials,
      product.artisan.name,
      product.artisan.neighborhood,
    ].join(' '),
  )
}

const textCache = new WeakMap<CraftProduct, string>()

function textOf(product: CraftProduct) {
  let text = textCache.get(product)
  if (text === undefined) {
    text = searchableText(product)
    textCache.set(product, text)
  }
  return text
}

// Words people add around a category name that do not narrow it down
const CATEGORY_FILLERS = new Set(['kerajinan', 'produk', 'karya'])

/**
 * The category a query names, if that is all it says: "kayu" or
 * "kerajinan kayu" mean the Kayu category, not every product that
 * mentions wood somewhere (a clay frame with a wooden border).
 */
export function categoryOfQuery<Category extends string>(
  tokens: string[],
  categories: readonly Category[],
) {
  const words = tokens.filter((token) => !CATEGORY_FILLERS.has(token))
  if (words.length !== 1) return null
  const [word] = words
  return (
    categories.find((category) => {
      const name = lowercase(category)
      // "aksesoris" is as common as "aksesori"
      return word === name || word === `${name}s`
    }) ?? null
  )
}

/** Every word of the query must appear somewhere in the product. */
export function matchesTokens(product: CraftProduct, tokens: string[]) {
  const text = textOf(product)
  return tokens.every((token) => text.includes(token))
}

/** How many words of the query appear in the product. */
export function countMatchedTokens(product: CraftProduct, tokens: string[]) {
  const text = textOf(product)
  return tokens.filter((token) => text.includes(token)).length
}

function editDistance(first: string, second: string) {
  const previous = Array.from({ length: second.length + 1 }, (_, i) => i)

  for (let i = 1; i <= first.length; i++) {
    let diagonal = previous[0]
    previous[0] = i
    for (let j = 1; j <= second.length; j++) {
      const above = previous[j]
      previous[j] = Math.min(
        previous[j] + 1,
        previous[j - 1] + 1,
        diagonal + (first[i - 1] === second[j - 1] ? 0 : 1),
      )
      diagonal = above
    }
  }

  return previous[second.length]
}

function allowedTypos(word: string) {
  if (word.length <= 3) return 0
  if (word.length <= 5) return 1
  return 2
}

let vocabulary: string[] | null = null

function vocabularyOf(products: CraftProduct[]) {
  vocabulary ??= [
    ...new Set(
      products.flatMap((product) =>
        textOf(product)
          .split(/[^\p{L}\p{N}]+/u)
          .filter((word) => word.length >= 3),
      ),
    ),
  ]
  return vocabulary
}

/**
 * Fixes typos word by word against the words used in the catalog,
 * e.g. "keramk vas" becomes "keramik vas". Returns null when nothing
 * could be corrected.
 */
export function correctQuery(tokens: string[], products: CraftProduct[]) {
  const words = vocabularyOf(products)
  let changed = false

  const corrected = tokens.map((token) => {
    if (words.some((word) => word.includes(token))) return token

    let best: string | null = null
    let bestDistance = allowedTypos(token) + 1

    for (const word of words) {
      if (Math.abs(word.length - token.length) >= bestDistance) continue
      const distance = editDistance(token, word)
      if (distance < bestDistance) {
        best = word
        bestDistance = distance
      }
    }

    if (best) {
      changed = true
      return best
    }
    return token
  })

  return changed ? corrected : null
}
