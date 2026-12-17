import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { DashboardShell, Icon } from '../components/demo/DashboardShell'
import { adminNav } from '../demo/adminNav'
import { DemoNotice, ReasonAction } from '../components/demo/DemoNotice'
import { Button } from '../components/ui/Button'
import {
  artisans,
  craftCategories,
  formatRupiah,
  products,
} from '../data/products'
import { photoUrl } from '../demo/photos'
import {
  decideChange,
  setCatalogProductRemoved,
  setCatalogShopActive,
  setProductRemoved,
  setShopActive,
  useDemo,
  useSession,
} from '../demo/store'
import type { SensitiveField, ShopStatus } from '../demo/types'
import { formatDate } from '../demo/validation'

type Tab = 'pengajuan' | 'perubahan' | 'produk' | 'toko' | 'log'

const TABS: Tab[] = ['pengajuan', 'perubahan', 'produk', 'toko', 'log']

const TAB_TITLE: Record<Tab, string> = {
  pengajuan: 'Pengajuan toko',
  perubahan: 'Perubahan data',
  produk: 'Pantau produk',
  toko: 'Semua toko',
  log: 'Log tindakan',
}


const FIELD_LABEL: Record<SensitiveField, string> = {
  name: 'Nama UMKM',
  category: 'Kategori',
  neighborhood: 'Kecamatan',
  address: 'Alamat',
  mapsUrl: 'Google Maps',
  whatsapp: 'WhatsApp',
}

const SHOP_STATUS: Record<ShopStatus, string> = {
  draft: 'Draf',
  pending: 'Menunggu',
  needs_fix: 'Perlu perbaikan',
  rejected: 'Ditolak',
  approved: 'Aktif',
  deactivated: 'Nonaktif',
}

