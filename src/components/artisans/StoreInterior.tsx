import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  formatRupiah,
  type Artisan,
  type CraftProduct,
} from '../../data/products'
import { FavoriteButton } from '../catalog/FavoriteButton'
import {
  rememberClickedProduct,
  rememberMakerJump,
} from '../catalog/productTransition'
import type { ShopTheme } from './shopThemes'

type StoreInteriorProps = {
  artisan: Artisan
  products: CraftProduct[]
  theme?: ShopTheme
  tint: string
  onLeave: () => void
}

const phoneQuery = '(max-width: 520px)'
const tabletQuery = '(max-width: 860px)'

// Products a shelf: 2 on phones, 3 on wide phones / landscape, 4 otherwise,
// so every row stands on its own plank
function useShelfSize() {
  const read = () =>
    window.matchMedia(phoneQuery).matches
      ? 2
      : window.matchMedia(tabletQuery).matches
        ? 3
        : 4
  const [size, setSize] = useState(read)
  useEffect(() => {
    const update = () => setSize(read())
    const queries = [phoneQuery, tabletQuery].map((q) => window.matchMedia(q))
    queries.forEach((media) => media.addEventListener('change', update))
    return () =>
      queries.forEach((media) => media.removeEventListener('change', update))
  }, [])
  return size
}

// The inside of a stall: its awning and sign up top, its own products set
// out on wooden shelves with price tags, and a counter at the bottom.
export function StoreInterior({
  artisan,
  products,
  theme,
  tint,
  onLeave,
}: StoreInteriorProps) {
  const reducedMotion = useReducedMotion() ?? false
  const shelfSize = useShelfSize()
  const closeRef = useRef<HTMLButtonElement>(null)
  const palette = theme?.palette ?? {
    primary: tint,
    secondary: '#172d3a',
    accent: '#e5b84b',
    wall: '#f4e6d6',
  }

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onLeave()
    }
    document.addEventListener('keydown', onKey)
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = overflow
      previous?.focus?.({ preventScroll: true })
    }
  }, [onLeave])

  const shelves: CraftProduct[][] = []
  for (let i = 0; i < products.length; i += shelfSize) {
    shelves.push(products.slice(i, i + shelfSize))
  }

  const closed = Boolean(artisan.isClosedPermanently)
  const whatsapp = artisan.whatsappNumber?.replace(/\D/g, '')

  return createPortal(
    <motion.div
      animate={{ opacity: 1 }}
      aria-labelledby="store-interior-title"
      aria-modal="true"
      className="store"
      data-lenis-prevent
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      role="dialog"
      style={
        {
          '--store-primary': palette.primary,
          '--store-secondary': palette.secondary,
          '--store-accent': palette.accent,
          '--store-wall': palette.wall,
        } as CSSProperties
      }
      transition={{ duration: reducedMotion ? 0 : 0.25 }}
    >
      <motion.div
        animate={{ scale: 1, y: 0, opacity: 1 }}
        className="store__room"
        exit={reducedMotion ? { opacity: 0 } : { scale: 0.92, y: 30, opacity: 0 }}
        initial={reducedMotion ? { opacity: 0 } : { scale: 0.82, y: 60, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="store__awning" aria-hidden="true" />

        <header className="store__sign">
          <img alt="" className="store__logo" src={artisan.logo} />
          <div className="store__sign-text">
            <p className="store__eyebrow">
              {artisan.specialty} · {artisan.area}, Kec. {artisan.neighborhood}
            </p>
            <h2 id="store-interior-title">{artisan.name}</h2>
            <p className="store__hours">
              <span
                className={`store__status${closed ? ' store__status--closed' : ''}`}
              >
                {closed ? 'Tutup permanen' : 'Buka'}
              </span>
              {!closed && artisan.operatingHours}
            </p>
          </div>
          <button
            className="store__leave"
            onClick={onLeave}
            ref={closeRef}
            type="button"
          >
            <span aria-hidden="true">←</span> Keluar
            <span className="store__long"> toko</span>
          </button>
        </header>

        <div className="store__wall">
          {products.length === 0 ? (
            <p className="store__empty">
              Rak toko ini sedang kosong. Belum ada produk aktif di katalog.
            </p>
          ) : (
            shelves.map((row, rowIndex) => (
              <section
                aria-label={`Rak ${rowIndex + 1}`}
                className="store__shelf"
                key={rowIndex}
              >
                <ul
                  className="store__items"
                  style={{
                    gridTemplateColumns: `repeat(${shelfSize}, minmax(0, 1fr))`,
                  }}
                >
                  {row.map((product, index) => (
                    <motion.li
                      animate={{ opacity: 1, y: 0 }}
                      className="store__item"
                      initial={reducedMotion ? false : { opacity: 0, y: -24 }}
                      key={product.id}
                      transition={{
                        delay: 0.25 + (rowIndex * shelfSize + index) * 0.06,
                        duration: 0.4,
                        ease: [0.2, 0.8, 0.2, 1],
                      }}
                    >
                      <Link
                        className="store__product"
                        onClick={() => {
                          rememberClickedProduct(product.id)
                          rememberMakerJump(null)
                        }}
                        to={`/kerajinan/${product.id}`}
                        viewTransition
                      >
                        <span className="store__photo">
                          <img
                            alt={product.images[0].alt}
                            decoding="async"
                            loading="lazy"
                            src={product.images[0].src}
                          />
                        </span>
                        <span className="store__tag">
                          <span className="store__tag-name">{product.name}</span>
                          <span className="store__tag-price">
                            {formatRupiah(product.price)}
                          </span>
                        </span>
                      </Link>
                      <FavoriteButton
                        className="store__fav"
                        productId={product.id}
                        productName={product.name}
                      />
                    </motion.li>
                  ))}
                </ul>
                <div className="store__plank" aria-hidden="true" />
              </section>
            ))
          )}
        </div>

        <footer className="store__counter">
          <p>
            {products.length} karya di rak · Ketuk produk untuk melihat detail
          </p>
          <div className="store__counter-actions">
            <Link
              className="button button--ghost button--md"
              state={{ focusedArtisanId: artisan.id }}
              to={`/pengrajin/${artisan.id}`}
              viewTransition
            >
              Profil<span className="store__long"> &amp; cerita toko</span>
            </Link>
            {whatsapp && !closed && (
              <a
                className="button button--ghost button--md"
                href={`https://wa.me/${whatsapp}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                Chat<span className="store__long"> penjual</span>
              </a>
            )}
            <a
              className="button button--primary button--md"
              href={artisan.gmaps_url}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="store__long">Petunjuk arah</span>
              <span className="store__short">Arah</span>{' '}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </footer>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
