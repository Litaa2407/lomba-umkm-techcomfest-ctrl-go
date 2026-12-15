// Stories of the artisans, as they told them.
//
// Every field here must come from the artisan (an interview, their own
// social media, or something they approved). Nothing is invented: a field
// left empty is simply not shown on the site. See
// docs/panduan-cerita-pengrajin.md for the interview guide and how to fill
// this in.
import type { CraftCategory, ProductImage } from './products'

export type ArtisanStory = {
  // Who runs it, e.g. "Bu Siti" or "Mas Andi dan dua penjahit kampung"
  founder?: string
  // Year the business started, e.g. 2016
  since?: number
  // How the business began and what drives it, one paragraph per item,
  // in the artisan's own words where possible
  paragraphs?: string[]
  // A sentence the artisan actually said, quoted with their permission
  quote?: string
  // What makes their work theirs: a motif, technique, material or habit
  signature?: string
  // Photos of the work in progress (hands, tools, workshop), with consent.
  // Import the image at the top of this file, like the logos in products.ts.
  processPhotos?: ProductImage[]
  // Their own steps, if they differ from the general process for the craft
  processSteps?: CraftStep[]
  // Where the source of this story can be checked (interview date, link)
  source?: string
}

export type CraftStep = {
  title: string
  description: string
}

// Fill these in after talking to each artisan. Keys are the artisan ids.
export const artisanStories: Record<string, ArtisanStory> = {
  'rumah-batik-surabaya': {},
  'dewi-saraswati-batik': {},
  'batik-tulis-peneleh': {},
  'witrove-surabaya': {},
  'nest-studio': {},
  'indopot-pot-dan-vas': {},
  'clayhouse-surabaya': {},
  'chuellys-handcraft': {},
  'kawo-kerajinan-kayu-jati': {},
  'arara-art': {},
  tenostori: {},
  'decak-handmade': {},
}

export const clayCraftProcess: {
  intro: string
  steps: CraftStep[]
} = {
  intro:
    'Polymer clay, air-dry clay, dan deco clay memiliki cara pengerasan yang berbeda. Langkah tepatnya mengikuti jenis bahan dan teknik pengrajin.',
  steps: [
    {
      title: 'Menyiapkan bahan',
      description:
        'Pilih clay sesuai karya, lalu siapkan permukaan dan alat agar bahan tetap bersih saat dibentuk.',
    },
    {
      title: 'Membentuk detail',
      description:
        'Bentuk bagian utama, tambahkan detail, lalu satukan bagian-bagian kecil dengan hati-hati.',
    },
    {
      title: 'Mengeraskan karya',
      description:
        'Keringkan atau keraskan karya sesuai petunjuk jenis clay yang digunakan.',
    },
    {
      title: 'Finishing',
      description:
        'Rapikan permukaan dan tambahkan warna, pelapis, atau aksesori jika sesuai dengan bahan.',
    },
  ],
}

// How each craft is generally made. This is general craft knowledge, shown
// as "how this kind of craft is usually made", never as a claim about one
// particular artisan. An artisan's own processSteps replace it.
export const craftProcesses: Record<
  CraftCategory,
  { intro: string; steps: CraftStep[] }
