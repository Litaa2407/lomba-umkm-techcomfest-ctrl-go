// The ready-made shop of the demo seller account (penjual@surocraft.id), so
// a judge who signs in lands on a live shop with products instead of an
// empty application form.
//
// The shop is fictional and shows in the public catalog with the
// "Toko demo" badge, like any shop approved in demo mode.
//
// ── GANTI FOTO DI SINI ──────────────────────────────────────────────────
// The photos live in src/assets/demo/. Use photos the team owns or has
// permission to use; never another artisan's.
//
// After changing anything here, raise VERSION in store.ts by one: browsers
// keep the demo data they saw first, and only a new VERSION makes them
// (including the judges' browsers) load this shop again.
import pouchPhoto from '../assets/demo/rajut-pouch.jpg'
import bouquetPhoto from '../assets/demo/rajut-buket.jpg'
import type { LogEntry, Product, Shop } from './types'

export const DEMO_SHOP_ID = 'shop-demo-seller'
const DEMO_SHOP_NAME = 'Rajut Mungil Demo'

export function demoSellerShop(ownerId: string, adminId: string, now: number) {
  const day = 86400000

  const shop: Shop = {
    id: DEMO_SHOP_ID,
    slug: 'rajut-mungil-demo',
    ownerId,
    status: 'approved',
    ownerName: 'Penjual Demo',
    name: DEMO_SHOP_NAME,
    category: 'Aksesori',
    story:
      'Toko contoh untuk mencoba dasbor penjual SuroCraft. Semua datanya fiktif: pouch serut dan buket bunga rajut berkarakter hewan yang dirajut tangan dari benang katun, satu per satu.',
    logo: bouquetPhoto,
    neighborhood: 'Genteng',
    address: 'Alamat contoh, Kec. Genteng, Surabaya (fiktif).',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Surabaya',
    hours: [
      {
        id: 0,
        days: [true, true, true, true, true, true, false],
        open: '09:00',
        close: '17:00',
      },
    ],
    hoursText: 'Senin–Sabtu 09.00–17.00, Minggu tutup.',
    // left empty on purpose: a made-up number could belong to someone real
    whatsapp: '',
    email: 'penjual@surocraft.id',
    social: '',
    proofPhotos: [pouchPhoto],
    samples: [
      {
        name: 'Pouch serut rajut',
        price: 45000,
        materials: 'Benang katun susu',
        photo: pouchPhoto,
      },
    ],
    nib: '',
    step: 3,
    createdAt: now - 7 * day,
    submittedAt: now - 6 * day,
    decidedAt: now - 5 * day,
  }

  const product = (
    id: string,
    fields: Pick<Product, 'name' | 'price' | 'materials' | 'description' | 'photos'>,
    status: Product['status'] = 'visible',
    age = 5,
  ): Product => ({
    id: `demo-${id}`,
    shopId: DEMO_SHOP_ID,
    status,
    createdAt: now - age * day,
    updatedAt: now - age * day,
    ...fields,
  })

  const products: Product[] = [
    product('pouch', {
      name: 'Pouch serut rajut',
      price: 45000,
      materials: 'Benang katun susu, tali serut',
      description:
        'Pouch kecil dengan tali serut untuk menyimpan earphone, kosmetik, atau koin. Motif bisa dipilih: buah, bunga, hewan, dan lainnya.',
      photos: [pouchPhoto],
    }),
    product(
      'buket',
      {
        name: 'Buket bunga rajut karakter',
        price: 35000,
        materials: 'Benang katun susu, dakron, kawat tangkai',
        description:
          'Bunga rajut berkepala hewan lucu dengan tangkai dan daun rajut. Bisa dibeli satuan atau dirangkai jadi buket untuk hadiah wisuda dan ulang tahun.',
        photos: [bouquetPhoto],
      },
      'visible',
      4,
    ),
    // hidden by the seller, to show what "sembunyikan" looks like
    product(
      'pouch-custom',
      {
        name: 'Pouch rajut custom nama (pesanan penuh)',
        price: 60000,
        materials: 'Benang katun susu, tali serut',
        description:
          'Pouch serut dengan nama atau inisial pesanan. Disembunyikan sementara karena antrean pesanan sedang penuh.',
        photos: [pouchPhoto],
      },
      'hidden',
      2,
    ),
  ]

  const log: LogEntry = {
    id: 'log-demo-approve',
    at: now - 5 * day,
    adminId,
    action: 'Menyetujui toko',
    target: DEMO_SHOP_NAME,
  }

  return { shop, products, log }
}
