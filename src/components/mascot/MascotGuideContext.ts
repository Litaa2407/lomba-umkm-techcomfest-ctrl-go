import { createContext, useContext } from 'react'

// What the mascot says, by the part of the page on screen. Mark a section
// with data-mascot-topic="<key>": while it is in view the mascot works
// through its lines one by one, then stays quiet until the topic changes.
export const mascotTopics = {
  // Beranda
  welcome: [
    'Hai! Selamat datang di SuroCraft!\nYuk, temukan karya handmade Surabaya.',
    'Aku pemandumu di sini. Scroll pelan-pelan, aku ikut cerita ya!',
    'Semua karya di sini dibuat tangan oleh pengrajin Surabaya.',
  ],
  categories: [
    'Lihat pilihan kerajinan yang unik!',
    'Ada batik, anyaman, keramik, kayu, sampai aksesori.',
    'Klik satu kategori buat langsung lihat karyanya.',
  ],
  explore: [
    'Ayo jelajahi karya lokal!',
    'Pilih satu panel buat lihat karyanya lebih dekat.',
    'Tiap karya ada cerita pembuatnya, lho.',
  ],
  problem: [
    'Banyak karya lokal punya cerita yang perlu dikenal lebih jauh.',
    'Di sini kamu bisa langsung kenal siapa pembuatnya.',
  ],
  closing: [
    'Temukan karya favoritmu dan dukung pengrajinnya!',
    'Punya usaha kerajinan? Kamu juga bisa daftar, lho.',
  ],

  // Pengrajin
  makers: [
    'Kenali para pengrajin di balik karya!',
    'Tiap toko di sini milik satu pengrajin Surabaya.',
  ],
  artisanList: [
    'Pilih pengrajin untuk melihat alamat, jam operasional, dan karyanya.',
    'Geser dan putar pasarnya, lalu klik toko yang menarik.',
    'Tiap pengrajin punya alamat dan jam buka sendiri, lho.',
  ],
  artisanDetail: [
    'Kenali pengrajin ini sebelum memilih karya yang tersedia.',
    'Cek jam bukanya dulu kalau mau mampir ke workshop.',
    'Di sini juga ada petunjuk arah ke lokasinya.',
  ],
  artisanProducts: [
    'Pilih karya yang kamu suka untuk melihat detailnya.',
    'Semua karya ini dari tangan pengrajin yang sama.',
  ],

  // Kerajinan (katalog)
  catalogHero: [
    'Ini katalog semua karya tangan Surabaya!',
    'Cari pakai nama karya, bahan, atau nama pengrajin.',
    'Salah ketik? Tenang, pencariannya bisa menebak maksudmu.',
  ],
  catalogCategories: [
    'Mau mulai dari mana? Pilih jenis kerajinannya dulu.',
    'Klik kategori yang sama sekali lagi untuk melihat semua karya.',
  ],
  catalogResults: [
    'Klik kartu karya untuk lihat cerita dan cara mendapatkannya.',
    'Pakai filter harga atau kecamatan biar pilihannya pas.',
    'Bisa juga diurutkan dari harga termurah.',
  ],
  catalogCta: [
    'Di balik setiap karya ada pengrajin dan ceritanya.',
    'Yuk kenalan sama pembuatnya di halaman Pengrajin!',
  ],

  // Tentang
  aboutHero: [
    'Selamat datang di cerita SuroCraft!',
    'Halaman ini seperti menyelam: makin ke bawah, makin dalam ceritanya.',
    'Angka-angka ini dihitung langsung dari isi katalog kami.',
  ],
  aboutName: [
    'Suro itu hiu, Boyo itu buaya, dari legenda Surabaya.',
    'Craft artinya kerajinan tangan. Jadi SuroCraft = kerajinan Surabaya!',
  ],
  aboutProblem: [
    'Banyak bengkel kerajinan tersembunyi di gang kampung.',
    'Di marketplace besar, cerita karya tangan sering tenggelam.',
    'SuroCraft dibuat supaya pembeli tahu harus ke mana.',
  ],
  aboutSteps: [
    'Caranya cuma tiga langkah: temukan, kenali, hubungi.',
    'Transaksinya langsung dengan pengrajin, tanpa perantara.',
  ],
  aboutDiff: [
    'Kami fokus di Surabaya saja, biar tiap pengrajin mudah ditemukan.',
    'SuroCraft tidak memotong komisi dari pengrajin.',
  ],
  aboutImpact: [
    'Dukunganmu membantu usaha kreatif lokal tumbuh.',
    'Beli langsung dari pembuatnya berarti hasilnya untuk mereka.',
  ],
  aboutFuture: [
    'Masih banyak rencana: foto proses, wawancara, sampai rute wisata.',
    'Yang di kolom "Sekarang" sudah bisa kamu coba hari ini.',
  ],
  aboutClosing: [
    'Sudah sampai dasar laut! Mau ikut menyelam?',
    'Mulai dari katalog, atau daftarkan usahamu.',
  ],
} as const satisfies Record<string, readonly string[]>

export type MascotTopic = keyof typeof mascotTopics

export const isMascotTopic = (value: string | null): value is MascotTopic =>
  value !== null && Object.hasOwn(mascotTopics, value)

type MascotGuideState = {
  message: string
  isOpen: boolean
  closeMessage: () => void
  // Clicking the mascot: the next line of what is on screen
  chat: () => void
}

// A one-off remark about something the visitor just did on the page
export const MascotGuideActionsContext = createContext<
  ((message: string) => void) | null
>(null)

export const MascotGuideStateContext =
  createContext<MascotGuideState | null>(null)

export function useMascotGuideActions() {
  const say = useContext(MascotGuideActionsContext)

  if (!say) {
    throw new Error('useMascotGuideActions must be used within MascotGuideProvider')
  }

  return say
}

export function useMascotGuideState() {
  const state = useContext(MascotGuideStateContext)

  if (!state) {
    throw new Error('useMascotGuideState must be used within MascotGuideProvider')
  }

  return state
}
