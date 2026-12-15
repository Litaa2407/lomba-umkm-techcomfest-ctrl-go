import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  Link,
  useLocation,
  useNavigate,
  useNavigationType,
  useParams,
  useViewTransitionState,
} from 'react-router-dom'
import { ProductCard } from '../components/catalog/ProductCard'
import {
  artisanLogoTransitionName,
  isMakerJump,
  productPhotoTransitionName,
  rememberClickedProduct,
  rememberMakerJump,
  rememberViewedProduct,
} from '../components/catalog/productTransition'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { craftProcesses } from '../data/artisanStories'
import {
  formatRupiah,
  products,
  type CraftCategory,
  type CraftProduct,
} from '../data/products'

const categoryTint: Record<CraftCategory, string> = {
  Batik: '#f2967a',
  Anyaman: '#e8c46a',
  Keramik: '#6fa8ec',
  Kayu: '#c08552',
  Aksesori: '#c79ae8',
}

const SUROCRAFT_WHATSAPP_NUMBER = '6282241506433'

function whatsappLink(product: CraftProduct) {
  const message = [
    'Halo SuroCraft, saya tertarik dengan karya ini:',
    `Nama karya: ${product.name}`,
    `Pengrajin: ${product.artisan.name}`,
    `Harga di katalog: ${formatRupiah(product.price)} (ilustrasi, mohon konfirmasi)`,
    `Tautan produk: ${window.location.origin}/kerajinan/${product.id}`,
    '',
    'Saya ingin menanyakan ketersediaan dan detail produk ini, serta kemungkinan pemesanan atau pembuatan custom.',
    'Mohon info tentang harga final, pilihan ukuran atau warna, dan proses pemesanannya.',
  ].join('\n')
  return `https://wa.me/${SUROCRAFT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

function mapEmbedUrl(product: CraftProduct) {
  const query = new URL(product.gmaps_url).searchParams.get('query')
  return query
    ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=16&ie=UTF8&iwloc=&output=embed&hl=id`
    : ''
}

function ShareButton({ product }: { product: CraftProduct }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    const url = window.location.href
    const title = `${product.name} · SuroCraft`

    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // Closing the share sheet is not an error worth showing
      }
      return
    }

    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt('Salin tautan ini:', url)
    }
  }

  return (
    <button type="button" className="pd-icon-button" onClick={share}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </svg>
      <span aria-live="polite">{copied ? 'Tautan disalin' : 'Bagikan'}</span>
    </button>
  )
}

