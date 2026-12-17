import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ApplicationWizard } from '../components/demo/ApplicationWizard'
import {
  DashboardShell,
  Icon,
  type DashNavItem,
} from '../components/demo/DashboardShell'
import { DemoNotice } from '../components/demo/DemoNotice'
import {
  ProductList,
  ProfileEditor,
  SellerOverview,
} from '../components/demo/ShopManager'
import { Button } from '../components/ui/Button'
import {
  DEMO_ACCOUNTS,
  reopenApplication,
  shopOf,
  useDemo,
  useSession,
} from '../demo/store'
import type { ShopStatus } from '../demo/types'
import { adminWhatsAppUrl, formatDate } from '../demo/validation'

const STATUS: Record<ShopStatus | 'none', { label: string; tone: string }> = {
  none: { label: 'Belum mengajukan', tone: 'neutral' },
  draft: { label: 'Draf pengajuan', tone: 'neutral' },
  pending: { label: 'Sedang diperiksa admin', tone: 'info' },
  needs_fix: { label: 'Perlu perbaikan', tone: 'warn' },
  rejected: { label: 'Pengajuan ditolak', tone: 'danger' },
  approved: { label: 'Toko aktif', tone: 'ok' },
  deactivated: { label: 'Dinonaktifkan admin', tone: 'danger' },
}

const LOCKED = 'Terbuka setelah tokomu disetujui admin'

