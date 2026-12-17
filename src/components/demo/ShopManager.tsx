import { useState, type CSSProperties, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  craftCategories,
  formatRupiah,
  type CraftCategory,
} from '../../data/products'
import { photoUrl } from '../../demo/photos'
import {
  cancelChange,
  deleteProduct,
  MAX_PRODUCTS,
  requestChange,
  saveProduct,
  setProductHidden,
  updateProfile,
} from '../../demo/store'
import type {
  HoursGroup,
  Product,
  SensitiveField,
  Shop,
} from '../../demo/types'
import {
  isMapsLink,
  isValidPhone,
  MAPS_HINT,
  PHONE_HINT,
  priceFrom,
  surabayaNeighborhoods,
  text,
} from '../../demo/validation'
import {
  OperatingHoursPicker,
  PriceInput,
  StoryField,
} from '../registration/RegistrationFields'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Icon } from './DashboardShell'
import { PhotoPicker } from './PhotoPicker'

const SENSITIVE_LABELS: Record<SensitiveField, string> = {
  name: 'Nama UMKM',
  category: 'Kategori',
  neighborhood: 'Kecamatan',
  address: 'Alamat',
  mapsUrl: 'Tautan Google Maps',
  whatsapp: 'Nomor WhatsApp',
}

const STATUS_LABEL: Record<Product['status'], string> = {
  visible: 'Tayang',
  hidden: 'Disembunyikan',
  removed: 'Diturunkan admin',
}

