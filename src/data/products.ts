import aksesorisTenostoriLogo from '../assets/aksesoris-tenostori.webp'
import araraLogo from '../assets/Arara Art, Ethnic Accessories.jpg'
import batikPenelehLogo from '../assets/Batik Tulis Peneleh.jpeg'
import chuellyLogo from "../assets/Chuelly's Handcraft.jpg"
import clayhouseLogo from '../assets/Clayhouse Surabaya.jpeg'
import decakLogo from '../assets/Decak Handmade.png'
import dewiSaraswatiLogo from '../assets/Dewi Saraswati Batik.png'
import indopotLogo from '../assets/Indopot Pot dan Vas Keramik Surabaya.jpeg'
import kawoLogo from '../assets/KAWO Kerajinan Kayu Jati.jpeg'
import rumahBatikLogo from '../assets/Kampung Batik Putat Jaya.webp'
import nestStudioLogo from '../assets/Nest Studio.jpeg'
import witroveLogo from '../assets/Witrove Kerajinan Eceng Gondok Surabaya.webp'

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
  area: string
  neighborhood: string
  address: string
  operatingHours: string
  gmaps_url: string
  logo: string
  story: string
  whatsappNumber: string
  isClosedPermanently?: boolean
  // registered and approved in this browser's demo mode (src/demo)
  isDemo?: boolean
}

export type CraftProduct = {
  id: string
  name: string
  category: CraftCategory
  price: number
  description: string
  materials: string
  gmaps_url: string
  artisan: Artisan
  images: [ProductImage, ...ProductImage[]]
}