> = {
  Batik: {
    intro:
      'Selembar batik tulis bisa memakan waktu berhari-hari sampai berminggu-minggu, karena setiap titik dan garisnya digambar dengan tangan.',
    steps: [
      {
        title: 'Membuat pola',
        description:
          'Motif digambar tipis dengan pensil di atas kain, lalu menjadi panduan untuk tahap berikutnya.',
      },
      {
        title: 'Mencanting malam',
        description:
          'Lilin malam panas digoreskan dengan canting mengikuti pola, untuk menahan warna di bagian yang ditutup.',
      },
      {
        title: 'Mewarnai',
        description:
          'Kain dicelup atau dicolet warna. Untuk motif berlapis, tahap menutup dan mewarnai diulang beberapa kali.',
      },
      {
        title: 'Melorod',
        description:
          'Kain direbus untuk meluruhkan malam, sehingga motif muncul utuh, lalu dicuci dan dijemur.',
      },
    ],
  },
  Anyaman: {
    intro:
      'Anyaman mengubah serat tanaman menjadi benda pakai. Eceng gondok, yang sering dianggap gulma sungai, bisa menjadi tas dan topi yang kuat.',
    steps: [
      {
        title: 'Memanen dan menjemur',
        description:
          'Batang tanaman dipotong, dibersihkan, lalu dijemur sampai benar-benar kering agar tidak mudah berjamur.',
      },
      {
        title: 'Mengolah serat',
        description:
          'Batang kering dipipihkan atau dipilin menjadi tali, dan bisa diwarnai sesuai rancangan.',
      },
      {
        title: 'Menganyam',
        description:
          'Serat dianyam helai demi helai mengikuti bentuk atau cetakan, sehingga anyaman rapat dan rapi.',
      },
      {
        title: 'Finishing',
        description:
          'Anyaman dirapikan, diberi lapisan pelindung, lalu dilengkapi furing, tali, atau kancing.',
      },
    ],
  },
  Keramik: {
    intro:
      'Dari segumpal tanah liat, sebuah karya melewati tangan, waktu, dan api sebelum siap dipakai atau dipajang.',
    steps: [
      {
        title: 'Menyiapkan tanah liat',
        description:
          'Tanah liat diuleni untuk membuang gelembung udara agar tidak retak saat dikeringkan atau dibakar.',
      },
      {
        title: 'Membentuk',
        description:
          'Bentuk dibuat dengan tangan, diputar di meja putar, atau dicetak, lalu detailnya dirapikan.',
      },
      {
        title: 'Mengeringkan dan membakar',
        description:
          'Karya diangin-anginkan sampai kering, kemudian dibakar agar keras dan tahan lama.',
      },
      {
        title: 'Mewarnai dan glasir',
        description:
          'Permukaan dilukis atau dilapisi glasir, lalu dibakar lagi agar warnanya menyatu dan mengilap.',
      },
    ],
  },
  Kayu: {
    intro:
      'Kerajinan kayu menonjolkan serat alami kayu, sehingga tidak ada dua karya yang benar-benar sama.',
    steps: [
      {
        title: 'Memilih kayu',
        description:
          'Kayu dipilih dan dikeringkan agar kadar airnya turun, sehingga tidak melengkung setelah jadi.',
      },
      {
        title: 'Memotong dan membentuk',
        description:
          'Kayu dipotong sesuai ukuran, lalu dibentuk dengan gergaji, pahat, atau mesin bubut.',
      },
      {
        title: 'Mengamplas',
        description:
          'Permukaan diamplas bertahap dari kasar ke halus sampai lembut disentuh.',
      },
      {
        title: 'Finishing',
        description:
          'Kayu dilapisi minyak, pernis, atau cat untuk melindungi dan menonjolkan seratnya.',
      },
    ],
  },
  Aksesori: {
    intro:
      'Aksesori handmade dirangkai satu per satu, sehingga setiap bros, kalung, atau gelang punya detail kecil yang berbeda.',
    steps: [
      {
        title: 'Merancang',
        description:
          'Bentuk, warna, dan ukuran dirancang dulu, sering kali mengikuti pesanan atau tren.',
      },
      {
        title: 'Menyiapkan bahan',
        description:
          'Manik, kain, kawat, batu, atau benang dipilih, dipotong, dan dicocokkan warnanya.',
      },
      {
        title: 'Merangkai',
        description:
          'Bahan dirangkai dengan tangan, dijahit, dililit, atau dilem dengan teliti.',
      },
      {
        title: 'Merapikan',
        description:
          'Sambungan diperkuat, sisa bahan dirapikan, lalu aksesori dikemas agar siap diberikan.',
      },
    ],
  },
}