export function SellerOverview({
  shop,
  products,
}: {
  shop: Shop
  products: Product[]
}) {
  const visible = products.filter((product) => product.status === 'visible')
  const removed = products.filter((product) => product.status === 'removed')
  const hidden = products.length - visible.length - removed.length
  const recent = products.slice(0, 4)
  const tips = [
    {
      done: visible.length >= 3,
      text: 'Tampilkan minimal 3 produk',
      to: '/dasbor?tab=produk',
    },
    {
      done:
        products.length > 0 &&
        products.every((product) => product.photos.length >= 2),
      text: 'Beri setiap produk 2 foto atau lebih',
      to: '/dasbor?tab=produk',
    },
    {
      done: shop.story.length >= 120,
      text: 'Ceritakan usahamu lebih lengkap (120+ karakter)',
      to: '/dasbor?tab=profil',
    },
    {
      done: Boolean(shop.social),
      text: 'Cantumkan Instagram atau website',
      to: '/dasbor?tab=profil',
    },
  ]
  const tipsDone = tips.filter((tip) => tip.done).length

  return (
    <>
      <section className="dash-surface shop-hero">
        <img alt="" className="shop-hero__logo" src={photoUrl(shop.logo)} />
        <div className="shop-hero__text">
          <h2>{shop.name}</h2>
          <p>
            {shop.category} · Kec. {shop.neighborhood}
          </p>
          <span className="status-chip" data-tone="ok">
            Tayang di katalog
          </span>
        </div>
        <div className="shop-hero__actions">
          <Button size="sm" to={`/pengrajin/${shop.slug}`} variant="outline">
            Lihat di katalog
          </Button>
          <Button size="sm" to="/dasbor?tab=produk&baru=1">
            + Produk baru
          </Button>
        </div>
      </section>

      {removed.length > 0 && (
        <div className="dash-callout dash-callout--warn">
          <strong>{removed.length} produk diturunkan admin.</strong>
          <p>
            Lihat alasannya di <Link to="/dasbor?tab=produk">Produk saya</Link>.
          </p>
        </div>
      )}
      {shop.pendingChange && (
        <div className="dash-callout">
          <strong>Perubahan data sedang diperiksa admin.</strong>
          <p>Data lama tetap tampil sampai perubahan disetujui.</p>
        </div>
      )}
      {!shop.pendingChange && shop.adminNote && (
        <div className="dash-callout dash-callout--warn">
          <strong>Perubahan data terakhir ditolak.</strong>
          <p>{shop.adminNote}</p>
        </div>
      )}

      <div className="dash-stats">
        <div className="dash-stat" data-tone="ok">
          <Icon name="box" />
          <strong>{visible.length}</strong>
          <span>produk tayang</span>
        </div>
        <div className="dash-stat">
          <Icon name="lock" />
          <strong>{hidden}</strong>
          <span>disembunyikan</span>
        </div>
        <div
          className="dash-stat"
          data-tone={removed.length ? 'danger' : undefined}
        >
          <Icon name="shield" />
          <strong>{removed.length}</strong>
          <span>diturunkan admin</span>
        </div>
      </div>

      <div className="dash-split">
        <section className="dash-surface">
          <div className="dash-surface__head">
            <h2>Produk terbaru</h2>
            <Link to="/dasbor?tab=produk">Kelola semua</Link>
          </div>
          {recent.length === 0 ? (
            <p className="dash-empty">Belum ada produk.</p>
          ) : (
            <ul className="dash-mini-list">
              {recent.map((product) => (
                <li key={product.id}>
                  <img alt="" src={photoUrl(product.photos[0])} />
                  <span>
                    <strong>{product.name}</strong>
                    {formatRupiah(product.price)}
                  </span>
                  <span
                    className="dash-mini-list__status"
                    data-status={product.status}
                  >
                    {STATUS_LABEL[product.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash-surface">
          <div className="dash-surface__head">
            <h2>Biar tokomu makin dilirik</h2>
            <span className="dash-progress-label">
              {tipsDone}/{tips.length}
            </span>
          </div>
          <div
            aria-hidden="true"
            className="dash-progress"
            style={
              {
                '--progress': `${(tipsDone / tips.length) * 100}%`,
              } as CSSProperties
            }
          />
          <ul className="dash-checklist">
            {tips.map((tip) => (
              <li data-done={tip.done || undefined} key={tip.text}>
                <span className="dash-checklist__mark" aria-hidden="true">
                  {tip.done ? '✓' : ''}
                </span>
                {tip.done ? tip.text : <Link to={tip.to}>{tip.text}</Link>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

/* Products ------------------------------------------------------------ */

export function ProductList({
  products,
  startNew,
}: {
  products: Product[]
  startNew?: boolean
}) {
  // undefined: the list; null: a new product; a product: editing it
  const [editing, setEditing] = useState<Product | null | undefined>(
    startNew ? null : undefined,
  )

  if (editing !== undefined) {
    return (
      <ProductEditor
        key={editing?.id ?? 'new'}
        onDone={() => setEditing(undefined)}
        product={editing ?? undefined}
      />
    )
  }

  return (
    <div className="dash-surface dash-panel">
      <div className="dash-row dash-row--between">
        <p className="registration-form__hint">
          {products.length}/{MAX_PRODUCTS} produk. Produk baru langsung tayang;
          admin bisa menurunkannya bila melanggar aturan.
        </p>
        {products.length < MAX_PRODUCTS && (
          <Button onClick={() => setEditing(null)}>+ Produk baru</Button>
        )}
      </div>
      {products.length === 0 && (
        <p className="dash-empty">Belum ada produk. Tambahkan yang pertama.</p>
      )}
      <ul className="dash-list">
        {products.map((product) => (
          <li
            className="dash-item"
            data-status={product.status}
            key={product.id}
          >
            <img
              alt=""
              className="dash-item__thumb"
              src={photoUrl(product.photos[0])}
            />
            <div className="dash-item__body">
              <strong>{product.name}</strong>
              <span>
                {formatRupiah(product.price)} · {STATUS_LABEL[product.status]}
              </span>
              {product.status === 'removed' && product.removedReason && (
                <span className="dash-item__reason">
                  Alasan: {product.removedReason}
                </span>
              )}
            </div>
            <div className="dash-item__actions">
              <button
                className="dash-action"
                onClick={() => setEditing(product)}
                type="button"
              >
                Ubah
              </button>
              {product.status !== 'removed' && (
                <button
                  className="dash-action"
                  onClick={() =>
                    setProductHidden(product.id, product.status === 'visible')
                  }
                  type="button"
                >
                  {product.status === 'visible' ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              )}
              <button
                className="dash-action dash-action--danger"
                onClick={() => {
                  if (window.confirm(`Hapus "${product.name}"?`))
                    deleteProduct(product.id)
                }}
                type="button"
              >
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProductEditor({
  product,
  onDone,
}: {
  product?: Product
  onDone: () => void
}) {
  const [photos, setPhotos] = useState(product?.photos ?? [])
  const [descriptionLength, setDescriptionLength] = useState(
    product?.description.length ?? 0,
  )
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    try {
      saveProduct(
        {
          name: text(data, 'name'),
          price: priceFrom(data.get('price')),
          materials: text(data, 'materials'),
          description: text(data, 'description'),
          photos,
        },
        product?.id,
      )
      onDone()
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Gagal menyimpan.')
    }
  }

  return (
    <form className="registration-form dash-surface" onSubmit={handleSubmit}>
      <h3 className="dash-panel__title">
        {product ? 'Ubah produk' : 'Produk baru'}
      </h3>
      {product?.status === 'removed' && (
        <div className="dash-callout dash-callout--warn">
          <strong>Produk ini diturunkan admin.</strong>
          <p>
            {product.removedReason} Perbaiki lalu hubungi admin agar dipulihkan.
          </p>
        </div>
      )}
      <div className="registration-form__grid">
        <Input
          defaultValue={product?.name}
          id="product-name"
          label="Nama produk *"
          name="name"
          required
        />
        <PriceInput
          defaultValue={product?.price}
          id="product-price"
          name="price"
        />
        <Input
          defaultValue={product?.materials}
          id="product-materials"
          label="Bahan *"
          name="materials"
          required
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="product-description">
          Deskripsi *
        </label>
        <textarea
          aria-describedby="product-description-count"
          className="field__input registration-form__textarea"
          defaultValue={product?.description}
          id="product-description"
          maxLength={200}
          minLength={20}
          name="description"
          onChange={(event) => setDescriptionLength(event.target.value.length)}
          required
          rows={3}
        />
        <div className="story-meter">
          <span className="registration-form__hint">
            Minimal 20 karakter.
          </span>
          <span
            aria-live="polite"
            className="story-meter__count"
            id="product-description-count"
          >
            {descriptionLength}/200
          </span>
        </div>
      </div>
      <PhotoPicker
        hint="Foto pertama jadi sampul di katalog."
        id="product-photos"
        label="Foto produk (1–5) *"
        max={5}
        onChange={setPhotos}
        required
        value={photos}
      />
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      <div className="wizard__nav">
        <Button onClick={onDone} variant="ghost">
          Batal
        </Button>
        <Button size="lg" type="submit">
          Simpan produk
        </Button>
      </div>
    </form>
  )
}

/* Profile ------------------------------------------------------------- */

export function ProfileEditor({ shop }: { shop: Shop }) {
  const [logo, setLogo] = useState([shop.logo])
  const [saved, setSaved] = useState('')

  function saveOpen(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    let hours: HoursGroup[] = shop.hours
    try {
      hours = JSON.parse(text(data, 'hoursJson')) as HoursGroup[]
    } catch {
      // keep the old schedule
    }
    updateProfile({
      story: text(data, 'story'),
      logo: logo[0] ?? shop.logo,
      hours,
      hoursText: text(data, 'operatingHours') || shop.hoursText,
      email: text(data, 'email'),
      social: text(data, 'social'),
    })
    setSaved('open')
  }

  function saveSensitive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const fields: Partial<Pick<Shop, SensitiveField>> = {}
    const next = {
      name: text(data, 'businessName'),
      category: text(data, 'category') as CraftCategory,
      neighborhood: text(data, 'neighborhood'),
      address: text(data, 'address'),
      mapsUrl: text(data, 'mapsUrl'),
      whatsapp: text(data, 'whatsapp'),
    }
    for (const key of Object.keys(next) as SensitiveField[]) {
      if (next[key] !== shop[key]) Object.assign(fields, { [key]: next[key] })
    }
    if (Object.keys(fields).length === 0) {
      setSaved('nochange')
      return
    }
    requestChange(fields)
    setSaved('sensitive')
  }

  return (
    <div className="dash-panel">
      <form className="registration-form dash-surface" onSubmit={saveOpen}>
        <h3 className="dash-panel__title">Bisa langsung diubah</h3>
        <PhotoPicker
          id="profile-logo"
          label="Logo toko"
          onChange={setLogo}
          round
          value={logo}
        />
        <StoryField defaultValue={shop.story} />
        <OperatingHoursPicker initialGroups={shop.hours} />
        <div className="registration-form__grid">
          <Input
            defaultValue={shop.email}
            id="profile-email"
            label="Email"
            name="email"
            type="email"
          />
          <Input
            defaultValue={shop.social}
            id="profile-social"
            label="Instagram atau website"
            name="social"
          />
        </div>
        {saved === 'open' && (
          <p className="wizard__saved" role="status">
            Tersimpan dan langsung tampil di katalog.
          </p>
        )}
        <Button type="submit">Simpan profil</Button>
      </form>

      <form className="registration-form dash-surface" onSubmit={saveSensitive}>
        <h3 className="dash-panel__title">Perlu persetujuan admin</h3>
        <p className="registration-form__hint">
          Nama, lokasi, dan nomor WhatsApp diperiksa ulang oleh admin sebelum
          berubah, agar toko yang sudah dipercaya pembeli tidak bisa diambil
          alih diam-diam.
        </p>
        {shop.pendingChange ? (
          <div className="dash-callout">
            <strong>Menunggu pemeriksaan admin:</strong>
            <ul>
              {Object.entries(shop.pendingChange.fields).map(([key, value]) => (
                <li key={key}>
                  {SENSITIVE_LABELS[key as SensitiveField]}:{' '}
                  <s>{shop[key as SensitiveField]}</s> →{' '}
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
            <button
              className="dash-action"
              onClick={cancelChange}
              type="button"
            >
              Batalkan permintaan
            </button>
          </div>
        ) : (
          <>
            <div className="registration-form__grid">
              <Input
                defaultValue={shop.name}
                id="change-name"
                label="Nama UMKM"
                name="businessName"
                required
              />
              <div className="field">
                <label className="field__label" htmlFor="change-category">
                  Kategori
                </label>
                <select
                  className="field__input"
                  defaultValue={shop.category}
                  id="change-category"
                  name="category"
                >
                  {craftCategories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="change-neighborhood">
                  Kecamatan
                </label>
                <select
                  className="field__input"
                  defaultValue={shop.neighborhood}
                  id="change-neighborhood"
                  name="neighborhood"
                >
                  {surabayaNeighborhoods.map((neighborhood) => (
                    <option key={neighborhood}>{neighborhood}</option>
                  ))}
                </select>
              </div>
              <Input
                defaultValue={shop.address}
                id="change-address"
                label="Alamat"
                minLength={10}
                name="address"
                required
              />
              <Input
                defaultValue={shop.mapsUrl}
                id="change-maps"
                label="Tautan Google Maps"
                name="mapsUrl"
                onChange={(event) =>
                  event.currentTarget.setCustomValidity(
                    isMapsLink(event.currentTarget.value) ? '' : MAPS_HINT,
                  )
                }
                required
                type="url"
              />
              <Input
                defaultValue={shop.whatsapp}
                id="change-whatsapp"
                inputMode="tel"
                label="Nomor WhatsApp"
                name="whatsapp"
                onChange={(event) =>
                  event.currentTarget.setCustomValidity(
                    isValidPhone(event.currentTarget.value) ? '' : PHONE_HINT,
                  )
                }
                required
                type="tel"
              />
            </div>
            {saved === 'sensitive' && (
              <p className="wizard__saved" role="status">
                Permintaan perubahan terkirim ke admin.
              </p>
            )}
            {saved === 'nochange' && (
              <p className="registration-form__hint" role="status">
                Belum ada yang diubah.
              </p>
            )}
            <Button type="submit" variant="outline">
              Ajukan perubahan
            </Button>
          </>
        )}
      </form>
    </div>
  )
}
