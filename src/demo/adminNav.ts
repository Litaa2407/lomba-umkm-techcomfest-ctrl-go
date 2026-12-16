import type { DashNavItem } from '../components/demo/DashboardShell'

// The admin menu, shared with the review page
export function adminNav(counts: {
  pending: number
  changes: number
}): DashNavItem[] {
  return [
    {
      key: 'pengajuan',
      label: 'Pengajuan',
      icon: 'inbox',
      to: '/admin',
      count: counts.pending,
    },
    {
      key: 'perubahan',
      label: 'Perubahan data',
      icon: 'swap',
      to: '/admin?tab=perubahan',
      count: counts.changes,
    },
    { key: 'produk', label: 'Produk', icon: 'box', to: '/admin?tab=produk' },
    { key: 'toko', label: 'Toko', icon: 'store', to: '/admin?tab=toko' },
    { key: 'log', label: 'Log', icon: 'list', to: '/admin?tab=log' },
  ]
}
