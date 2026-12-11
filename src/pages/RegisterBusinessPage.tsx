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

export function RegisterBusinessPage() {
  const [submitted, setSubmitted] = useState(false)
  const [phoneError, setPhoneError] = useState<string>()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const phone = String(formData.get('whatsapp') ?? '')
    const phoneDigits = phone.replace(/\D/g, '')

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setPhoneError('Masukkan nomor WhatsApp dengan 10–15 angka.')
      setSubmitted(false)
      return
    }

    setPhoneError(undefined)
    setSubmitted(true)
  }

  return (
    <div className="registration-page">
      <Container>
        <div className="registration-page__layout">
          <section className="registration-page__intro">
            <Badge variant="accent">Ruang untuk usaha lokal</Badge>
            <SectionHeading
              eyebrow="Bergabung bersama Ronce"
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
              Ronce adalah etalase digital untuk membantu pengrajin lokal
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

            {submitted && (
              <div className="registration-success" role="status">
                <strong>Formulir berhasil divalidasi.</strong>
                <span>
                  Ini masih demo—informasi belum dikirim atau disimpan ke
                  server.
                </span>
              </div>
            )}

            <form
              className="registration-form"
              onChange={() => {
                if (submitted) setSubmitted(false)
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
                  id="business-neighborhood"
                  label="Kecamatan di Surabaya *"
                  name="neighborhood"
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

              <Button className="registration-form__submit" size="lg" type="submit">
                Kirim pendaftaran
              </Button>
              <p className="registration-form__disclaimer">
                Formulir ini belum terhubung ke backend. Data yang kamu isi
                tidak dikirim atau disimpan.
              </p>
            </form>
          </Card>
        </div>
      </Container>
    </div>
  )
}
