import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Input } from '../components/ui/Input'
import { SectionHeading } from '../components/ui/SectionHeading'
import { firebaseAuthErrorMessage, sendSellerPasswordResetEmail } from '../demo/firebaseAuth'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSent(false)
    setBusy(true)
    try {
      await sendSellerPasswordResetEmail(email)
      setSent(true)
    } catch (problem) {
      setError(firebaseAuthErrorMessage(problem))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="registration-page account-page">
      <Container>
        <div className="account-page__layout">
          <SectionHeading
            eyebrow="Bantuan akun penjual"
            level={1}
            title="Atur ulang kata sandi."
            accent="kata sandi."
            description="Masukkan email akun penjual. Jika email terdaftar, tautan untuk mengatur ulang kata sandi akan dikirim."
          />

          <Card className="registration-form-card account-card">
            <form className="registration-form" onSubmit={handleSubmit}>
              <Input
                autoComplete="email"
                error={error || undefined}
                id="reset-email"
                label="Email akun penjual"
                name="email"
                onChange={(event) => {
                  setEmail(event.target.value)
                  setSent(false)
                }}
                required
                type="email"
                value={email}
              />
              {sent && (
                <p className="wizard__saved" role="status">
                  Jika email terdaftar, tautan reset sudah dikirim. Periksa
                  kotak masuk dan folder spam emailmu.
                </p>
              )}
              <Button
                className="registration-form__submit"
                disabled={busy}
                size="lg"
                type="submit"
              >
                {busy ? 'Mengirim…' : 'Kirim tautan reset'}
              </Button>
              <p className="account-card__switch">
                <Link to="/masuk">Kembali ke halaman masuk</Link>
              </p>
            </form>
          </Card>
        </div>
      </Container>
    </div>
  )
}
