import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DemoNotice } from '../components/demo/DemoNotice'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Input } from '../components/ui/Input'
import { SectionHeading } from '../components/ui/SectionHeading'
import {
  accountByEmail,
  normalizeEmail,
  registerSeller,
  useSession,
} from '../demo/store'
import { isFirebaseAuthConfigured } from '../demo/firebase'
import {
  firebaseAuthErrorMessage,
  registerSellerWithFirebase,
} from '../demo/firebaseAuth'

const steps = [
  {
    number: '01',
    title: 'Buat akun penjual',
    description: 'Cukup nama, email, dan kata sandi.',
    tone: 'peach',
  },
  {
    number: '02',
    title: 'Isi pengajuan toko',
    description: 'Profil, lokasi, jadwal buka, foto tempat usaha, dan contoh produk.',
    tone: 'blue',
  },
  {
    number: '03',
    title: 'Diperiksa admin',
    description: 'Admin mengecek lokasi, kontak, dan foto agar pembeli terhindar dari penipuan.',
    tone: 'sage',
  },
  {
    number: '04',
    title: 'Toko tayang, kelola sendiri',
    description: 'Setelah disetujui, tambah dan ubah produkmu kapan saja dari dasbor.',
    tone: 'peach',
  },
]

export function RegisterBusinessPage() {
  const session = useSession()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '')
    if (password !== String(form.get('confirm') ?? '')) {
      setError('Kedua kata sandi belum sama.')
      return
    }
    const email = normalizeEmail(String(form.get('email') ?? ''))
    if (accountByEmail(email)) {
      setError('Email ini sudah terdaftar. Silakan masuk.')
      return
    }
    setBusy(true)
    setError('')
    try {
      if (isFirebaseAuthConfigured) {
        await registerSellerWithFirebase(email, password)
      }
      const result = registerSeller(
        String(form.get('name') ?? ''),
        email,
        password,
      )
      if (typeof result === 'string') {
        setError(result)
        return
      }
      navigate('/dasbor')
    } catch (problem) {
      setError(firebaseAuthErrorMessage(problem))
    } finally {
      setBusy(false)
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
              accent="lebih jauh."
              description="Daftarkan usahamu, tunggu pemeriksaan admin, lalu kelola toko dan produkmu sendiri."
            />
            <div className="registration-benefits">
              {steps.map((step) => (
                <Card
                  className={`registration-benefit registration-benefit--${step.tone}`}
                  key={step.number}
                >
                  <span className="registration-benefit__number">
                    {step.number}
                  </span>
                  <div>
                    <h2>{step.title}</h2>
                    <p>{step.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <Card className="registration-form-card account-card">
            <div className="registration-form-card__header">
              <p className="section-heading__eyebrow">Akun penjual</p>
              <h2>
                {session ? `Kamu sudah masuk, ${session.name}.` : 'Buat akun dulu.'}
              </h2>
              <p>
                {session
                  ? 'Lanjutkan dari dasbormu.'
                  : 'Setelah akun jadi, kamu langsung diarahkan ke formulir pengajuan toko.'}
              </p>
              {!session && (
                <p className="account-card__login">
                  Sudah punya toko di SuroCraft?{' '}
                  <Link to="/masuk">Masuk ke dasbor penjual</Link>
                </p>
              )}
            </div>

            {session ? (
              <Button size="lg" to={session.role === 'admin' ? '/admin' : '/dasbor'}>
                {session.role === 'admin' ? 'Buka dasbor admin' : 'Buka dasbor penjual'}
              </Button>
            ) : (
              <form className="registration-form" onSubmit={handleSubmit}>
                <Input
                  autoComplete="name"
                  id="signup-name"
                  label="Nama lengkap *"
                  minLength={3}
                  name="name"
                  required
                />
                <Input
                  autoComplete="email"
                  id="signup-email"
                  label="Email *"
                  name="email"
                  onChange={() => setError('')}
                  required
                  type="email"
                />
                <Input
                  autoComplete="new-password"
                  id="signup-password"
                  label="Kata sandi * (min. 6 karakter)"
                  minLength={6}
                  name="password"
                  required
                  type="password"
                />
                <Input
                  autoComplete="new-password"
                  error={error || undefined}
                  id="signup-confirm"
                  label="Ulangi kata sandi *"
                  minLength={6}
                  name="confirm"
                  onChange={() => setError('')}
                  required
                  type="password"
                />
                <Button
                  className="registration-form__submit"
                  disabled={busy}
                  size="lg"
                  type="submit"
                >
                  {busy ? 'Membuat akun…' : 'Buat akun'}
                </Button>
                <p className="account-card__switch">
                  Sudah punya akun? <Link to="/masuk">Masuk</Link>
                </p>
              </form>
            )}
            <DemoNotice />
          </Card>
        </div>
      </Container>
    </div>
  )
}
