import { useState, type FormEvent } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Input } from '../components/ui/Input'
import { SectionHeading } from '../components/ui/SectionHeading'
import { craftCategories } from '../data/products'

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

type SubmissionState = 'idle' | 'loading' | 'success' | 'error'

const submissionStorageKey = 'surocraft-business-submissions'

export function RegisterBusinessPage() {
  const [submissionState, setSubmissionState] =
    useState<SubmissionState>('idle')
  const [phoneError, setPhoneError] = useState<string>()
  const [neighborhoodError, setNeighborhoodError] = useState<string>()
  const [submissionId, setSubmissionId] = useState('')
  const [submissionError, setSubmissionError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)
    const phone = String(formData.get('whatsapp') ?? '')
    const phoneDigits = phone.replace(/\D/g, '')
    const normalizedPhone = phoneDigits.startsWith('0')
      ? `62${phoneDigits.slice(1)}`
      : phoneDigits
    const neighborhood = String(formData.get('neighborhood') ?? '').trim()
    const normalizedNeighborhood = neighborhood.toLocaleLowerCase('id-ID')
    const isSurabayaNeighborhood = surabayaNeighborhoods.some(
      (item) =>
        item.toLocaleLowerCase('id-ID') === normalizedNeighborhood,
    )

    if (!/^628\d{8,11}$/.test(normalizedPhone)) {
      setPhoneError(
        'Masukkan nomor WhatsApp Indonesia yang valid, misalnya 0812 3456 7890.',
      )
      setSubmissionState('idle')
      return
    }

    if (!isSurabayaNeighborhood) {
      setNeighborhoodError(
        'Masukkan nama kecamatan yang berada di Kota Surabaya.',
      )
      setSubmissionState('idle')
      return
    }

    setPhoneError(undefined)
    setNeighborhoodError(undefined)
    setSubmissionError('')
    setSubmissionState('loading')

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 350))

      const storedSubmissions = JSON.parse(
        window.localStorage.getItem(submissionStorageKey) ?? '[]',
      )
      const submissions = Array.isArray(storedSubmissions)
        ? storedSubmissions
        : []
      const id = `SC-${Date.now().toString().slice(-8)}`
      const submission = {
        id,
        ownerName: String(formData.get('ownerName') ?? ''),
        businessName: String(formData.get('businessName') ?? ''),
        category: String(formData.get('category') ?? ''),
        neighborhood,
        whatsapp: normalizedPhone,
        email: String(formData.get('email') ?? ''),
        social: String(formData.get('social') ?? ''),
        story: String(formData.get('story') ?? ''),
        submittedAt: new Date().toISOString(),
      }

      window.localStorage.setItem(
        submissionStorageKey,
        JSON.stringify([...submissions, submission]),
      )
      setSubmissionId(id)
      setSubmissionState('success')
      form.reset()
    } catch {
      setSubmissionError(
        'Data belum dapat disimpan pada browser ini. Coba lagi atau aktifkan penyimpanan lokal.',
      )
      setSubmissionState('error')
    }
  }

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
                Isi informasi dasar usaha. Kolom bertanda * wajib diisi.
              </p>
            </div>

            {submissionState === 'loading' && (
              <div className="registration-status" role="status">
                Menyimpan pengajuan pada browser...
              </div>
            )}

            {submissionState === 'success' && (
              <div className="registration-success" role="status">
                <strong>Pengajuan berhasil disimpan.</strong>
                <span>
                  Nomor pengajuan: <strong>{submissionId}</strong>. Data
                  tersimpan hanya pada browser ini.
                </span>
              </div>
            )}

            {submissionState === 'error' && (
              <div className="registration-error" role="alert">
                {submissionError}
              </div>
            )}

            <form
              aria-busy={submissionState === 'loading'}
              className="registration-form"
              onChange={() => {
                if (
                  submissionState === 'success' ||
                  submissionState === 'error'
                ) {
                  setSubmissionState('idle')
                }
              }}
              onSubmit={handleSubmit}
            >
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
                <Input
                  autoComplete="address-level3"
                  error={neighborhoodError}
                  id="business-neighborhood"
                  label="Kecamatan di Surabaya *"
                  name="neighborhood"
                  onChange={() => setNeighborhoodError(undefined)}
                  placeholder="Contoh: Wonokromo"
                  required
                />
                <Input
                  autoComplete="tel"
                  error={phoneError}
                  id="business-whatsapp"
                  inputMode="tel"
                  label="Nomor WhatsApp *"
                  maxLength={24}
                  name="whatsapp"
                  onChange={() => setPhoneError(undefined)}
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

              <div className="field registration-form__story-field">
                <label className="field__label" htmlFor="business-story">
                  Cerita singkat tentang usahamu *
                </label>
                <textarea
                  aria-describedby="business-story-hint"
                  className="field__input registration-form__textarea"
                  id="business-story"
                  maxLength={500}
                  minLength={20}
                  name="story"
                  placeholder="Ceritakan jenis kerajinan, bahan, dan proses pembuatannya."
                  required
                  rows={4}
                />
                <span
                  className="registration-form__hint"
                  id="business-story-hint"
                >
                  Minimal 20 karakter, maksimal 500 karakter.
                </span>
              </div>

              <label className="registration-form__consent">
                <input name="confirmation" required type="checkbox" />
                <span>
                  Saya memastikan informasi yang diisi benar dan usaha berada
                  di Surabaya.
                </span>
              </label>

              <Button
                className="registration-form__submit"
                disabled={submissionState === 'loading'}
                size="lg"
                type="submit"
              >
                {submissionState === 'loading'
                  ? 'Menyimpan...'
                  : 'Kirim pendaftaran'}
              </Button>
              <p className="registration-form__disclaimer">
                Formulir ini menyimpan pengajuan pada browser. Data tidak
                dikirim ke server.
              </p>
            </form>
          </Card>
        </div>
      </Container>
    </div>
  )
}
