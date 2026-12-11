import accessoryImage from '../assets/handmade-accecoris.jpg'
import wovenImage from '../assets/handmade-anyaman.jpg'
import batikImage from '../assets/handmade-batik.jpg'
import woodImage from '../assets/handmade-kayu.jpg'
import ceramicImage from '../assets/handmade-keramik.jpg'

export const craftCategories = [
  'Batik',
  'Anyaman',
  'Keramik',
  'Kayu',
  'Aksesori',
] as const

export type CraftCategory = (typeof craftCategories)[number]

export type ProductImage = {
  src: string
  alt: string
}

export type Artisan = {
  id: string
  name: string
  specialty: CraftCategory
  neighborhood: string
  address: string
  coordinates: {
    latitude: number
    longitude: number
  }
  story: string
  whatsappNumber: string
}

export type CraftProduct = {
  id: string
  name: string
  category: CraftCategory
  price: number
  description: string
  materials: string
  artisan: Artisan
  images: [ProductImage, ...ProductImage[]]
}

const artisanDirectory = {
  sari: {
    id: 'sari-wulandari',
    name: 'Sari Wulandari',
    specialty: 'Batik',
    neighborhood: 'Wonokromo',
    address: 'Jl. Contoh Batik No. 12, Wonokromo, Surabaya',
    coordinates: { latitude: -7.307, longitude: 112.735 },
    story:
      'Sari mengembangkan motif batik bernuansa pesisir dengan proses canting yang teliti dan warna yang hangat.',
    whatsappNumber: '6280000000000',
  },
  bima: {
    id: 'bima-haryanto',
    name: 'Bima Haryanto',
    specialty: 'Anyaman',
    neighborhood: 'Gubeng',
    address: 'Jl. Contoh Anyaman No. 8, Gubeng, Surabaya',
    coordinates: { latitude: -7.273, longitude: 112.753 },
    story:
      'Bima mengolah bahan serat menjadi benda sehari-hari yang sederhana, kuat, dan dibuat satu per satu.',
    whatsappNumber: '6280000000000',
  },
  nita: {
    id: 'nita-prameswari',
    name: 'Nita Prameswari',
    specialty: 'Keramik',
    neighborhood: 'Sawahan',
    address: 'Jl. Contoh Keramik No. 15, Sawahan, Surabaya',
    coordinates: { latitude: -7.27, longitude: 112.725 },
    story:
      'Nita membentuk keramik secara manual dengan siluet organik yang terinspirasi dari suasana rumah.',
    whatsappNumber: '6280000000000',
  },
  raka: {
    id: 'raka-firmansyah',
    name: 'Raka Firmansyah',
    specialty: 'Kayu',
    neighborhood: 'Genteng',
    address: 'Jl. Contoh Ukir No. 5, Genteng, Surabaya',
    coordinates: { latitude: -7.259, longitude: 112.746 },
    story:
      'Raka memberi kehidupan baru pada kayu melalui ukiran sederhana yang menonjolkan karakter seratnya.',
    whatsappNumber: '6280000000000',
  },
  maya: {
    id: 'maya-putri',
    name: 'Maya Putri',
    specialty: 'Aksesori',
    neighborhood: 'Tegalsari',
    address: 'Jl. Contoh Manik No. 20, Tegalsari, Surabaya',
    coordinates: { latitude: -7.273, longitude: 112.737 },
    story:
      'Maya merangkai manik-manik menjadi aksesori personal dengan perpaduan warna yang ceria.',
    whatsappNumber: '6280000000000',
  },
} satisfies Record<string, Artisan>

export const artisans = Object.values(artisanDirectory)