export function AdminPage() {
  const state = useDemo()
  const session = useSession()
  const [params] = useSearchParams()
  const requested = params.get('tab') as Tab | null
  const tab: Tab =
    requested && TABS.includes(requested) ? requested : 'pengajuan'
  const [error, setError] = useState('')
  const [productCategory, setProductCategory] = useState('')

  if (!session) return <Navigate replace to="/masuk?next=/admin" />
  if (session.role !== 'admin') return <Navigate replace to="/dasbor" />

  const run = (action: () => void) => {
    try {
      action()
      setError('')
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Gagal.')
    }
  }

  const pending = state.shops
    .filter((shop) => shop.status === 'pending')
    .sort((a, b) => (a.submittedAt ?? 0) - (b.submittedAt ?? 0))
  const changes = state.shops.filter((shop) => shop.pendingChange)
  const liveShops = state.shops.filter((shop) =>
    ['approved', 'deactivated', 'needs_fix', 'rejected'].includes(shop.status),
  )
  const shopById = new Map(state.shops.map((shop) => [shop.id, shop]))
  const inactiveCatalogShops = new Set(
    state.catalogOverrides?.inactiveShopIds ?? [],
  )
  const removedCatalogProducts = new Set(
    state.catalogOverrides?.removedProductIds ?? [],
  )
  const accountName = (id: string) =>
    state.accounts.find((account) => account.id === id)?.name ?? '—'
  const catalogProducts = products
    .filter((product) => !product.artisan.isDemo)
    .map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      photos: product.images.map((image) => image.src),
      status: removedCatalogProducts.has(product.id)
        ? ('removed' as const)
        : ('visible' as const),
      removedReason: state.catalogOverrides?.productReasons[product.id],
      shopInactive: inactiveCatalogShops.has(product.artisan.id),
      createdAt: 0,
      shopName: product.artisan.name,
      source: 'catalog' as const,
      href: `/kerajinan/${product.id}`,
    }))
  const recentProducts = [
    ...catalogProducts,
    ...state.products.map((product) => {
      const shop = shopById.get(product.shopId)
      // A seller's product has a public page (same id as catalogSync.ts
      // gives it) only while its shop is live and the product is showing
      const live =
        shop?.status === 'approved' &&
        Boolean(shop.slug) &&
        product.status === 'visible' &&
        product.photos.length > 0
      return {
        ...product,
        category: shop?.category ?? '',
        shopName: shop?.name ?? '—',
        shopInactive: false,
        source: 'seller' as const,
        href: live && shop ? `/kerajinan/${shop.slug}-${product.id}` : undefined,
      }
    }),
  ].sort((a, b) => b.createdAt - a.createdAt)
  const allShops = [
    ...artisans
      .filter((artisan) => !artisan.isDemo)
      .map((artisan) => ({
        id: artisan.id,
        slug: artisan.id,
        name: artisan.name,
        category: artisan.specialty,
        neighborhood: artisan.neighborhood,
        status: inactiveCatalogShops.has(artisan.id)
          ? ('deactivated' as const)
          : ('approved' as const),
        logo: artisan.logo,
        deactivateReason: state.catalogOverrides?.shopReasons[artisan.id],
        ownerName: 'Katalog SuroCraft',
        productCount: catalogProducts.filter(
          (product) => product.shopName === artisan.name,
        ).length,
        source: 'catalog' as const,
        href: `/pengrajin/${artisan.id}`,
        createdAt: 0,
      })),
    ...liveShops
      .filter((shop) => !shop.isSample)
      .map((shop) => ({
        id: shop.id,
        slug: shop.slug,
        name: shop.name,
        category: shop.category,
        neighborhood: shop.neighborhood,
        status: shop.status,
        logo: photoUrl(shop.logo),
        ownerName: accountName(shop.ownerId),
        productCount: state.products.filter((p) => p.shopId === shop.id).length,
        deactivateReason: shop.deactivateReason,
        source: 'seller' as const,
        createdAt: shop.createdAt,
      })),
  ].sort((a, b) => b.createdAt - a.createdAt)

  const activeCatalogShops = artisans.filter(
    (artisan) => !artisan.isDemo && !inactiveCatalogShops.has(artisan.id),
  ).length
  const activeShops =
    state.shops.filter(
      (shop) => shop.status === 'approved' && !shop.isSample,
    ).length + activeCatalogShops
  const liveProducts =
    state.products.filter((product) => product.status === 'visible').length +
    catalogProducts.filter(
      (product) => product.status === 'visible' && !product.shopInactive,
    ).length
  const removedProducts =
    state.products.filter((product) => product.status === 'removed').length +
    catalogProducts.filter((product) => product.status === 'removed').length

  return (
    <DashboardShell
      account={session}
      active={tab}
      area="Dasbor admin"
      eyebrow="Admin SuroCraft"
      nav={adminNav({ pending: pending.length, changes: changes.length })}
      title={TAB_TITLE[tab]}
    >
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}

      {tab === 'pengajuan' && (
        <>
          <div className="dash-stats dash-stats--four">
            <div
              className="dash-stat"
              data-tone={pending.length ? 'warn' : undefined}
            >
              <Icon name="inbox" />
              <strong>{pending.length}</strong>
              <span>menunggu diperiksa</span>
            </div>
            <div
              className="dash-stat"
              data-tone={changes.length ? 'warn' : undefined}
            >
              <Icon name="swap" />
              <strong>{changes.length}</strong>
              <span>perubahan data</span>
            </div>
            <div className="dash-stat" data-tone="ok">
              <Icon name="store" />
              <strong>{activeShops}</strong>
              <span>toko aktif</span>
            </div>
            <div className="dash-stat">
              <Icon name="box" />
              <strong>{liveProducts}</strong>
              <span>
                produk tayang
                {removedProducts
                  ? ` · ${removedProducts} diturunkan`
                  : ''}
              </span>
            </div>
          </div>
          <div className="dash-surface dash-panel">
            <div className="dash-surface__head">
              <h2>Antrian pemeriksaan</h2>
              <span className="dash-hint">Terlama di atas</span>
            </div>
            {pending.length === 0 && (
              <p className="dash-empty">Tidak ada pengajuan yang menunggu.</p>
            )}
            <ul className="dash-list">
              {pending.map((shop) => (
                <li className="dash-item" key={shop.id}>
                  <img
                    alt=""
                    className="dash-item__thumb dash-item__thumb--round"
                    src={photoUrl(shop.logo)}
                  />
                  <div className="dash-item__body">
                    <strong>
                      {shop.name}
                      {shop.isSample && (
                        <span className="sample-tag">Contoh fiktif</span>
                      )}
                    </strong>
                    <span>
                      {shop.category} · Kec. {shop.neighborhood} · oleh{' '}
                      {shop.ownerName}
                    </span>
                    <span>Dikirim {formatDate(shop.submittedAt)}</span>
                  </div>
                  <div className="dash-item__actions">
                    <Button size="sm" to={`/admin/pengajuan/${shop.id}`}>
                      Periksa
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {tab === 'perubahan' && (
        <div className="dash-surface dash-panel">
          {changes.length === 0 && (
            <>
              <p className="dash-empty">
                Tidak ada permintaan perubahan data.
              </p>
              <p className="registration-form__hint">
                Daftar ini terisi setelah penjual mengajukan perubahan data toko
                melalui dasbor penjual &gt; Profil toko. Belum ada permintaan
                yang masuk dari penjual saat ini.
              </p>
            </>
          )}
          {changes.map((shop) => (
            <article className="change-card" key={shop.id}>
              <h3>
                {shop.name}{' '}
                <span>
                  diajukan {formatDate(shop.pendingChange?.submittedAt)}
                </span>
              </h3>
              <table className="change-table">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Sekarang</th>
                    <th>Diminta</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(shop.pendingChange?.fields ?? {}).map(
                    ([key, value]) => (
                      <tr key={key}>
                        <th>{FIELD_LABEL[key as SensitiveField]}</th>
                        <td>{shop[key as SensitiveField]}</td>
                        <td>
                          <strong>{value}</strong>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
              <p className="registration-form__hint">
                Cek lagi: nomor/lokasi baru masuk akal untuk usaha ini?
                Konfirmasi lewat nomor WhatsApp lama bila ragu.
              </p>
              <div className="dash-row">
                <button
                  className="dash-action dash-action--ok"
                  onClick={() => run(() => decideChange(shop.id, true))}
                  type="button"
                >
                  Setujui perubahan
                </button>
                <ReasonAction
                  confirmLabel="Tolak perubahan"
                  label="Tolak"
                  onConfirm={(note) =>
                    run(() => decideChange(shop.id, false, note))
                  }
                  placeholder="Alasan penolakan untuk penjual"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'produk' && (
        <div className="dash-surface dash-panel">
          <p className="registration-form__hint">
            Produk tayang tanpa menunggu admin. Pantau yang baru masuk dan
            turunkan bila melanggar (barang palsu, bukan kerajinan, harga
            menipu). Produk terbaru dari penjual ditampilkan lebih dahulu.
          </p>
          <div className="field">
            <label className="field__label" htmlFor="admin-product-category">
              Kategori
            </label>
            <select
              className="field__input"
              id="admin-product-category"
              onChange={(event) => setProductCategory(event.target.value)}
              value={productCategory}
            >
              <option value="">Semua kategori</option>
              {craftCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          {recentProducts.filter(
            (product) =>
              !productCategory || product.category === productCategory,
          ).length === 0 && (
            <p className="dash-empty">Belum ada produk pada kategori ini.</p>
          )}
          <ul className="dash-list">
            {recentProducts
              .filter(
                (product) =>
                  !productCategory || product.category === productCategory,
              )
              .map((product) => (
                <li
                  className="dash-item"
                  data-status={product.status}
                  key={product.id}
                >
                  <img
                    alt=""
                    className="dash-item__thumb"
                    src={
                      product.source === 'catalog'
                        ? product.photos[0]
                        : photoUrl(product.photos[0])
                    }
                  />
                  <div className="dash-item__body">
                    <strong>{product.name}</strong>
                    <span>
                      {product.category || '—'} · {formatRupiah(product.price)} ·{' '}
                      {product.shopName} · {formatDate(product.createdAt || undefined)}
                    </span>
                    {product.status === 'removed' && (
                      <span className="dash-item__reason">
                        Diturunkan: {product.removedReason}
                      </span>
                    )}
                    {product.status === 'hidden' && (
                      <span>Disembunyikan penjual</span>
                    )}
                    {product.shopInactive && (
                      <span className="dash-item__reason">
                        Toko dinonaktifkan admin
                      </span>
                    )}
                  </div>
                  <div className="dash-item__actions">
                    {product.source === 'catalog' ? (
                      <>
                        {!product.shopInactive &&
                          product.status !== 'removed' && (
                            <Link className="dash-action" to={product.href}>
                              Lihat
                            </Link>
                          )}
                        {product.status === 'removed' ? (
                          <button
                            className="dash-action"
                            onClick={() =>
                              run(() =>
                                setCatalogProductRemoved(
                                  product.id,
                                  product.name,
                                  false,
                                ),
                              )
                            }
                            type="button"
                          >
                            Pulihkan
                          </button>
                        ) : (
                          <ReasonAction
                            confirmLabel="Turunkan"
                            label="Turunkan"
                            onConfirm={(reason) =>
                              run(() =>
                                setCatalogProductRemoved(
                                  product.id,
                                  product.name,
                                  true,
                                  reason,
                                ),
                              )
                            }
                            placeholder="Alasan untuk menurunkan produk"
                          />
                        )}
                      </>
                    ) : (
                      <>
                        {product.href && (
                          <Link className="dash-action" to={product.href}>
                            Lihat
                          </Link>
                        )}
                        {product.status === 'removed' ? (
                          <button
                            className="dash-action"
                            onClick={() =>
                              run(() => setProductRemoved(product.id, false))
                            }
                            type="button"
                          >
                            Pulihkan
                          </button>
                        ) : (
                          <ReasonAction
                            confirmLabel="Turunkan"
                            label="Turunkan"
                            onConfirm={(reason) =>
                              run(() => setProductRemoved(product.id, true, reason))
                            }
                            placeholder="Alasan untuk penjual"
                          />
                        )}
                      </>
                    )}
                  </div>
                </li>
              ))}
          </ul>
        </div>
      )}

      {tab === 'toko' && (
        <div className="dash-surface dash-panel">
          {allShops.length === 0 && (
            <p className="dash-empty">Belum ada toko yang terdaftar.</p>
          )}
          <ul className="dash-list">
            {allShops.map((shop) => (
              <li className="dash-item" data-status={shop.status} key={shop.id}>
                <img
                  alt=""
                  className="dash-item__thumb dash-item__thumb--round"
                  src={photoUrl(shop.logo)}
                />
                <div className="dash-item__body">
                  <strong>{shop.name}</strong>
                  <span>
                    {SHOP_STATUS[shop.status]} · {shop.category} · Kec.{' '}
                    {shop.neighborhood} · {shop.ownerName} · {shop.productCount}{' '}
                    produk
                  </span>
                  {'deactivateReason' in shop &&
                    shop.status === 'deactivated' && (
                    <span className="dash-item__reason">
                      Alasan: {shop.deactivateReason}
                    </span>
                  )}
                </div>
                <div className="dash-item__actions">
                  {shop.source === 'catalog' && (
                    <>
                      {shop.status === 'approved' && (
                        <Link className="dash-action" to={shop.href}>
                          Lihat
                        </Link>
                      )}
                      {shop.status === 'approved' ? (
                        <ReasonAction
                          confirmLabel="Nonaktifkan"
                          label="Nonaktifkan"
                          onConfirm={(reason) =>
                            run(() =>
                              setCatalogShopActive(
                                shop.id,
                                shop.name,
                                false,
                                reason,
                              ),
                            )
                          }
                          placeholder="Alasan untuk menonaktifkan toko"
                        />
                      ) : (
                        <button
                          className="dash-action dash-action--ok"
                          onClick={() =>
                            run(() =>
                              setCatalogShopActive(
                                shop.id,
                                shop.name,
                                true,
                              ),
                            )
                          }
                          type="button"
                        >
                          Aktifkan lagi
                        </button>
                      )}
                    </>
                  )}
                  {shop.source === 'seller' && shop.status === 'approved' && (
                    <>
                      <Link
                        className="dash-action"
                        to={`/pengrajin/${shop.slug}`}
                      >
                        Lihat
                      </Link>
                      <ReasonAction
                        confirmLabel="Nonaktifkan"
                        label="Nonaktifkan"
                        onConfirm={(reason) =>
                          run(() => setShopActive(shop.id, false, reason))
                        }
                        placeholder="Alasan, misalnya laporan penipuan"
                      />
                    </>
                  )}
                  {shop.source === 'seller' &&
                    shop.status === 'deactivated' && (
                    <button
                      className="dash-action dash-action--ok"
                      onClick={() => run(() => setShopActive(shop.id, true))}
                      type="button"
                    >
                      Aktifkan lagi
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'log' && (
        <div className="dash-surface dash-panel">
          {state.log.length === 0 && (
            <p className="dash-empty">Belum ada tindakan admin.</p>
          )}
          <ol className="admin-log">
            {state.log.map((entry) => (
              <li key={entry.id}>
                <time>{formatDate(entry.at)}</time>
                <span>
                  <strong>{accountName(entry.adminId)}</strong>{' '}
                  {entry.action.toLowerCase()} <em>{entry.target}</em>
                  {entry.note && (
                    <span className="admin-log__note"> — {entry.note}</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <DemoNotice withReset>
        Semua tindakan admin di sini hanya berlaku di browser ini. Tombol reset
        mengembalikan demo ke awal (akun contoh dan satu pengajuan fiktif).
      </DemoNotice>
    </DashboardShell>
  )
}
