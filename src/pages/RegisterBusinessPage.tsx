import { useState, type FormEvent } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Input } from '../components/ui/Input'
import { SectionHeading } from '../components/ui/SectionHeading'
import {
  OperatingHoursPicker,
  PriceInput,
  StoryField,
} from '../components/registration/RegistrationFields'
import { craftCategories, formatRupiah } from '../data/products'

const benefits = [
  {
    number: '01',
    title: 'Ceritakan prosesnya',
    description: 'Kenalkan inspirasi dan tangan di balik setiap karya.',
    tone: 'peach',
  },
  {
    number: '02',
    title: 'Tampilkan kerajinanmu',
    description: 'Bantu pembeli menemukan karya lokal yang mereka cari.',
    tone: 'blue',
  },
  {
    number: '03',
    title: 'Terhubung langsung',
    description: 'Pembeli dapat menghubungimu tanpa perantara.',
    tone: 'sage',
  },
]

const surabayaNeighborhoods = [
  'Asemrowo',
  'Benowo',
  'Bubutan',
  'Bulak',
  'Dukuh Pakis',
  'Gayungan',
  'Genteng',
  'Gubeng',
  'Gunung Anyar',
  'Jambangan',
  'Karangpilang',
  'Kenjeran',
  'Krembangan',
  'Lakarsantri',
  'Mulyorejo',
  'Pabean Cantian',
  'Pakal',
  'Rungkut',
  'Sambikerep',
  'Sawahan',
  'Semampir',
  'Simokerto',
  'Sukolilo',
  'Sukomanunggal',
  'Tambaksari',
  'Tandes',
  'Tegalsari',
  'Tenggilis Mejoyo',
  'Wonokromo',
  'Wonocolo',
  'Wiyung',
]

type SubmissionState = 'idle' | 'success'

const ADMIN_WHATSAPP_NUMBER = '6289514770503'

const PHONE_HINT =
  'Masukkan nomor WhatsApp Indonesia yang valid, misalnya 0812 3456 7890.'

// 0812…, 62812… or +62 812…, as one Indonesian mobile number
function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits
}

const MAPS_HINT =
  'Tempel tautan dari Google Maps, misalnya https://maps.app.goo.gl/...'

// The share links Google Maps gives: maps.app.goo.gl, goo.gl/maps,
// google.com/maps or maps.google.com
function isMapsLink(value: string) {
  try {
    const url = new URL(value.trim())
    const host = url.hostname.replace(/^www\./, '')
    return (
      host === 'maps.app.goo.gl' ||
      host === 'maps.google.com' ||
      (host === 'goo.gl' && url.pathname.startsWith('/maps')) ||
      (/^google\.[a-z.]+$/.test(host) && url.pathname.startsWith('/maps'))
    )
  } catch {
    return false
  }
}

const isValidPhone = (phone: string) => /^628\d{8,11}$/.test(normalizePhone(phone))