export const products: CraftProduct[] = [
  {
    id: 'batik-pesisir-senja',
    name: 'Kain Batik Pesisir Senja',
    category: 'Batik',
    price: 285000,
    description:
      'Kain batik bermotif alur pesisir dengan warna hangat. Setiap lembar dikerjakan perlahan menggunakan canting.',
    materials: 'Kain katun',
    artisan: artisanDirectory.sari,
    images: [
      {
        src: batikImage,
        alt: 'Pengrajin Surabaya sedang membatik dengan canting',
      },
    ],
  },
  {
    id: 'selendang-motif-taman',
    name: 'Selendang Motif Taman',
    category: 'Batik',
    price: 195000,
    description:
      'Selendang ringan dengan pola terinspirasi taman kota, cocok untuk pelengkap busana sehari-hari.',
    materials: 'Kain katun',
    artisan: artisanDirectory.sari,
    images: [
      {
        src: batikImage,
        alt: 'Detail proses pembuatan motif batik menggunakan canting',
      },
    ],
  },
  {
    id: 'tas-batik-pesisir',
    name: 'Tas Batik Pesisir',
    category: 'Batik',
    price: 138000,
    description:
      'Tas kain praktis dengan aksen motif pesisir yang dibuat melalui proses batik tulis.',
    materials: 'Kain katun dan furing',
    artisan: artisanDirectory.sari,
    images: [
      {
        src: batikImage,
        alt: 'Pengrajin membuat pola batik tulis untuk koleksi kain lokal',
      },
    ],
  },
  {
    id: 'taplak-batik-taman',
    name: 'Taplak Batik Taman',
    category: 'Batik',
    price: 165000,
    description:
      'Taplak meja bermotif flora yang menghadirkan sentuhan warna hangat di rumah.',
    materials: 'Kain katun',
    artisan: artisanDirectory.sari,
    images: [
      {
        src: batikImage,
        alt: 'Detail motif flora yang sedang dikerjakan dengan canting',
      },
    ],
  },
  {
    id: 'pouch-batik-kota',
    name: 'Pouch Batik Kota',
    category: 'Batik',
    price: 68000,
    description:
      'Pouch kecil untuk menyimpan kebutuhan harian, dibuat dari kain bermotif batik.',
    materials: 'Kain katun dan ritsleting',
    artisan: artisanDirectory.sari,
    images: [
      {
        src: batikImage,
        alt: 'Proses membatik kain untuk aksesori buatan tangan',
      },
    ],
  },
  {
    id: 'keranjang-anyam-loka',
    name: 'Keranjang Anyam Loka',
    category: 'Anyaman',
    price: 145000,
    description:
      'Keranjang serbaguna dengan pola anyam rapat yang memberi tekstur alami pada ruang.',
    materials: 'Serat alami',
    artisan: artisanDirectory.bima,
    images: [
      {
        src: wovenImage,
        alt: 'Pengrajin menganyam keranjang dari serat alami',
      },
    ],
  },
  {
    id: 'wadah-anyam-senja',
    name: 'Wadah Anyam Senja',
    category: 'Anyaman',
    price: 89000,
    description:
      'Wadah kecil buatan tangan untuk menyimpan benda-benda mungil di rumah.',
    materials: 'Serat alami',
    artisan: artisanDirectory.bima,
    images: [
      {
        src: wovenImage,
        alt: 'Tangan pengrajin membentuk anyaman dengan teliti',
      },
    ],
  },
  {
    id: 'alas-anyam-serat-bumi',
    name: 'Alas Anyam Serat Bumi',
    category: 'Anyaman',
    price: 76000,
    description:
      'Alas serbaguna dengan susunan serat alami yang memberi tekstur sederhana pada meja.',
    materials: 'Serat alami',
    artisan: artisanDirectory.bima,
    images: [
      {
        src: wovenImage,
        alt: 'Pengrajin menyusun serat alami menjadi pola anyaman',
      },
    ],
  },
  {
    id: 'tas-anyam-pagi',
    name: 'Tas Anyam Pagi',
    category: 'Anyaman',
    price: 210000,
    description:
      'Tas ringan dengan pola anyam buatan tangan untuk menemani kegiatan sehari-hari.',
    materials: 'Serat alami dan pegangan kain',
    artisan: artisanDirectory.bima,
    images: [
      {
        src: wovenImage,
        alt: 'Proses menganyam serat untuk kerajinan lokal Surabaya',
      },
    ],
  },
  {
    id: 'kotak-anyam-kenanga',
    name: 'Kotak Anyam Kenanga',
    category: 'Anyaman',
    price: 112000,
    description:
      'Kotak penyimpanan kecil dengan tutup anyaman rapat untuk menjaga barang tetap tertata.',
    materials: 'Serat alami',
    artisan: artisanDirectory.bima,
    images: [
      {
        src: wovenImage,
        alt: 'Tangan pengrajin merapikan anyaman serat alami',
      },
    ],
  },
  {
    id: 'cangkir-keramik-rona',
    name: 'Cangkir Keramik Rona',
    category: 'Keramik',
    price: 78000,
    description:
      'Cangkir dengan bentuk organik dan sentuhan akhir buatan tangan; tiap hasil memiliki karakter unik.',
    materials: 'Tanah liat dan glasir',
    artisan: artisanDirectory.nita,
    images: [
      {
        src: ceramicImage,
        alt: 'Pengrajin membentuk keramik dengan tangan di meja kerja',
      },
    ],
  },
  {
    id: 'mangkuk-keramik-pagi',
    name: 'Mangkuk Keramik Pagi',
    category: 'Keramik',
    price: 96000,
    description:
      'Mangkuk serbaguna dengan bentuk lembut yang dibuat melalui proses pembentukan dan pembakaran keramik.',
    materials: 'Tanah liat dan glasir',
    artisan: artisanDirectory.nita,
    images: [
      {
        src: ceramicImage,
        alt: 'Proses pembuatan keramik handmade oleh pengrajin lokal',
      },
    ],
  },
  {
    id: 'vas-keramik-awan',
    name: 'Vas Keramik Awan',
    category: 'Keramik',
    price: 132000,
    description:
      'Vas dekoratif bersiluet lembut yang dibentuk dan diselesaikan secara manual.',
    materials: 'Tanah liat dan glasir',
    artisan: artisanDirectory.nita,
    images: [
      {
        src: ceramicImage,
        alt: 'Pengrajin membentuk tanah liat menjadi keramik dekoratif',
      },
    ],
  },
  {
    id: 'piring-keramik-senja',
    name: 'Piring Keramik Senja',
    category: 'Keramik',
    price: 118000,
    description:
      'Piring kecil dengan permukaan glasir yang memberi karakter unik pada tiap karya.',
    materials: 'Tanah liat dan glasir',
    artisan: artisanDirectory.nita,
    images: [
      {
        src: ceramicImage,
        alt: 'Proses merapikan bentuk keramik buatan tangan',
      },
    ],
  },
  {
    id: 'tempat-lilin-tanah',
    name: 'Tempat Lilin Tanah',
    category: 'Keramik',
    price: 64000,
    description:
      'Tempat lilin mungil dengan bentuk sederhana, cocok sebagai aksen dekorasi ruang.',
    materials: 'Tanah liat dan glasir',
    artisan: artisanDirectory.nita,
    images: [
      {
        src: ceramicImage,
        alt: 'Detail pengerjaan keramik handmade oleh pengrajin Surabaya',
      },
    ],
  },
  {
    id: 'papan-saji-ukir',
    name: 'Papan Saji Ukir Daun',
    category: 'Kayu',
    price: 175000,
    description:
      'Papan saji dengan ukiran daun sederhana yang menonjolkan pola alami kayu.',
    materials: 'Kayu solid',
    artisan: artisanDirectory.raka,
    images: [
      {
        src: woodImage,
        alt: 'Pengrajin mengukir pola pada kayu menggunakan pahat',
      },
    ],
  },
  {
    id: 'hiasan-kayu-aksara',
    name: 'Hiasan Kayu Aksara',
    category: 'Kayu',
    price: 125000,
    description:
      'Hiasan meja dengan detail ukiran yang dikerjakan perlahan untuk menampilkan kehangatan kayu.',
    materials: 'Kayu solid',
    artisan: artisanDirectory.raka,
    images: [
      {
        src: woodImage,
        alt: 'Detail pengerjaan ukiran kayu oleh pengrajin Surabaya',
      },
    ],
  },
  {
    id: 'tatakan-kayu-kota',
    name: 'Tatakan Kayu Kota',
    category: 'Kayu',
    price: 48000,
    description:
      'Tatakan kayu serbaguna dengan tepian halus dan pola serat alami.',
    materials: 'Kayu solid',
    artisan: artisanDirectory.raka,
    images: [
      {
        src: woodImage,
        alt: 'Pengrajin menghaluskan kayu sebelum menjadi kerajinan',
      },
    ],
  },
  {
    id: 'kotak-kayu-simpan',
    name: 'Kotak Kayu Simpan',
    category: 'Kayu',
    price: 154000,
    description:
      'Kotak penyimpanan dengan detail ukiran ringan, dibuat dengan perhatian pada tiap sambungan.',
    materials: 'Kayu solid',
    artisan: artisanDirectory.raka,
    images: [
      {
        src: woodImage,
        alt: 'Proses mengukir kayu menggunakan pahat tangan',
      },
    ],
  },
  {
    id: 'sendok-kayu-ukir',
    name: 'Sendok Kayu Ukir',
    category: 'Kayu',
    price: 52000,
    description:
      'Sendok kayu dengan pegangan berukir sederhana dan permukaan yang dihaluskan manual.',
    materials: 'Kayu solid',
    artisan: artisanDirectory.raka,
    images: [
      {
        src: woodImage,
        alt: 'Detail ukiran kayu yang dibuat oleh pengrajin lokal',
      },
    ],
  },
  {
    id: 'gelang-manis-warna',
    name: 'Gelang Manik Warna',
    category: 'Aksesori',
    price: 58000,
    description:
      'Gelang manik dengan paduan warna lembut yang dirangkai satu per satu.',
    materials: 'Manik-manik dan tali elastis',
    artisan: artisanDirectory.maya,
    images: [
      {
        src: accessoryImage,
        alt: 'Tangan pengrajin merangkai aksesori manik-manik warna pastel',
      },
    ],
  },
  {
    id: 'anting-manik-pelangi',
    name: 'Anting Manik Pelangi',
    category: 'Aksesori',
    price: 46000,
    description:
      'Anting ringan dengan susunan manik warna-warni yang dirangkai satu per satu.',
    materials: 'Manik-manik dan kait anting',
    artisan: artisanDirectory.maya,
    images: [
      {
        src: accessoryImage,
        alt: 'Pengrajin merangkai manik-manik untuk aksesori handmade',
      },
    ],
  },
  {
    id: 'bros-bunga-manik',
    name: 'Bros Bunga Manik',
    category: 'Aksesori',
    price: 52000,
    description:
      'Bros berbentuk bunga dengan susunan manik lembut sebagai aksen pada pakaian atau tas.',
    materials: 'Manik-manik dan pin logam',
    artisan: artisanDirectory.maya,
    images: [
      {
        src: accessoryImage,
        alt: 'Proses menyusun manik-manik menjadi hiasan bunga',
      },
    ],
  },
  {
    id: 'gelang-pesona-pastel',
    name: 'Gelang Pesona Pastel',
    category: 'Aksesori',
    price: 62000,
    description:
      'Gelang bernuansa pastel yang dirangkai manual agar nyaman dipakai sehari-hari.',
    materials: 'Manik-manik dan tali elastis',
    artisan: artisanDirectory.maya,
    images: [
      {
        src: accessoryImage,
        alt: 'Rangkaian aksesori manik handmade dalam warna pastel',
      },
    ],
  },
  {
    id: 'kalung-rangkai-bunga',
    name: 'Kalung Rangkai Bunga',
    category: 'Aksesori',
    price: 72000,
    description:
      'Kalung ringan dengan aksen warna cerah, dirangkai manual untuk memberi sentuhan personal.',
    materials: 'Manik-manik pilihan',
    artisan: artisanDirectory.maya,
    images: [
      {
        src: accessoryImage,
        alt: 'Proses merangkai aksesori handmade dengan manik-manik',
      },
    ],
  },
]

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}
