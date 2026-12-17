import { useEffect, useRef, useState } from 'react'
import {
  craftCategories,
  type CraftProduct,
} from '../../data/products'
import { visibleCatalogProducts } from '../../demo/catalogSync'

const products = visibleCatalogProducts()

// Every product, dealt out one category at a time (batik, anyaman, keramik,
// …), so two cards side by side rarely show the same kind of craft
export const rotationPool: CraftProduct[] = (() => {
  const piles = craftCategories.map((category) =>
    products.filter((product) => product.category === category),
  )
  const dealt: CraftProduct[] = []
  for (let round = 0; dealt.length < products.length; round += 1) {
    piles.forEach((pile) => {
      if (pile[round]) dealt.push(pile[round])
    })
  }
  return dealt
})()

// How many of the latest works stay out of the draw
const RECENT = 9

/**
 * A few featured cards that change on their own: every `interval` one card,
 * taking turns, swaps to the next product not on screen. The new photo is
 * loaded before the swap, so the change never flashes an empty card.
 */
export function useRotatingPicks(
  initial: CraftProduct[],
  { interval = 3800, paused = false }: { interval?: number; paused?: boolean },
) {
  const [picks, setPicks] = useState(initial)
  const picksRef = useRef(picks)
  const slot = useRef(0)
  // Works shown lately, so one that just left does not come straight back
  const recent = useRef<CraftProduct[]>([...initial])
  const cursor = useRef(
    Math.max(0, rotationPool.findIndex((product) => product === initial.at(-1))),
  )

  useEffect(() => {
    picksRef.current = picks
  }, [picks])

  useEffect(() => {
    if (paused) return
    let cancelled = false

    const timerId = window.setInterval(() => {
      if (document.hidden) return
      const shown = picksRef.current
      let next: CraftProduct | undefined
      for (let step = 1; step <= rotationPool.length; step += 1) {
        const candidate =
          rotationPool[(cursor.current + step) % rotationPool.length]
        if (!shown.includes(candidate) && !recent.current.includes(candidate)) {
          cursor.current = (cursor.current + step) % rotationPool.length
          next = candidate
          break
        }
      }
      if (!next) return
      const product = next
      recent.current = [...recent.current, product].slice(-RECENT)
      const target = slot.current
      slot.current = (slot.current + 1) % shown.length

      const image = new Image()
      image.src = product.images[0].src
      image
        .decode()
        .catch(() => undefined)
        .then(() => {
          if (cancelled) return
          setPicks((current) => {
            if (current.includes(product)) return current
            const updated = [...current]
            updated[target] = product
            return updated
          })
        })
    }, interval)

    return () => {
      cancelled = true
      window.clearInterval(timerId)
    }
  }, [interval, paused])

  return picks
}