export function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const product = products.find((item) => item.id === id)
  const navigationType = useNavigationType()
  const artisanPath = `/pengrajin/${product?.artisan.id ?? ''}`
  // A transition to or from the artisan's page (useViewTransitionState
  // covers both directions), reached through one of this page's artisan
  // links: the maker logo morphs into the artisan's logo, and the product
  // photo stays out of it, as that page has no matching photo.
  const involvesArtisanPage = useViewTransitionState(artisanPath)
  const morphsLogo =
    involvesArtisanPage && Boolean(product && isMakerJump(product.artisan.id))
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const zoomTriggerRef = useRef<HTMLButtonElement>(null)
  const zoomDialogRef = useRef<HTMLDivElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  // The bottom bar on phones only shows once the main buttons scroll away
  const [actionsVisible, setActionsVisible] = useState(true)

  useEffect(() => {
    const actions = actionsRef.current
    if (!actions) return
    const observer = new IntersectionObserver(([entry]) =>
      setActionsVisible(entry.isIntersecting),
    )
    observer.observe(actions)
    return () => observer.disconnect()
  }, [id])

  // So the matching card can morph the photo back on the way out
  useEffect(() => {
    if (product) rememberViewedProduct(product.id)
    rememberClickedProduct(null)
  }, [product])

  // A fresh visit (not Back) forgets an earlier jump to an artisan page
  useEffect(() => {
    if (navigationType !== 'POP') rememberMakerJump(null)
  }, [id, navigationType])

  useEffect(() => {
    if (!zoomed) return

    const dialog = zoomDialogRef.current
    const focusableElements = () =>
      dialog?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
    focusableElements()?.[0]?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomed(false)
      if (event.key !== 'Tab') return

      const focusable = focusableElements()
      const first = focusable?.[0]
      const last = focusable?.[focusable.length - 1]
      if (!first || !last) {
        event.preventDefault()
        return
      }

      if (
        event.shiftKey &&
        (document.activeElement === first || !dialog?.contains(document.activeElement))
      ) {
        event.preventDefault()
        last.focus()
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !dialog?.contains(document.activeElement))
      ) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [zoomed])

  if (!product) {
    return (
      <Container className="product-not-found">
        <Card className="product-not-found__card">
          <p className="section-heading__eyebrow">Karya belum ditemukan</p>
          <h1>Sepertinya karya ini tidak ada di katalog.</h1>
          <p>Jelajahi karya lain dari para pengrajin Surabaya.</p>
          <Button to="/kerajinan">Kembali ke katalog</Button>
        </Card>
      </Container>
    )
  }

  const { artisan } = product
  const activeImage = product.images[activeImageIndex] ?? product.images[0]
  const tint = categoryTint[product.category]
  const whatsappUrl = whatsappLink(product)
  const embedUrl = mapEmbedUrl(product)
  const process = craftProcesses[product.category]
  const fromSameArtisan = products
    .filter((item) => item.artisan.id === artisan.id && item.id !== product.id)
    .slice(0, 4)
  const similar = products
    .filter(
      (item) =>
        item.category === product.category && item.artisan.id !== artisan.id,
    )
    .slice(0, 4)
  const canGoBack = location.key !== 'default'

  const primaryAction = {
    href: whatsappUrl,
    label: 'Pesan atau tanya via WhatsApp',
  }

  const steps = [
    {
      title: 'Hubungi SuroCraft',
      text: 'Tanyakan ketersediaan, ukuran, warna, request custom, atau informasi lain lewat WhatsApp.',
    },
    {
      title: 'Datang atau pesan',
      text: `Lihat karyanya langsung di ${artisan.area}, ${artisan.neighborhood}, atau minta dikirim bila pengrajin melayani.`,
    },
    {
      title: 'Bayar ke pengrajin',
      text: 'Pembayaran langsung ke pembuatnya. SuroCraft tidak memotong komisi.',
    },
  ]

  return (
    <div
      className="pd"
      style={{ '--tint': tint } as CSSProperties}
    >
      <Container>
        <div className="pd-top">
          {canGoBack ? (
            <button
              type="button"
              className="pd-back"
              onClick={() => navigate(-1)}
            >
              <span aria-hidden="true">←</span> Kembali
            </button>
          ) : (
            <Link className="pd-back" to="/kerajinan" viewTransition>
              <span aria-hidden="true">←</span> Katalog
            </Link>
          )}
          <nav className="pd-crumbs" aria-label="Breadcrumb">
            <Link viewTransition to="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <Link viewTransition to="/kerajinan">Kerajinan</Link>
            <span aria-hidden="true">/</span>
            <Link
              viewTransition
              to={`/kerajinan?kategori=${product.category.toLocaleLowerCase('id-ID')}`}
            >
              {product.category}
            </Link>
          </nav>
        </div>

        <div className="pd-hero">
          <div className="pd-gallery">
            <div className="pd-photo">
              <span className="pd-photo__glow" aria-hidden="true" />
              <button
                type="button"
                className="pd-photo__frame"
                ref={zoomTriggerRef}
                onClick={() => setZoomed(true)}
                aria-label={`Perbesar foto ${product.name}`}
              >
                <img
                  alt={activeImage.alt}
                  className="pd-photo__image"
                  src={activeImage.src}
                  style={{
                    viewTransitionName: morphsLogo
                      ? undefined
                      : productPhotoTransitionName(product.id),
                  }}
                />
                <span className="pd-photo__zoom" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m20 20-4.2-4.2M11 8v6M8 11h6" />
                  </svg>
                  Perbesar
                </span>
              </button>
              <span className="pd-photo__stamp" aria-hidden="true">
                Buatan tangan
                <strong>Surabaya</strong>
              </span>
            </div>

            {product.images.length > 1 && (
              <div className="pd-thumbs" aria-label="Pilih foto produk">
                {product.images.map((image, index) => (
                  <button
                    key={`${image.src}-${index}`}
                    type="button"
                    className="pd-thumb"
                    aria-label={`Lihat foto ${index + 1}`}
                    aria-pressed={activeImageIndex === index}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img alt="" src={image.src} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className="pd-info" aria-labelledby="pd-title">
            <div className="pd-info__tags">
              <span className="pd-chip pd-chip--tint">{product.category}</span>
              <span className="pd-chip">📍 {artisan.neighborhood}</span>
            </div>
            <h1 className="pd-info__title" id="pd-title">
              {product.name}
            </h1>
            <p className="pd-info__price">{formatRupiah(product.price)}</p>
            <p className="pd-info__desc">{product.description}</p>

            <Link
              className="pd-maker"
              to={`/pengrajin/${artisan.id}`}
              onClick={() => rememberMakerJump(artisan.id)}
              viewTransition
            >
              <img
                src={artisan.logo}
                alt=""
                className="pd-maker__logo"
                style={{
                  viewTransitionName: morphsLogo
                    ? artisanLogoTransitionName(artisan.id)
                    : undefined,
                }}
              />
              <span className="pd-maker__text">
                <span>Dibuat oleh</span>
                <strong>{artisan.name}</strong>
              </span>
              <span className="pd-maker__go">
                Profil <span aria-hidden="true">→</span>
              </span>
            </Link>

            <dl className="pd-specs">
              <div>
                <dt>Bahan</dt>
                <dd>{product.materials}</dd>
              </div>
              <div>
                <dt>Jam buka workshop</dt>
                <dd>{artisan.operatingHours}</dd>
              </div>
            </dl>

            <div className="pd-actions" ref={actionsRef}>
              <a
                className="button button--primary button--lg pd-actions__main"
                href={primaryAction.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {primaryAction.label} <span aria-hidden="true">↗</span>
              </a>
              <ShareButton product={product} />
            </div>

            <ul className="pd-trust">
              <li>Hubungi SuroCraft</li>
              <li>Pesan atau request custom</li>
              <li>Karya lokal Surabaya</li>
            </ul>

            <p className="pd-note">
              Harga dan ketersediaan di katalog adalah ilustrasi. Tanyakan
              detailnya melalui WhatsApp SuroCraft.
            </p>
          </section>
        </div>

        <section className="pd-section" aria-labelledby="pd-steps-title">
          <Reveal className="pd-section__head">
            <p className="pd-eyebrow">Cara mendapatkan</p>
            <h2 id="pd-steps-title">Dari layar ke tanganmu, tiga langkah.</h2>
          </Reveal>
          <ol className="pd-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <Reveal className="pd-step" delay={index * 0.08}>
                  <span className="pd-step__number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section className="pd-section pd-process" aria-labelledby="pd-process-title">
          <Reveal className="pd-section__head">
            <p className="pd-eyebrow">
              Proses umum kerajinan {product.category.toLocaleLowerCase('id-ID')}
            </p>
            <h2 id="pd-process-title">Kenapa karya tangan butuh waktu.</h2>
            <p className="pd-lead">{process.intro}</p>
          </Reveal>
          <ol className="pd-process__track">
            {process.steps.map((step, index) => (
              <li key={step.title}>
                <Reveal className="pd-process__step" delay={index * 0.08}>
                  <span className="pd-process__dot" aria-hidden="true" />
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Link
            className="pd-link"
            to={`/pengrajin/${artisan.id}`}
              onClick={() => rememberMakerJump(artisan.id)}
            viewTransition
          >
            Kenali {artisan.name} lebih dekat <span aria-hidden="true">→</span>
          </Link>
        </section>

        <section className="pd-section" aria-labelledby="pd-place-title">
          <Reveal className="pd-place">
            <div className="pd-place__info">
              <p className="pd-eyebrow">Lokasi workshop</p>
              <h2 id="pd-place-title">Mampir ke {artisan.name}.</h2>
              <address>{artisan.address}</address>
              <p className="pd-place__hours">
                <span aria-hidden="true">🕘</span> {artisan.operatingHours}
              </p>
              <a
                className="button button--glass button--md"
                href={product.gmaps_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Petunjuk arah <span aria-hidden="true">↗</span>
              </a>
            </div>
            {embedUrl && (
              <div className="pd-place__map">
                <iframe
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={embedUrl}
                  title={`Peta lokasi ${artisan.name}`}
                />
              </div>
            )}
          </Reveal>
        </section>

        {fromSameArtisan.length > 0 && (
          <section className="pd-section" aria-labelledby="pd-same-title">
            <div className="pd-section__row">
              <div>
                <p className="pd-eyebrow">Dari pengrajin yang sama</p>
                <h2 id="pd-same-title">Karya lain {artisan.name}</h2>
              </div>
              <Link
                className="pd-link"
                to={`/pengrajin/${artisan.id}`}
              onClick={() => rememberMakerJump(artisan.id)}
                viewTransition
              >
                Lihat semua <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ul className="shop-grid pd-grid">
              {fromSameArtisan.map((item) => (
                <li key={item.id}>
                  <ProductCard product={item} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {similar.length > 0 && (
          <section className="pd-section" aria-labelledby="pd-similar-title">
            <div className="pd-section__row">
              <div>
                <p className="pd-eyebrow">Masih {product.category.toLocaleLowerCase('id-ID')}</p>
                <h2 id="pd-similar-title">Dari pengrajin lain</h2>
              </div>
              <Link
                className="pd-link"
                to={`/kerajinan?kategori=${product.category.toLocaleLowerCase('id-ID')}`}
                viewTransition
              >
                Semua {product.category.toLocaleLowerCase('id-ID')}{' '}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <ul className="shop-grid pd-grid">
              {similar.map((item) => (
                <li key={item.id}>
                  <ProductCard product={item} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>

      <div
        className="pd-dock"
        data-hidden={actionsVisible || zoomed || undefined}
        aria-hidden={actionsVisible || zoomed || undefined}
        inert={actionsVisible || zoomed || undefined}
      >
        <div className="pd-dock__price">
          <span>{product.category}</span>
          <strong>{formatRupiah(product.price)}</strong>
        </div>
        <a
          className="button button--primary button--md"
          href={primaryAction.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {primaryAction.label}
        </a>
      </div>

      <AnimatePresence
        onExitComplete={() => zoomTriggerRef.current?.focus()}
      >
        {zoomed && (
          <motion.div
            className="pd-zoom"
            ref={zoomDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ${product.name}`}
            data-lenis-prevent
            onClick={() => setZoomed(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <motion.img
              src={activeImage.src}
              alt={activeImage.alt}
              initial={reduceMotion ? false : { scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduceMotion ? undefined : { scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
            <button
              type="button"
              className="pd-zoom__close"
              onClick={() => setZoomed(false)}
            >
              Tutup <span aria-hidden="true">×</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
