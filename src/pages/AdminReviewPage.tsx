import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { DashboardShell } from '../components/demo/DashboardShell'
import { ReasonAction } from '../components/demo/DemoNotice'
import { Button } from '../components/ui/Button'
import { adminNav } from '../demo/adminNav'
import { artisans, formatRupiah } from '../data/products'
import { builtInArtisanIds, waNumber } from '../demo/catalogSync'
import { photoUrl } from '../demo/photos'
import {
  approveShop,
  askForFixes,
  rejectShop,
  useDemo,
  useSession,
} from '../demo/store'
import { SHOP_NOTE_FIELDS, type ShopNoteField } from '../demo/types'
import { formatDate, text } from '../demo/validation'

// What an admin confirms before a shop goes live. Each one blocks a common
// trick: a made-up address, someone else's number, stolen photos.
const CHECKS = [
  'Alamat ada di Google Maps dan cocok dengan kecamatan yang dipilih.',
  'Nomor WhatsApp sudah dihubungi dan dijawab oleh pemilik usaha.',
  'Foto tempat usaha tampak asli (bukan hasil unduhan atau milik toko lain).',
  'Produk termasuk kerajinan tangan dan harganya wajar.',
]

export function AdminReviewPage() {
  const { id } = useParams()
  const state = useDemo()
  const session = useSession()
  const navigate = useNavigate()
  const [checked, setChecked] = useState<boolean[]>(CHECKS.map(() => false))
  const [mode, setMode] = useState<'idle' | 'fix'>('idle')
  const [error, setError] = useState('')

  if (!session)
    return <Navigate replace to={`/masuk?next=/admin/pengajuan/${id}`} />
  if (session.role !== 'admin') return <Navigate replace to="/dasbor" />

  const shop = state.shops.find((entry) => entry.id === id)
  const nav = adminNav({
    pending: state.shops.filter((entry) => entry.status === 'pending').length,
    changes: state.shops.filter((entry) => entry.pendingChange).length,
  })
  if (!shop) {
    return (
      <DashboardShell
        account={session}
        active="pengajuan"
        area="Dasbor admin"
        nav={nav}
        title="Pengajuan tidak ditemukan"
      >
        <Button to="/admin">Kembali ke antrian</Button>
      </DashboardShell>
    )
  }

  const phone = waNumber(shop.whatsapp)
  const duplicates = [
    ...state.shops
      .filter((other) => other.id !== shop.id)
      .filter(
        (other) =>
          waNumber(other.whatsapp) === phone ||
          (other.mapsUrl && other.mapsUrl === shop.mapsUrl),
      )
      .map((other) => `${other.name} (pengajuan lain)`),
    ...artisans
      .filter((artisan) => builtInArtisanIds.includes(artisan.id))
      .filter(
        (artisan) => artisan.whatsappNumber && artisan.whatsappNumber === phone,
      )
      .map((artisan) => `${artisan.name} (toko di katalog)`),
  ]
  const decided = shop.status !== 'pending'
  const allChecked = checked.every(Boolean)
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(shop.address)}&output=embed`

  const finish = (action: () => void) => {
    try {
      action()
      navigate('/admin')
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Gagal.')
    }
  }

  function sendFixes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const notes: Partial<Record<ShopNoteField, string>> = {}
    for (const field of Object.keys(SHOP_NOTE_FIELDS) as ShopNoteField[]) {
      const note = text(data, `note-${field}`)
      if (note) notes[field] = note
    }
    const general = text(data, 'general')
    if (!general && Object.keys(notes).length === 0) {
      setError('Tulis minimal satu catatan untuk penjual.')
      return
    }
    finish(() => askForFixes(shop!.id, general, notes))
  }

  return (
    <DashboardShell
      account={session}
      actions={
        <Link className="dash-back" to="/admin">
          ← Kembali ke antrian
        </Link>
      }
      active="pengajuan"
      area="Dasbor admin"
      eyebrow="Periksa pengajuan"
      nav={nav}
      status={{
        label: decided
          ? 'Sudah diputuskan'
          : `Dikirim ${formatDate(shop.submittedAt)}`,
        tone: decided ? 'neutral' : 'info',
      }}
      title={
        <>
          {shop.name}
          {shop.isSample && <span className="sample-tag">Contoh fiktif</span>}
        </>
      }
    >
      {duplicates.length > 0 && (
        <div className="dash-callout dash-callout--danger" role="alert">
          <strong>Nomor WhatsApp atau tautan Maps sama dengan:</strong>
          <ul>
            {duplicates.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
          <p>
            Bisa jadi akun ganda atau toko yang dipalsukan. Periksa lebih
            teliti.
          </p>
        </div>
      )}

      <div className="review-grid">
        <section className="dash-surface review-card">
          <div className="review-profile">
            <img alt="" src={photoUrl(shop.logo)} />
            <div>
              <h2>{shop.name}</h2>
              <p>
                {shop.category} · oleh {shop.ownerName}
              </p>
            </div>
          </div>
          <dl className="review-data">
            <dt>Cerita</dt>
            <dd>{shop.story}</dd>
            <dt>Alamat</dt>
            <dd>
              {shop.address} (Kec. {shop.neighborhood})
            </dd>
            <dt>Google Maps</dt>
            <dd>
              <a href={shop.mapsUrl} rel="noopener noreferrer" target="_blank">
                {shop.mapsUrl}
              </a>
            </dd>
            <dt>Jadwal</dt>
            <dd>{shop.hoursText}</dd>
            <dt>WhatsApp</dt>
            <dd>
              <a
                href={`https://wa.me/${phone}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                +{phone}
              </a>
            </dd>
            {shop.email && (
              <>
                <dt>Email</dt>
                <dd>{shop.email}</dd>
              </>
            )}
            {shop.social && (
              <>
                <dt>Media sosial</dt>
                <dd>{shop.social}</dd>
              </>
            )}
            <dt>NIB</dt>
            <dd>{shop.nib || 'Tidak diisi'}</dd>
          </dl>

          <h3 className="dash-panel__title">Lokasi menurut alamat</h3>
          <iframe
            className="review-map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={embedUrl}
            title={`Peta alamat ${shop.name}`}
          />
          <p className="registration-form__hint">
            Bandingkan dengan tautan Maps dari penjual: keduanya harus menunjuk
            tempat yang sama.
          </p>

          <h3 className="dash-panel__title">Foto tempat usaha</h3>
          <div className="review-photos">
            {shop.proofPhotos.map((photo) => (
              <a
                href={photoUrl(photo)}
                key={photo}
                rel="noopener noreferrer"
                target="_blank"
              >
                <img alt="Foto tempat usaha" src={photoUrl(photo)} />
              </a>
            ))}
          </div>

          <h3 className="dash-panel__title">Contoh produk</h3>
          <ul className="dash-list">
            {shop.samples.map((sample, index) => (
              <li className="dash-item" key={index}>
                <img
                  alt=""
                  className="dash-item__thumb"
                  src={photoUrl(sample.photo)}
                />
                <div className="dash-item__body">
                  <strong>{sample.name}</strong>
                  <span>
                    {formatRupiah(sample.price)} · {sample.materials}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="dash-surface review-card review-decision">
          {decided ? (
            <p className="dash-empty">
              Pengajuan ini sudah diputuskan. Lihat statusnya di tab Toko.
            </p>
          ) : mode === 'fix' ? (
            <form className="registration-form" onSubmit={sendFixes}>
              <h2>Minta perbaikan</h2>
              <p className="registration-form__hint">
                Isi catatan hanya untuk bagian yang perlu diperbaiki. Penjual
                melihatnya di formulir pengajuan.
              </p>
              {(
                Object.entries(SHOP_NOTE_FIELDS) as [ShopNoteField, string][]
              ).map(([field, label]) => (
                <label className="fix-note" key={field}>
                  <span>{label}</span>
                  <input
                    className="field__input"
                    name={`note-${field}`}
                    placeholder="Tidak ada catatan"
                  />
                </label>
              ))}
              <label className="fix-note">
                <span>Catatan umum</span>
                <textarea className="field__input" name="general" rows={2} />
              </label>
              {error && (
                <p className="field__error" role="alert">
                  {error}
                </p>
              )}
              <div className="dash-row">
                <Button type="submit">Kirim ke penjual</Button>
                <Button onClick={() => setMode('idle')} variant="ghost">
                  Batal
                </Button>
              </div>
            </form>
          ) : (
            <>
              <h2>Daftar periksa</h2>
              <ul className="review-checks">
                {CHECKS.map((check, index) => (
                  <li key={check}>
                    <label>
                      <input
                        checked={checked[index]}
                        onChange={(event) =>
                          setChecked((current) =>
                            current.map((value, i) =>
                              i === index ? event.target.checked : value,
                            ),
                          )
                        }
                        type="checkbox"
                      />
                      <span>{check}</span>
                    </label>
                  </li>
                ))}
              </ul>
              {shop.isSample && (
                <p className="registration-form__hint">
                  Ini pengajuan contoh untuk latihan: bisa diminta perbaikan
                  atau ditolak, tetapi tidak bisa disetujui.
                </p>
              )}
              {error && (
                <p className="field__error" role="alert">
                  {error}
                </p>
              )}
              <div className="review-actions">
                <Button
                  disabled={!allChecked || shop.isSample}
                  onClick={() =>
                    finish(() => approveShop(shop.id, builtInArtisanIds))
                  }
                  size="lg"
                >
                  Setujui & tayangkan
                </Button>
                {!allChecked && !shop.isSample && (
                  <p className="registration-form__hint">
                    Centang semua poin untuk menyetujui.
                  </p>
                )}
                <Button onClick={() => setMode('fix')} variant="outline">
                  Minta perbaikan
                </Button>
                <ReasonAction
                  confirmLabel="Tolak pengajuan"
                  label="Tolak"
                  onConfirm={(reason) =>
                    finish(() => rejectShop(shop.id, reason))
                  }
                  placeholder="Alasan penolakan (dilihat penjual)"
                />
              </div>
            </>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