// Where an application stands, step by step
function Timeline({ status }: { status: ShopStatus }) {
  const reached =
    status === 'pending'
      ? 2
      : status === 'approved'
        ? 4
        : status === 'rejected'
          ? 3
          : 1
  const steps = [
    'Akun dibuat',
    'Pengajuan dikirim',
    'Diperiksa admin',
    'Toko tayang',
  ]
  return (
    <ol className="dash-timeline">
      {steps.map((step, index) => (
        <li
          data-state={
            index < reached ? 'done' : index === reached ? 'current' : undefined
          }
          key={step}
        >
          <span aria-hidden="true">{index < reached ? '✓' : index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  )
}

export function SellerDashboardPage() {
  const state = useDemo()
  const session = useSession()
  const [params] = useSearchParams()

  if (!session) return <Navigate replace to="/masuk?next=/dasbor" />
  if (session.role === 'admin') return <Navigate replace to="/admin" />

  const shop = shopOf(state, session.id)
  const status = shop?.status ?? 'none'
  const live = status === 'approved' && shop
  const products = shop
    ? state.products
        .filter((product) => product.shopId === shop.id)
        .sort((a, b) => b.createdAt - a.createdAt)
    : []
  const requested = params.get('tab')
  const tab = live
    ? requested === 'produk' || requested === 'profil'
      ? requested
      : 'ringkasan'
    : 'pengajuan'

  const nav: DashNavItem[] = live
    ? [
        { key: 'ringkasan', label: 'Ringkasan', icon: 'home', to: '/dasbor' },
        {
          key: 'produk',
          label: 'Produk saya',
          icon: 'box',
          to: '/dasbor?tab=produk',
          count: products.length,
        },
        {
          key: 'profil',
          label: 'Profil toko',
          icon: 'store',
          to: '/dasbor?tab=profil',
        },
      ]
    : [
        {
          key: 'pengajuan',
          label: 'Pengajuan toko',
          icon: 'form',
          to: '/dasbor',
        },
        {
          key: 'produk',
          label: 'Produk saya',
          icon: 'box',
          to: '/dasbor',
          locked: LOCKED,
        },
        {
          key: 'profil',
          label: 'Profil toko',
          icon: 'store',
          to: '/dasbor',
          locked: LOCKED,
        },
      ]

  const title =
    tab === 'produk'
      ? 'Produk saya'
      : tab === 'profil'
        ? 'Profil toko'
        : tab === 'ringkasan'
          ? `Halo, ${session.name}`
          : status === 'needs_fix'
            ? 'Perbaiki pengajuanmu'
            : status === 'pending'
              ? 'Pengajuan terkirim'
              : status === 'rejected'
                ? 'Pengajuan belum diterima'
                : status === 'deactivated'
                  ? 'Toko dinonaktifkan'
                  : 'Ajukan tokomu'

  return (
    <DashboardShell
      account={session}
      actions={
        <Button
          href={adminWhatsAppUrl(
            shop
              ? `Halo Admin SuroCraft, saya ${session.name}, pemilik toko ${shop.name} (ID ${shop.id}). Saya ingin menghubungi admin terkait toko saya.`
              : `Halo Admin SuroCraft, saya ${session.name}, penjual SuroCraft. Saya ingin bertanya mengenai pendaftaran toko.`,
          )}
          rel="noopener noreferrer"
          size="sm"
          target="_blank"
          variant="outline"
        >
          <Icon name="chat" />
          Chat admin
        </Button>
      }
      active={tab}
      area="Dasbor penjual"
      eyebrow={shop?.name || undefined}
      nav={nav}
      sideLinks={
        <>
          {live && (
            <Link className="dash-side__link" to={`/pengrajin/${shop.slug}`}>
              <Icon name="store" />
              Lihat tokoku
            </Link>
          )}
        </>
      }
      status={STATUS[status]}
      title={title}
    >
      {tab === 'ringkasan' && live && (
        <SellerOverview products={products} shop={shop} />
      )}
      {tab === 'produk' && live && (
        <ProductList
          key={params.get('baru') ?? 'list'}
          products={products}
          startNew={params.get('baru') === '1'}
        />
      )}
      {tab === 'profil' && live && <ProfileEditor shop={shop} />}

      {(status === 'none' || status === 'draft' || status === 'needs_fix') && (
        <section className="dash-surface">
          <p className="dash-lead">
            Tiga langkah singkat. Draf tersimpan setiap pindah langkah, jadi
            bisa dilanjutkan kapan saja. Kolom bertanda * wajib diisi.
          </p>
          <ApplicationWizard shop={shop} />
        </section>
      )}

      {status === 'pending' && shop && (
        <section className="dash-surface dash-state">
          <Timeline status={status} />
          <h2>Admin sedang memeriksa tokomu.</h2>
          <p>
            Dikirim {formatDate(shop.submittedAt)}. Admin mengecek lokasi,
            kontak, dan foto usahamu, biasanya 1–2 hari kerja. Halaman ini
            berubah begitu ada keputusan.
          </p>
          <Button
            href={adminWhatsAppUrl(
              `Halo Admin SuroCraft, saya ingin mengabarkan bahwa UMKM dengan ID ${shop.id} dan nama toko ${shop.name} telah mendaftarkan UMKM. Mohon izin untuk menyetujui atau mengonfirmasi toko saya. Terima kasih.`,
            )}
            rel="noopener noreferrer"
            target="_blank"
            variant="outline"
          >
            Konfirmasi lewat WhatsApp
          </Button>
          <p className="dash-hint">
            Mode demo: keluar, lalu masuk sebagai {DEMO_ACCOUNTS.admin.email}{' '}
            untuk memeriksa pengajuanmu sendiri.
          </p>
        </section>
      )}

      {status === 'rejected' && shop && (
        <section className="dash-surface dash-state">
          <Timeline status={status} />
          <h2>Pengajuan belum bisa diterima.</h2>
          <div className="dash-callout dash-callout--danger">
            <strong>Alasan dari admin</strong>
            <p>{shop.rejectReason}</p>
          </div>
          <Button onClick={reopenApplication}>Perbaiki & ajukan lagi</Button>
        </section>
      )}

      {status === 'deactivated' && shop && (
        <section className="dash-surface dash-state">
          <h2>Toko dan produkmu sementara tidak tampil di katalog.</h2>
          <div className="dash-callout dash-callout--danger">
            <strong>Alasan dari admin</strong>
            <p>{shop.deactivateReason}</p>
          </div>
          <Button
            href={adminWhatsAppUrl(
              `Halo admin SuroCraft, saya ingin menanyakan penonaktifan toko "${shop.name}" (ID ${shop.id}).`,
            )}
            rel="noopener noreferrer"
            target="_blank"
            variant="outline"
          >
            Hubungi admin
          </Button>
        </section>
      )}

      <DemoNotice />
    </DashboardShell>
  )
}