const artisanDirectory = {
  rumahBatik: {
    id: 'rumah-batik-surabaya',
    name: 'Rumah Batik Surabaya',
    specialty: 'Batik',
    area: 'Putat Jaya',
    neighborhood: 'Sawahan',
    address:
      'Jl. Putat Jaya Barat VIII B No.31, Putat Jaya, Kec. Sawahan, Surabaya.',
    operatingHours: 'Senin–Sabtu 09.00–17.00, Minggu tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Jl.%20Putat%20Jaya%20Barat%20VIII%20B%20No.31%2C%20Putat%20Jaya%2C%20Sawahan%2C%20Surabaya',
    story:
      'Rumah Batik Surabaya menghadirkan karya batik tulis lokal khas kawasan Sawahan.',
    whatsappNumber: '',
    logo: rumahBatikLogo,
  },
  dewiSaraswati: {
    id: 'dewi-saraswati-batik',
    name: 'Dewi Saraswati Batik',
    specialty: 'Batik',
    area: 'Jemur Wonosari',
    neighborhood: 'Wonocolo',
    address:
      'Jl. Jemursari Utara II No.19, Jemur Wonosari, Kec. Wonocolo, Surabaya.',
    operatingHours: 'Senin–Sabtu 09.00–16.00, Minggu tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Dewi%20Saraswati%20Batik%20Jl.%20Jemursari%20Utara%20II%20No.19%2C%20Wonocolo%2C%20Surabaya',
    story:
      'Dewi Saraswati Batik menyediakan produk batik di area Jemur Wonosari.',
    whatsappNumber: '',
    logo: dewiSaraswatiLogo,
  },
  batikPeneleh: {
    id: 'batik-tulis-peneleh',
    name: 'Batik Tulis Peneleh',
    specialty: 'Batik',
    area: 'Peneleh',
    neighborhood: 'Genteng',
    address: 'Jl. Plampitan XI No.44, Peneleh, Kec. Genteng, Surabaya.',
    operatingHours: 'Senin–Kamis 11.00–15.00, Jumat–Minggu tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Batik%20Tulis%20Peneleh%20Jl.%20Plampitan%20XI%20No.44%2C%20Peneleh%2C%20Genteng%2C%20Surabaya',
    story:
      'Batik tulis Peneleh berada di kawasan Peneleh dan dikenal dengan motif batik tulis khas.',
    whatsappNumber: '',
    logo: batikPenelehLogo,
  },
  witrove: {
    id: 'witrove-surabaya',
    name: 'Witrove Kerajinan Eceng Gondok Surabaya',
    specialty: 'Anyaman',
    area: 'Kebraon',
    neighborhood: 'Karangpilang',
    address:
      'Jl. Kebraon Indah Permai No.45 Blok D, Kebraon, Kec. Karangpilang, Surabaya.',
    operatingHours:
      'Senin–Jumat 08.00–16.00, Sabtu 08.00–13.00, Minggu tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Witrove%20Kerajinan%20Eceng%20Gondok%20Jl.%20Kebraon%20Indah%20Permai%20No.45%2C%20Karangpilang%2C%20Surabaya',
    story:
      'Witrove mengolah eceng gondok menjadi aneka kerajinan anyaman di kawasan Kebraon.',
    whatsappNumber: '',
    logo: witroveLogo,
  },
  nestStudio: {
    id: 'nest-studio',
    name: 'Nest Studio',
    specialty: 'Keramik',
    area: 'Darmo',
    neighborhood: 'Wonokromo',
    address: 'Jl. Adityawarman No.64, Darmo, Kec. Wonokromo, Surabaya.',
    operatingHours:
      'Senin, Rabu–Minggu 11.00–18.00, Selasa tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Nest%20Studio%20Jl.%20Adityawarman%20No.64%2C%20Wonokromo%2C%20Surabaya',
    story:
      'Nest Studio merupakan studio seni dan keramik/gerabah di kawasan Darmo.',
    whatsappNumber: '',
    logo: nestStudioLogo,
  },
  indopot: {
    id: 'indopot-pot-dan-vas',
    name: 'Indopot Pot dan Vas Keramik Surabaya',
    specialty: 'Keramik',
    area: 'Gading',
    neighborhood: 'Tambaksari',
    address:
      'Jl. Lb. Jaya I Utara No.36, Gading, Kec. Tambaksari, Surabaya.',
    operatingHours: 'Senin–Sabtu 07.30–15.15, Minggu tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Indopot%20Pot%20dan%20Vas%20Keramik%20Jl.%20Lb.%20Jaya%20I%20Utara%20No.36%2C%20Tambaksari%2C%20Surabaya',
    story:
      'Indopot memproduksi pot dan vas keramik di kawasan Tambaksari.',
    whatsappNumber: '',
    logo: indopotLogo,
  },
  clayhouse: {
    id: 'clayhouse-surabaya',
    name: 'Clayhouse Surabaya',
    specialty: 'Keramik',
    area: 'Babat Jerawat',
    neighborhood: 'Pakal',
    address:
      'Jl. Bukit Palma No.E4/37, Babat Jerawat, Kec. Pakal, Surabaya.',
    operatingHours: 'Tidak tercantum secara resmi di data jam buka.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Clayhouse%20Jl.%20Bukit%20Palma%20No.E4%2F37%2C%20Babat%20Jerawat%2C%20Pakal%2C%20Surabaya',
    story:
      'Clayhouse Surabaya berlokasi di kawasan Bukit Palma, Babat Jerawat.',
    whatsappNumber: '',
    logo: clayhouseLogo,
  },
  chuelly: {
    id: 'chuellys-handcraft',
    name: "Chuelly's Handcraft",
    specialty: 'Keramik',
    area: 'Rungkut Kidul',
    neighborhood: 'Rungkut',
    address:
      'Jl. Rungkut Asri Tengah XVI No.1, Rungkut Kidul, Kec. Rungkut, Surabaya.',
    operatingHours:
      'Senin–Selasa & Kamis 10.00–15.00, Rabu 10.00–18.00, Jumat 10.00–12.30, Sabtu 13.00–18.00, Minggu 12.00–18.00.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Chuelly%27s%20Handcraft%20Jl.%20Rungkut%20Asri%20Tengah%20XVI%20No.1%2C%20Rungkut%2C%20Surabaya',
    story:
      "Chuelly's Handcraft melayani kreasi handcraft dan clay di area Rungkut Kidul.",
    whatsappNumber: '',
    logo: chuellyLogo,
  },
  kawo: {
    id: 'kawo-kerajinan-kayu-jati',
    name: 'KAWO Kerajinan Kayu Jati',
    specialty: 'Kayu',
    area: 'Sidosermo',
    neighborhood: 'Wonocolo',
    address: 'Sidosermo Dalam No.19, Sidosermo, Kec. Wonocolo, Surabaya.',
    operatingHours: 'Senin–Jumat 09.00–16.00, Sabtu–Minggu tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=KAWO%20Kerajinan%20Kayu%20Jati%20Sidosermo%20Dalam%20No.19%2C%20Wonocolo%2C%20Surabaya',
    story:
      'KAWO mengerjakan produk kerajinan kayu jati di kawasan Sidosermo.',
    whatsappNumber: '',
    logo: kawoLogo,
  },
  arara: {
    id: 'arara-art',
    name: 'Arara Art, Ethnic Accessories',
    specialty: 'Aksesori',
    area: 'Simomulyo Baru',
    neighborhood: 'Sukomanunggal',
    address:
      'Jl. Simo Hilir Utara VII No.9 Blok 4H, Simomulyo Baru, Kec. Sukomanunggal, Surabaya.',
    operatingHours: 'Senin–Sabtu 10.00–21.00, Minggu tutup.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Arara%20Art%20Ethnic%20Accessories%20Jl.%20Simo%20Hilir%20Utara%20VII%20No.9%2C%20Sukomanunggal%2C%20Surabaya',
    story:
      'Arara Art menyediakan aksesori etnik di Simomulyo Baru.',
    whatsappNumber: '',
    logo: araraLogo,
  },
  tenostori: {
    id: 'tenostori',
    name: 'Aksesoris Tenostori',
    specialty: 'Aksesori',
    area: 'Tambaksari',
    neighborhood: 'Tambaksari',
    address:
      'Jl. Tambak Sari Selatan Gg.11 No.6, Tambaksari, Kec. Tambaksari, Surabaya.',
    operatingHours: 'Senin–Minggu 09.00–17.00.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Aksesoris%20Tenostori%20Jl.%20Tambak%20Sari%20Selatan%20Gg.11%20No.6%2C%20Tambaksari%2C%20Surabaya',
    story:
      'Tenostori berada di area Tambaksari dan mengerjakan aksesori buatan tangan.',
    whatsappNumber: '',
    logo: aksesorisTenostoriLogo,
  },
  decak: {
    id: 'decak-handmade',
    name: 'Decak Handmade',
    specialty: 'Aksesori',
    area: 'Bendul Merisi',
    neighborhood: 'Wonocolo',
    address:
      'Jl. Bendul Merisi Airdas No.64C, Bendul Merisi, Kec. Wonocolo, Surabaya.',
    operatingHours:
      'Senin tutup, Selasa–Jumat 10.00–18.00, Sabtu–Minggu 10.00–17.00.',
    gmaps_url:
      'https://www.google.com/maps/search/?api=1&query=Decak%20Handmade%20Jl.%20Bendul%20Merisi%20Airdas%20No.64C%2C%20Wonocolo%2C%20Surabaya',
    story:
      'Decak Handmade beroperasi di kawasan Bendul Merisi, Wonocolo.',
    whatsappNumber: '',
    logo: decakLogo,
  },
} satisfies Record<string, Artisan>

