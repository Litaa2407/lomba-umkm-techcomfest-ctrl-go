import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { DemoNotice } from '../components/demo/DemoNotice'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Input } from '../components/ui/Input'
import { SectionHeading } from '../components/ui/SectionHeading'
import {
  accountByEmail,
  activateSellerSession,
  DEMO_ACCOUNTS,
  signIn,
  useSession,
  verifyLocalSellerPassword,
} from '../demo/store'
import {
  firebaseAuthErrorMessage,
  isFirebaseAuthError,
  registerSellerWithFirebase,
  signInSellerWithFirebase,
} from '../demo/firebaseAuth'
import { isFirebaseAuthConfigured } from '../demo/firebase'

// Sellers and admins use the same door; the account decides where it leads
export function LoginPage() {
  const session = useSession()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const next = params.get('next')

  const home = (role: 'seller' | 'admin') =>
    next?.startsWith(role === 'admin' ? '/admin' : '/dasbor')
      ? next
      : role === 'admin'
        ? '/admin'
        : '/dasbor'

  if (session) return <Navigate replace to={home(session.role)} />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const localAccount = accountByEmail(email)
      if (
        !isFirebaseAuthConfigured ||
        localAccount?.role === 'admin' ||
        localAccount?.id === 'seller-demo'
      ) {
        const account = signIn(email, password)
        if (!account) {
          setError('Email atau kata sandi salah.')
          return
        }
        navigate(home(account.role), { replace: true })
        return
      }

      if (localAccount?.role !== 'seller') {
        setError('Akun penjual tidak ditemukan di perangkat ini.')
        return
      }

      try {
        await signInSellerWithFirebase(email, password)
      } catch (problem) {
        if (
          !isFirebaseAuthError(problem, 'auth/user-not-found') ||
          !verifyLocalSellerPassword(email, password)
        ) {
          setError(firebaseAuthErrorMessage(problem))
          return
        }
        await registerSellerWithFirebase(email, password)
      }

      const account = activateSellerSession(email)
      if (!account) {
        setError('Profil penjual lokal tidak ditemukan. Silakan daftar kembali.')
        return
      }
      navigate(home(account.role), { replace: true })
    } catch (problem) {
      setError(firebaseAuthErrorMessage(problem))
    } finally {
      setBusy(false)
    }
  }

  function fill(kind: keyof typeof DEMO_ACCOUNTS) {
    setEmail(DEMO_ACCOUNTS[kind].email)
    setPassword(DEMO_ACCOUNTS[kind].password)
    setError('')
  }

  return (
    <div className="registration-page account-page">
      <Container>
        <div className="account-page__layout">
          <SectionHeading
            eyebrow="Ruang penjual & admin"
            level={1}
            title="Masuk ke SuroCraft."
            accent="SuroCraft."
            description="Penjual mengelola toko dan produknya; admin memeriksa pengajuan sebelum toko tampil di katalog."
          />

          <Card className="registration-form-card account-card">
            <form className="registration-form" onSubmit={handleSubmit}>
              <Input
                autoComplete="email"
                id="login-email"
                label="Email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
              <Input
                autoComplete="current-password"
                error={error || undefined}
                id="login-password"
                label="Kata sandi"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
              <Button
                className="registration-form__submit"
                disabled={busy}
                size="lg"
                type="submit"
              >
                {busy ? 'Memeriksa…' : 'Masuk'}
              </Button>
              <p className="account-card__switch">
                Belum punya akun penjual? <Link to="/daftar">Daftar di sini</Link>
              </p>
              <p className="account-card__switch">
                <Link to="/lupa-password">Lupa kata sandi?</Link>
              </p>
            </form>

            <div className="demo-accounts">
              <p className="demo-accounts__title">Akun contoh untuk mencoba</p>
              <button className="demo-accounts__item" onClick={() => fill('seller')} type="button">
                <strong>Penjual</strong>
                <span>
                  {DEMO_ACCOUNTS.seller.email} · {DEMO_ACCOUNTS.seller.password}
                </span>
              </button>
              <button className="demo-accounts__item" onClick={() => fill('admin')} type="button">
                <strong>Admin</strong>
                <span>
                  {DEMO_ACCOUNTS.admin.email} · {DEMO_ACCOUNTS.admin.password}
                </span>
              </button>
            </div>
          </Card>

          <DemoNotice />
        </div>
      </Container>
    </div>
  )
}