function createWhatsAppUrl(message: string) {
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function RegisterBusinessPage() {
  const [submissionState, setSubmissionState] =
    useState<SubmissionState>('idle')
  const [phoneError, setPhoneError] = useState<string>()
  const [productCount, setProductCount] = useState(1)
  const [submissionId, setSubmissionId] = useState('')
  const [whatsappUrl, setWhatsappUrl] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const phone = String(formData.get('whatsapp') ?? '')
    const normalizedPhone = normalizePhone(phone)
    const neighborhood = String(formData.get('neighborhood') ?? '').trim()
    const address = String(formData.get('address') ?? '').trim()
    const mapsUrl = String(formData.get('mapsUrl') ?? '').trim()
    const productNames = formData.getAll('productName')
    const productPrices = formData.getAll('productPrice')
    const productMaterials = formData.getAll('productMaterials')
    const sampleProducts = productNames.map((name, index) => ({
      name: String(name).trim(),
      // typed with thousands dots ("150.000")
      price: Number(String(productPrices[index]).replace(/\D/g, '')),
      materials: String(productMaterials[index]).trim(),
    }))

    if (!isValidPhone(phone)) {
      setPhoneError(PHONE_HINT)
      return
    }

    setPhoneError(undefined)

    const id = `SC-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`
    const productsMessage = sampleProducts
      .map(
        (product, index) =>
          `${index + 1}. ${product.name}\n   Harga: ${formatRupiah(product.price)}\n   Bahan: ${product.materials}`,
      )
      .join('\n')
    const message = [
      'Halo admin SuroCraft, saya ingin mengajukan pendaftaran UMKM.',
      `ID Pengajuan: ${id}`,
      '',
      `Nama pemilik: ${String(formData.get('ownerName') ?? '').trim()}`,
      `Nama UMKM: ${String(formData.get('businessName') ?? '').trim()}`,
      `Kategori: ${String(formData.get('category') ?? '')}`,
      `Kecamatan: ${neighborhood}`,
      `Alamat: ${address}`,
      `Google Maps: ${mapsUrl}`,
      `Jam buka: ${String(formData.get('operatingHours') ?? '').trim()}`,
      `WhatsApp usaha: +${normalizedPhone}`,
      `Email: ${String(formData.get('email') ?? '').trim() || 'Tidak dicantumkan'}`,
      `Media sosial/website: ${String(formData.get('social') ?? '').trim() || 'Tidak dicantumkan'}`,
      'Persetujuan publikasi: Saya setuju detail di atas ditampilkan kepada calon pembeli melalui katalog SuroCraft.',
      '',
      'Cerita usaha:',
      String(formData.get('story') ?? '').trim(),
      '',
      'Contoh produk:',
      productsMessage,
      '',
      'Saya akan mengirim foto produk sebagai lampiran di chat ini.',
    ].join('\n')

    setSubmissionId(id)
    setWhatsappUrl(createWhatsAppUrl(message))
    setSubmissionState('success')
  }

  function startAnotherSubmission() {
    setSubmissionState('idle')
    setSubmissionId('')
    setWhatsappUrl('')
    setProductCount(1)
    setPhoneError(undefined)
  }

  const statusWhatsappUrl = createWhatsAppUrl(
    `Halo admin SuroCraft, saya ingin menanyakan status pengajuan dengan ID ${submissionId}.`,
  )

  return (
    <div className="registration-page">
      <Container>
        <div className="registration-page__layout">
          <section className="registration-page__intro">
            <Badge variant="accent">Ruang untuk usaha lokal</Badge>
            <SectionHeading
              eyebrow="Bergabung bersama SuroCraft"
              level={1}
              title="Bawa karya tanganmu lebih jauh."
              accent="lebih jauh."
              description="Kenalkan kerajinan dan ceritamu kepada lebih banyak orang di Surabaya."
            />
            <div className="registration-benefits">
              {benefits.map((benefit) => (
                <Card
                  className={`registration-benefit registration-benefit--${benefit.tone}`}
                  key={benefit.number}
                >
                  <span className="registration-benefit__number">
                    {benefit.number}
                  </span>
                  <div>
                    <h2>{benefit.title}</h2>
                    <p>{benefit.description}</p>
                  </div>
                </Card>
              ))}
            </div>
            <p className="registration-page__note">
              SuroCraft adalah etalase digital untuk membantu pengrajin lokal
              ditemukan dan dihubungi langsung.
            </p>
          </section>

          <Card className="registration-form-card">
            <div className="registration-form-card__header">
              <p className="section-heading__eyebrow">Formulir pendaftaran</p>
              <h2>Kenalkan usaha kerajinanmu.</h2>
              <p>
                Lengkapi profil, lokasi, dan contoh produk. Kolom bertanda *
                wajib diisi.
              </p>
            </div>

            {submissionState === 'success' ? (
              <div className="registration-success" role="status">
                <Badge variant="primary">ID pengajuan siap</Badge>
                <h3>Langkah terakhir: kirim detail ke admin.</h3>
                <p>
                  WhatsApp akan terbuka dengan pesan pendaftaran yang sudah
                  terisi. Periksa pesannya, lalu tekan Kirim agar pengajuan
                  diterima admin SuroCraft.
                </p>
                <div className="registration-success__id">
                  <span>Simpan ID ini untuk menanyakan status:</span>
                  <strong>{submissionId}</strong>
                </div>
                <div className="registration-success__actions">
                  <Button
                    href={whatsappUrl}
                    rel="noopener noreferrer"
                    size="lg"
                    target="_blank"
                  >
                    Buka WhatsApp & kirim pendaftaran
                  </Button>
                  <Button
                    href={statusWhatsappUrl}
                    rel="noopener noreferrer"
                    size="sm"
                    target="_blank"
                    variant="outline"
                  >
                    Tanyakan status dengan ID
                  </Button>
                  <Button onClick={startAnotherSubmission} variant="ghost">
                    Buat pengajuan lain
                  </Button>
                </div>
                <p className="registration-success__note">
                  Pesan berisi detail usaha dan contoh produk. Lampirkan foto
                  produk di chat sebelum menekan Kirim.
                </p>
              </div>
            ) : (
              <form className="registration-form" onSubmit={handleSubmit}>
                <div className="registration-form__grid">
                  <Input
                    autoComplete="name"
                    id="owner-name"
                    label="Nama pemilik usaha *"
                    name="ownerName"
                    placeholder="Nama lengkap"
                    required
                  />
                  <Input
                    autoComplete="organization"
                    id="business-name"
                    label="Nama UMKM *"
                    name="businessName"
                    placeholder="Nama usaha kerajinan"
                    required
                  />
                  <div className="field">
                    <label className="field__label" htmlFor="business-category">
                      Kategori kerajinan *
                    </label>
                    <select
                      className="field__input"
                      defaultValue=""
                      id="business-category"
                      name="category"
                      required
                    >
                      <option disabled value="">
                        Pilih kategori
                      </option>
                      {craftCategories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label
                      className="field__label"
                      htmlFor="business-neighborhood"
                    >
                      Kecamatan di Surabaya *
                    </label>
                    <select
                      autoComplete="address-level3"
                      className="field__input"
                      defaultValue=""
                      id="business-neighborhood"
                      name="neighborhood"
                      required
                    >
                      <option disabled value="">
                        Pilih kecamatan
                      </option>
                      {surabayaNeighborhoods.map((neighborhood) => (
                        <option key={neighborhood} value={neighborhood}>
                          {neighborhood}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    autoComplete="tel"
                    error={phoneError}
                    id="business-whatsapp"
                    inputMode="tel"
                    label="Nomor WhatsApp *"
                    maxLength={24}
                    name="whatsapp"
                    onChange={(event) => {
                      setPhoneError(undefined)
                      // the field counts as filled in (and turns green) only
                      // once it holds a whole, valid number
                      event.currentTarget.setCustomValidity(
                        isValidPhone(event.currentTarget.value) ? '' : PHONE_HINT,
                      )
                    }}
                    placeholder="Contoh: 0812 3456 7890"
                    required
                    type="tel"
                  />
                  <Input
                    autoComplete="email"
                    id="business-email"
                    label="Email (opsional)"
                    name="email"
                    placeholder="nama@email.com"
                    type="email"
                  />
                  <Input
                    autoComplete="url"
                    id="business-social"
                    label="Instagram atau website (opsional)"
                    name="social"
                    placeholder="@namausaha atau tautan"
                  />
                </div>

                <section className="registration-form__location">
                  <h3 className="field__label">Lokasi usaha *</h3>
                  <div className="registration-form__grid registration-form__location-grid">
                    <Input
                      autoComplete="street-address"
                      aria-describedby="business-location-hint"
                      id="business-address"
                      label="Alamat lengkap *"
                      minLength={10}
                      name="address"
                      placeholder="Nama jalan, nomor, kelurahan"
                      required
                      title="Tulis alamat lengkap, minimal 10 karakter"
                    />
                    <Input
                      aria-describedby="business-location-hint"
                      id="business-maps"
                      inputMode="url"
                      label="Tautan Google Maps *"
                      name="mapsUrl"
                      onChange={(event) =>
                        // only a Google Maps link turns the field green
                        event.currentTarget.setCustomValidity(
                          isMapsLink(event.currentTarget.value)
                            ? ''
                            : MAPS_HINT,
                        )
                      }
                      placeholder="https://maps.app.goo.gl/..."
                      required
                      type="url"
                    />
                  </div>
                  <span className="registration-form__hint" id="business-location-hint">
                    Buka lokasi usahamu di Google Maps, tekan Bagikan, lalu
                    salin tautannya ke sini.
                  </span>
                </section>

                <OperatingHoursPicker />

                <fieldset
                  aria-describedby="registration-products-hint"
                  className="registration-products"
                >
                  <legend>Contoh produk (1–3 produk) *</legend>
                  <p
                    className="registration-form__hint"
                    id="registration-products-hint"
                  >
                    Isi nama, harga, dan bahan untuk setiap contoh produk.
                  </p>
                  {Array.from({ length: productCount }, (_, index) => (
                    <div className="registration-product" key={index}>
                      <span className="registration-product__number">
                        Produk {index + 1}
                      </span>
                      <div className="registration-product__fields">
                        <Input
                          id={`product-name-${index}`}
                          label="Nama produk *"
                          name="productName"
                          placeholder="Contoh: Tas anyaman"
                          required
                        />
                        <PriceInput
                          id={`product-price-${index}`}
                          name="productPrice"
                        />
                        <Input
                          id={`product-materials-${index}`}
                          label="Bahan *"
                          name="productMaterials"
                          placeholder="Contoh: Serat eceng gondok"
                          required
                        />
                      </div>
                    </div>
                  ))}
                  <div className="registration-products__actions">
                    {productCount < 3 && (
                      <Button
                        onClick={() =>
                          setProductCount((count) => Math.min(count + 1, 3))
                        }
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Tambah produk
                      </Button>
                    )}
                    {productCount > 1 && (
                      <Button
                        onClick={() =>
                          setProductCount((count) => Math.max(count - 1, 1))
                        }
                        size="sm"
                        type="button"
                        variant="ghost"
                      >
                        Hapus produk terakhir
                      </Button>
                    )}
                  </div>
                  <p className="registration-form__hint">
                    Foto produk belum diunggah di sini. Kirim 1–3 foto sebagai
                    lampiran di WhatsApp setelah pesan disiapkan.
                  </p>
                </fieldset>

                <StoryField />

                <div className="registration-form__privacy">
                  <p className="registration-form__privacy-note">
                    Nama pemilik, nama UMKM, nomor WhatsApp, kecamatan/alamat,
                    jam buka, cerita dan contoh produk, serta email atau media
                    sosial bila diisi akan dibagikan kepada calon pembeli
                    melalui katalog SuroCraft.
                  </p>
                  <label className="registration-form__consent">
                    <input name="privacyConsent" required type="checkbox" />
                    <span>
                      Saya menyetujui data tersebut ditampilkan di katalog dan
                      dapat diakses calon pembeli. *
                    </span>
                  </label>
                </div>

                <Button
                  className="registration-form__submit"
                  size="lg"
                  type="submit"
                >
                  Siapkan pengajuan
                </Button>
                <p className="registration-form__disclaimer">
                  Pesan pendaftaran akan terisi otomatis untuk admin SuroCraft.
                  Kamu tinggal memeriksa detailnya dan menekan Kirim.
                </p>
              </form>
            )}
          </Card>
        </div>
      </Container>
    </div>
  )
}