export const artisans: Artisan[] = Object.values(artisanDirectory)

type ArtisanKey = keyof typeof artisanDirectory

type ProductBlueprint = {
  id: string
  name: string
  category: CraftCategory
  price: number
  description: string
  materials: string
  artisan: ArtisanKey
  imagePaths: string[]
}

const productBlueprints: ProductBlueprint[] = [
  {
    id: 'rumah-batik-kain-pesisir',
    name: 'Kain Batik Tulis Panjang Khas Surabaya',
    category: 'Batik',
    price: 350000,
    description:
      'Kain batik tulis panjang dengan motif khas Surabaya untuk busana atau suvenir.',
    materials: 'Kain katun primisima',
    artisan: 'rumahBatik',
    imagePaths: ['kampung-batik-kain-pesisir-1.webp'],
  },
  {
    id: 'rumah-batik-kemeja-blus',
    name: 'Kemeja dan Blus Batik Pria/Wanita',
    category: 'Batik',
    price: 240000,
    description:
      'Pilihan kemeja dan blus batik dengan motif Surabaya yang nyaman dipakai.',
    materials: 'Kain katun',
    artisan: 'rumahBatik',
    imagePaths: ['kampung-batik-kemeja-blus-1.webp'],
  },
  {
    id: 'rumah-batik-syal',
    name: 'Syal Batik',
    category: 'Batik',
    price: 150000,
    description:
      'Syal batik ringan untuk melengkapi busana formal maupun kasual.',
    materials: 'Kain batik katun',
    artisan: 'rumahBatik',
    imagePaths: ['kampung-batik-syal-1.webp'],
  },
  {
    id: 'rumah-batik-tote-bag',
    name: 'Suvenir Kain dan Tote Bag Batik',
    category: 'Batik',
    price: 85000,
    description:
      'Tas jinjing batik untuk kebutuhan harian atau suvenir khas Surabaya.',
    materials: 'Kain batik katun',
    artisan: 'rumahBatik',
    imagePaths: ['kampung-batik-tote-bag-1.webp'],
  },
  {
    id: 'dewi-saraswati-blouse-rok',
    name: 'Blouse dan Rok Motif Bunga Parang',
    category: 'Batik',
    price: 2500000,
    description:
      'Set blouse dan rok batik bermotif bunga parang untuk tampilan elegan.',
    materials: 'Kain batik katun',
    artisan: 'dewiSaraswati',
    imagePaths: ['dewi-saraswati-blouse-rok-1.webp'],
  },
  {
    id: 'dewi-saraswati-dress-daun-pisang',
    name: 'Dress Motif Daun Pisang',
    category: 'Batik',
    price: 2000000,
    description:
      'Dress batik dengan motif daun pisang untuk acara resmi maupun pesta.',
    materials: 'Kain batik',
    artisan: 'dewiSaraswati',
    imagePaths: ['dewi-saraswati-dress-daun-pisang-1.webp'],
  },
  {
    id: 'dewi-saraswati-sarimbit-sawunggaling',
    name: 'Sarimbit Katun Sawunggaling',
    category: 'Batik',
    price: 8000000,
    description:
      'Set sarimbit batik katun Sawunggaling untuk pasangan dengan motif serasi.',
    materials: 'Kain katun batik',
    artisan: 'dewiSaraswati',
    imagePaths: ['dewi-saraswati-sarimbit-1.webp'],
  },
  {
    id: 'dewi-saraswati-mangrove',
    name: 'Batik Motif Mangrove Surabaya',
    category: 'Batik',
    price: 1250000,
    description:
      'Kain batik dengan motif mangrove sebagai identitas alam Surabaya.',
    materials: 'Kain batik',
    artisan: 'dewiSaraswati',
    imagePaths: ['dewi-saraswati-mangrove-1.webp'],
  },
  {
    id: 'peneleh-kain-batik-tulis',
    name: 'Kain Batik Tulis Motif Sejarah Peneleh',
    category: 'Batik',
    price: 380000,
    description:
      'Kain batik tulis yang mengangkat motif bangunan bersejarah dan ikon kampung Peneleh.',
    materials: 'Kain katun primisima',
    artisan: 'batikPeneleh',
    imagePaths: ['peneleh-kain-batik-1.webp'],
  },
  {
    id: 'peneleh-taplak-meja',
    name: 'Taplak Meja Batik Peneleh',
    category: 'Batik',
    price: 150000,
    description:
      'Taplak meja batik tulis dengan motif khas Peneleh untuk ruang makan atau meja kerja.',
    materials: 'Kain katun',
    artisan: 'batikPeneleh',
    imagePaths: ['peneleh-taplak-1.webp'],
  },
  {
    id: 'peneleh-bahan-kemeja',
    name: 'Bahan Kemeja Batik Motif Khas Surabaya',
    category: 'Batik',
    price: 340000,
    description:
      'Lembaran bahan kemeja batik tulis dengan corak khas Kota Pahlawan.',
    materials: 'Kain katun',
    artisan: 'batikPeneleh',
    imagePaths: ['peneleh-bahan-kemeja-1.webp'],
  },
  {
    id: 'peneleh-pouch-batik',
    name: 'Pouch Berbahan Batik Tulis',
    category: 'Batik',
    price: 50000,
    description:
      'Pouch kecil berbahan batik tulis untuk menyimpan kartu atau perlengkapan harian.',
    materials: 'Kain batik katun',
    artisan: 'batikPeneleh',
    imagePaths: ['peneleh-pouch-1.webp'],
  },
  {
    id: 'witrove-clutch',
    name: 'Clutch Kombinasi Anyaman Eceng Gondok dan Batik Ecoprint',
    category: 'Anyaman',
    price: 250000,
    description:
      'Clutch etnik dengan kombinasi anyaman eceng gondok dan batik ecoprint.',
    materials: 'Eceng gondok dan batik ecoprint',
    artisan: 'witrove',
    imagePaths: ['witrove-clutch-1.webp', 'witrove-clutch-2.webp'],
  },
  {
    id: 'witrove-tas-tenun',
    name: 'Tas Tenun Eceng Gondok',
    category: 'Anyaman',
    price: 450000,
    description:
      'Tas tenun eceng gondok dengan bentuk kokoh untuk kebutuhan harian.',
    materials: 'Serat eceng gondok',
    artisan: 'witrove',
    imagePaths: ['witrove-tas-tenun-1.webp'],
  },
  {
    id: 'witrove-topi-pantai',
    name: 'Topi Pantai Eceng Gondok',
    category: 'Anyaman',
    price: 150000,
    description:
      'Topi pantai ringan dan sejuk dengan anyaman eceng gondok alami.',
    materials: 'Serat eceng gondok',
    artisan: 'witrove',
    imagePaths: ['witrove-topi-pantai-1.webp'],
  },
  {
    id: 'witrove-cover-pot',
    name: 'Cover Pot Anyaman Eceng Gondok',
    category: 'Anyaman',
    price: 75000,
    description:
      'Cover pot anyaman untuk mempercantik tanaman hias di dalam ruangan.',
    materials: 'Serat eceng gondok',
    artisan: 'witrove',
    imagePaths: ['witrove-cover-pot-1.webp'],
  },
  {
    id: 'nest-pottery-class',
    name: 'Pottery Class',
    category: 'Keramik',
    price: 200000,
    description:
      'Kelas membuat karya keramik dengan panduan langsung di studio.',
    materials: 'Tanah liat dan bahan kelas',
    artisan: 'nestStudio',
    imagePaths: ['nest-pottery-class-1.webp'],
  },
  {
    id: 'indopot-pot-bunga-kamboja',
    name: 'Pot Bunga Kamboja',
    category: 'Keramik',
    price: 120000,
    description:
      'Pot tanaman keramik kokoh dengan lubang drainase dan glasir tahan cuaca.',
    materials: 'Keramik stoneware',
    artisan: 'indopot',
    imagePaths: ['indopot-pot-bunga-kamboja-1.webp'],
  },
  {
    id: 'indopot-painted-soap-dish',
    name: 'Painted Soap Dish',
    category: 'Keramik',
    price: 45000,
    description:
      'Tatakan sabun keramik dengan motif lukisan tangan untuk kamar mandi.',
    materials: 'Keramik glasir',
    artisan: 'indopot',
    imagePaths: ['indopot-painted-soap-dish-1.webp'],
  },
  {
    id: 'indopot-vase-bunga-matahari',
    name: 'Vas Bunga Matahari',
    category: 'Keramik',
    price: 250000,
    description:
      'Vas keramik dekoratif dengan motif bunga matahari untuk ruang tamu.',
    materials: 'Keramik glasir',
    artisan: 'indopot',
    imagePaths: ['indopot-vase-bunga-matahari-1.webp'],
  },
  {
    id: 'indopot-roaster-bunga-lotus',
    name: 'Roaster Keramik Bunga Lotus',
    category: 'Keramik',
    price: 320000,
    description:
      'Guci keramik dekoratif beraksen bunga lotus dan glasir mengilap.',
    materials: 'Keramik glasir',
    artisan: 'indopot',
    imagePaths: ['indopot-roaster-bunga-lotus-1.webp'],
  },
  {
    id: 'clayhouse-custom-frame',
    name: 'Custom Frame Clay',
    category: 'Keramik',
    price: 165000,
    description:
      'Bingkai foto dengan hiasan karakter clay yang dapat disesuaikan.',
    materials: 'Polymer clay dan bingkai kayu',
    artisan: 'clayhouse',
    imagePaths: ['clayhouse-custom-frame-1.webp'],
  },
  {
    id: 'clayhouse-gantungan-kunci',
    name: 'Gantungan Kunci Clay',
    category: 'Keramik',
    price: 35000,
    description:
      'Gantungan kunci karakter clay untuk hadiah atau aksesori harian.',
    materials: 'Polymer clay dan ring logam',
    artisan: 'clayhouse',
    imagePaths: ['clayhouse-gantungan-kunci-1.webp'],
  },
  {
    id: 'clayhouse-kenangan-pernikahan',
    name: 'Kenangan Pernikahan Berbahan Clay',
    category: 'Keramik',
    price: 150000,
    description:
      'Karya clay custom untuk mengabadikan kenangan pernikahan sebagai hadiah.',
    materials: 'Air dry clay dan polymer clay',
    artisan: 'clayhouse',
    imagePaths: ['clayhouse-kenangan-pernikahan-1.webp'],
  },
  {
    id: 'clayhouse-figure-custom',
    name: 'Figure Custom Clay',
    category: 'Keramik',
    price: 130000,
    description:
      'Miniatur figur custom untuk hadiah ulang tahun, wisuda, atau pajangan.',
    materials: 'Polymer clay',
    artisan: 'clayhouse',
    imagePaths: ['clayhouse-figure-custom-1.webp'],
  },
  {
    id: 'chuelly-christmas-coaster',
    name: 'Christmas Jolly Coaster',
    category: 'Keramik',
    price: 100000,
    description:
      'Coaster tema Natal dengan dekorasi pohon dan ornamen warna-warni.',
    materials: 'Deco clay',
    artisan: 'chuelly',
    imagePaths: ['chuelly-christmas-coaster-1.webp'],
  },
  {
    id: 'chuelly-snowman',
    name: 'Snowman Is Spinning',
    category: 'Keramik',
    price: 150000,
    description:
      'Karya deco clay berbentuk snowman dengan detail topi dan syal.',
    materials: 'Deco clay',
    artisan: 'chuelly',
    imagePaths: ['chuelly-snowman-1.webp'],
  },
  {
    id: 'chuelly-tictactoe',
    name: 'Workshop TicTacToe',
    category: 'Keramik',
    price: 200000,
    description:
      'Workshop membuat papan tic-tac-toe dari deco clay, dengan harga per peserta.',
    materials: 'Deco clay dan bahan workshop',
    artisan: 'chuelly',
    imagePaths: ['chuelly-tictactoe-1.webp'],
  },
  {
    id: 'chuelly-penguin-stone',
    name: 'Penguin No Worry Stone',
    category: 'Keramik',
    price: 175000,
    description:
      'Karya deco clay berbentuk penguin untuk dekorasi meja atau hadiah.',
    materials: 'Deco clay',
    artisan: 'chuelly',
    imagePaths: ['chuelly-penguin-stone-1.webp'],
  },
  {
    id: 'kawo-lampu',
    name: 'Lampu Meja dan Lampu Hias Kayu Jati',
    category: 'Kayu',
    price: 275000,
    description:
      'Lampu hias dengan dudukan kayu jati solid dan serat alami yang hangat.',
    materials: 'Kayu jati',
    artisan: 'kawo',
    imagePaths: ['kawo-lampu-1.webp'],
  },
  {
    id: 'kawo-jam',
    name: 'Jam Dinding dan Jam Meja Kayu Jati',
    category: 'Kayu',
    price: 210000,
    description:
      'Jam kayu jati minimalis untuk ruang keluarga atau meja kerja.',
    materials: 'Kayu jati',
    artisan: 'kawo',
    imagePaths: ['kawo-jam-1.webp'],
  },
  {
    id: 'kawo-rak',
    name: 'Rak Kayu Jati',
    category: 'Kayu',
    price: 165000,
    description:
      'Rak kayu jati kokoh untuk menata buku dan pajangan kecil.',
    materials: 'Kayu jati',
    artisan: 'kawo',
    imagePaths: ['kawo-rak-1.webp'],
  },
  {
    id: 'kawo-nampan-talenan',
    name: 'Nampan Saji, Talenan, dan Peralatan Makan Kayu Jati',
    category: 'Kayu',
    price: 115000,
    description:
      'Peralatan dapur dan saji kayu jati dengan finishing food grade.',
    materials: 'Kayu jati',
    artisan: 'kawo',
    imagePaths: ['kawo-nampan-talenan-1.webp'],
  },
  {
    id: 'arara-kalung-liontin',
    name: 'Kalung Kayu Liontin Etnik',
    category: 'Aksesori',
    price: 170000,
    description:
      'Kalung etnik dengan liontin kayu dan ornamen tradisional.',
    materials: 'Kayu, manik, dan logam',
    artisan: 'arara',
    imagePaths: ['arara-kalung-liontin-1.webp'],
  },
  {
    id: 'arara-bros-juntai',
    name: 'Bros Juntai Etnik',
    category: 'Aksesori',
    price: 40000,
    description:
      'Bros etnik dengan detail gantungan untuk pelengkap busana.',
    materials: 'Logam dan manik',
    artisan: 'arara',
    imagePaths: ['arara-bros-juntai-1.webp'],
  },
  {
    id: 'arara-gelang-tenun',
    name: 'Gelang Kain Tenun',
    category: 'Aksesori',
    price: 10500,
    description:
      'Gelang kain tenun dengan perpaduan warna khas Nusantara.',
    materials: 'Kain tenun',
    artisan: 'arara',
    imagePaths: ['arara-gelang-tenun-1.webp'],
  },
  {
    id: 'arara-kolong-hijab-manik',
    name: 'Kolong Hijab Manik',
    category: 'Aksesori',
    price: 30000,
    description:
      'Aksesori hijab dengan manik-manik yang dirangkai secara manual.',
    materials: 'Manik-manik',
    artisan: 'arara',
    imagePaths: ['arara-kolong-hijab-manik-1.webp'],
  },
  {
    id: 'arara-sirkan-rambut',
    name: 'Sirkan Rambut Kulit Kerang',
    category: 'Aksesori',
    price: 25000,
    description:
      'Aksesori rambut berbahan kulit kerang dengan sentuhan etnik.',
    materials: 'Kulit kerang',
    artisan: 'arara',
    imagePaths: ['arara-sirkan-rambut-1.webp'],
  },
  {
    id: 'tenostori-bros-bunga-mutiara',
    name: 'Bros Bunga Mutiara',
    category: 'Aksesori',
    price: 45000,
    description:
      'Bros bunga dengan detail mutiara untuk pelengkap busana.',
    materials: 'Mutiara dan rangka logam',
    artisan: 'tenostori',
    imagePaths: ['tenostori-bros-bunga-mutiara-1.webp'],
  },
  {
    id: 'tenostori-bros-cluster-mutiara',
    name: 'Bros Cluster Mutiara Tetes',
    category: 'Aksesori',
    price: 45000,
    description:
      'Bros cluster mutiara dengan susunan tetesan yang elegan.',
    materials: 'Mutiara dan kawat',
    artisan: 'tenostori',
    imagePaths: ['tenostori-bros-cluster-1.webp'],
  },
  {
    id: 'tenostori-gelang-druzy',
    name: 'Gelang Tembaga Batu Druzy',
    category: 'Aksesori',
    price: 250000,
    description:
      'Gelang wire weaving dengan batu druzy dan kawat tembaga.',
    materials: 'Batu druzy dan kawat tembaga',
    artisan: 'tenostori',
    imagePaths: ['tenostori-gelang-druzy-1.webp'],
  },
  {
    id: 'tenostori-kalung-tembaga',
    name: 'Kalung Tembaga',
    category: 'Aksesori',
    price: 140000,
    description:
      'Kalung tembaga buatan tangan dengan teknik wire weaving.',
    materials: 'Kawat tembaga',
    artisan: 'tenostori',
    imagePaths: ['tenostori-kalung-tembaga-1.webp'],
  },
  {
    id: 'decak-sarung-bantal',
    name: 'Sarung Bantal',
    category: 'Aksesori',
    price: 275000,
    description:
      'Sarung bantal tekstil dengan aksen kain tradisional dan daur ulang.',
    materials: 'Kain katun dan tekstil daur ulang',
    artisan: 'decak',
    imagePaths: ['decak-sarung-bantal-1.webp'],
  },
  {
    id: 'decak-bag-charm',
    name: 'Bag Charm',
    category: 'Aksesori',
    price: 63500,
    description:
      'Gantungan tas dengan aksen kain tradisional dan warna yang ceria.',
    materials: 'Kain perca dan tali',
    artisan: 'decak',
    imagePaths: ['decak-bag-charm-1.webp'],
  },
  {
    id: 'decak-bantal-leher',
    name: 'Bantal Leher',
    category: 'Aksesori',
    price: 170000,
    description:
      'Bantal leher dengan kain tekstil untuk kenyamanan saat bepergian.',
    materials: 'Kain katun dan busa',
    artisan: 'decak',
    imagePaths: ['decak-bantal-leher-1.webp'],
  },
  {
    id: 'decak-mogu-bag',
    name: 'Mogu Bag',
    category: 'Aksesori',
    price: 170000,
    description:
      'Tas tekstil handmade dengan bentuk praktis untuk kebutuhan harian.',
    materials: 'Kain katun dan tekstil daur ulang',
    artisan: 'decak',
    imagePaths: ['decak-mogu-bag-1.webp'],
  },
]

const productImageMap = import.meta.glob('../assets/products/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

function getProductImages(
  imagePaths: string[],
  productName: string,
): [ProductImage, ...ProductImage[]] {
  const images = imagePaths.map((path, index) => {
    const src = productImageMap[`../assets/products/${path}`]
    if (!src) {
      throw new Error(`Foto produk tidak ditemukan: ${path}`)
    }
    return {
      src,
      alt: `Foto ${productName}${index > 0 ? ` ${index + 1}` : ''}`,
    }
  })
  const [first, ...rest] = images
  if (!first) {
    throw new Error(`Produk ${productName} belum memiliki foto`)
  }
  return [first, ...rest]
}

export const products: CraftProduct[] = productBlueprints.map((product) => ({
  ...product,
  artisan: artisanDirectory[product.artisan],
  gmaps_url: artisanDirectory[product.artisan].gmaps_url,
  images: getProductImages(product.imagePaths, product.name),
}))

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}
