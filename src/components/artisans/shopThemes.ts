export type PropKind =
  | 'batik-blouse'
  | 'banana-leaf-dress'
  | 'peneleh-cloth'
  | 'peneleh-tablecloth'
  | 'peneleh-shirt'
  | 'peneleh-pouch'
  | 'hyacinth-clutch'
  | 'woven-tote'
  | 'beach-hat'
  | 'woven-pot-cover'
  | 'pottery-wheel'
  | 'frangipani-pot'
  | 'painted-soap-dish'
  | 'sunflower-vase'
  | 'lotus-roaster'
  | 'custom-frame'
  | 'clay-keychain'
  | 'wedding-figures'
  | 'custom-figure'
  | 'christmas-coaster'
  | 'spinning-snowman'
  | 'tictactoe-board'
  | 'penguin-stone'
  | 'table-lamp'
  | 'sun-clock'
  | 'teak-shelf'
  | 'serving-tray'
  | 'wood-pendant'
  | 'tassel-brooch'
  | 'woven-bracelet'
  | 'hijab-beads'
  | 'shell-comb'
  | 'pearl-flower-brooch'
  | 'pearl-cluster-brooch'
  | 'druzy-bracelet'
  | 'copper-necklace'
  | 'patchwork-pillow'
  | 'bag-charm'
  | 'neck-pillow'
  | 'mogu-bag'

export type EmblemKind =
  | 'batik-flower'
  | 'mangrove'
  | 'peneleh-flower'
  | 'water-hyacinth'
  | 'pottery'
  | 'lotus'
  | 'clay-characters'
  | 'snowman-penguin'
  | 'carved-sun-clock'
  | 'ethnic-wood-pendant'
  | 'pearl-flower-brooch'
  | 'patchwork'

export type ShopTheme = {
  palette: {
    primary: string
    secondary: string
    accent: string
    wall: string
  }
  products: {
    kind: PropKind
    productId: string
    slot: number
    display?: 'counter' | 'side' | 'frame' | 'hat-stand'
  }[]
  decor: string[]
  emblem: EmblemKind
  animation: 'wheel' | 'sway' | 'snowman' | 'clock' | 'float' | 'none'
}

export const shopThemes: Record<string, ShopTheme> = {
  'rumah-batik-surabaya': {
    palette: {
      primary: '#7a2e2a',
      secondary: '#172d3a',
      accent: '#e5b84b',
      wall: '#f6e1d3',
    },
    products: [
      {
        kind: 'batik-blouse',
        productId: 'rumah-batik-kemeja-blus',
        slot: 0,
        display: 'side',
      },
    ],
    decor: ['flower-garland', 'canting-pots', 'cloth-line'],
    emblem: 'batik-flower',
    animation: 'none',
  },
  'dewi-saraswati-batik': {
    palette: {
      primary: '#1f5f55',
      secondary: '#172d2c',
      accent: '#2f8a7a',
      wall: '#dcefe6',
    },
    products: [
      {
        kind: 'banana-leaf-dress',
        productId: 'dewi-saraswati-dress-daun-pisang',
        slot: 0,
        display: 'side',
      },
    ],
    decor: ['mangrove-roots', 'leaf-bunting'],
    emblem: 'mangrove',
    animation: 'sway',
  },
  'batik-tulis-peneleh': {
    palette: {
      primary: '#1e6d9a',
      secondary: '#e8643c',
      accent: '#f4c430',
      wall: '#e3f1f8',
    },
    products: [
      {
        kind: 'peneleh-cloth',
        productId: 'peneleh-kain-batik-tulis',
        slot: 0,
        display: 'frame',
      },
      {
        kind: 'peneleh-tablecloth',
        productId: 'peneleh-taplak-meja',
        slot: 1,
      },
      {
        kind: 'peneleh-shirt',
        productId: 'peneleh-bahan-kemeja',
        slot: 2,
      },
      {
        kind: 'peneleh-pouch',
        productId: 'peneleh-pouch-batik',
        slot: 3,
      },
    ],
    decor: ['peneleh-bunting', 'carved-arch', 'old-lantern'],
    emblem: 'peneleh-flower',
    animation: 'sway',
  },
  'witrove-surabaya': {
    palette: {
      primary: '#8a6a30',
      secondary: '#c99b51',
      accent: '#9b6fd0',
      wall: '#f1e2b8',
    },
    products: [
      {
        kind: 'beach-hat',
        productId: 'witrove-topi-pantai',
        slot: 0,
        display: 'hat-stand',
      },
      {
        kind: 'hyacinth-clutch',
        productId: 'witrove-clutch',
        slot: 1,
      },
      {
        kind: 'woven-tote',
        productId: 'witrove-tas-tenun',
        slot: 2,
      },
      {
        kind: 'woven-pot-cover',
        productId: 'witrove-cover-pot',
        slot: 3,
      },
    ],
    decor: ['floating-hyacinth', 'woven-baskets'],
    emblem: 'water-hyacinth',
    animation: 'float',
  },
  'nest-studio': {
    palette: {
      primary: '#4a6a3a',
      secondary: '#c9774a',
      accent: '#8aa860',
      wall: '#e9efdc',
    },
    products: [
      {
        kind: 'pottery-wheel',
        productId: 'nest-pottery-class',
        slot: 0,
      },
    ],
    decor: ['apron-hook', 'class-table', 'drying-pots'],
    emblem: 'pottery',
    animation: 'wheel',
  },
  'indopot-pot-dan-vas': {
    palette: {
      primary: '#a8456a',
      secondary: '#f08aa8',
      accent: '#f4c430',
      wall: '#fbe6ee',
    },
    products: [
      {
        kind: 'frangipani-pot',
        productId: 'indopot-pot-bunga-kamboja',
        slot: 0,
      },
      {
        kind: 'painted-soap-dish',
        productId: 'indopot-painted-soap-dish',
        slot: 1,
      },
      {
        kind: 'sunflower-vase',
        productId: 'indopot-vase-bunga-matahari',
        slot: 2,
      },
      {
        kind: 'lotus-roaster',
        productId: 'indopot-roaster-bunga-lotus',
        slot: 3,
      },
    ],
    decor: ['ceramic-flowers', 'lotus-awning'],
    emblem: 'lotus',
    animation: 'sway',
  },
  'clayhouse-surabaya': {
    palette: {
      primary: '#a95f47',
      secondary: '#e8b99a',
      accent: '#4a74b8',
      wall: '#fdeadf',
    },
    products: [
      {
        kind: 'custom-frame',
        productId: 'clayhouse-custom-frame',
        slot: 0,
      },
      {
        kind: 'clay-keychain',
        productId: 'clayhouse-gantungan-kunci',
        slot: 1,
      },
      {
        kind: 'wedding-figures',
        productId: 'clayhouse-kenangan-pernikahan',
        slot: 2,
      },
      {
        kind: 'custom-figure',
        productId: 'clayhouse-figure-custom',
        slot: 3,
      },
    ],
    decor: ['mini-frames', 'keychain-mobile'],
    emblem: 'clay-characters',
    animation: 'sway',
  },
  'chuellys-handcraft': {
    palette: {
      primary: '#c9302c',
      secondary: '#1f6b44',
      accent: '#f6f2e8',
      wall: '#e8f1ea',
    },
    products: [
      {
        kind: 'christmas-coaster',
        productId: 'chuelly-christmas-coaster',
        slot: 0,
      },
      {
        kind: 'spinning-snowman',
        productId: 'chuelly-snowman',
        slot: 1,
      },
      {
        kind: 'tictactoe-board',
        productId: 'chuelly-tictactoe',
        slot: 2,
      },
      {
        kind: 'penguin-stone',
        productId: 'chuelly-penguin-stone',
        slot: 3,
      },
    ],
    decor: ['fairy-lights', 'small-tree', 'snow-particles'],
    emblem: 'snowman-penguin',
    animation: 'snowman',
  },
  'kawo-kerajinan-kayu-jati': {
    palette: {
      primary: '#6b3a1a',
      secondary: '#a86a3a',
      accent: '#d9a830',
      wall: '#f0dcc0',
    },
    products: [
      { kind: 'table-lamp', productId: 'kawo-lampu', slot: 0 },
      { kind: 'sun-clock', productId: 'kawo-jam', slot: 1 },
      { kind: 'teak-shelf', productId: 'kawo-rak', slot: 2 },
      { kind: 'serving-tray', productId: 'kawo-nampan-talenan', slot: 3 },
    ],
    decor: ['carved-panels', 'chisels', 'wood-shavings'],
    emblem: 'carved-sun-clock',
    animation: 'clock',
  },
  'arara-art': {
    palette: {
      primary: '#2a6a7a',
      secondary: '#5aa8b0',
      accent: '#9b754a',
      wall: '#dcecef',
    },
    products: [
      { kind: 'wood-pendant', productId: 'arara-kalung-liontin', slot: 0 },
      { kind: 'tassel-brooch', productId: 'arara-bros-juntai', slot: 1 },
      { kind: 'woven-bracelet', productId: 'arara-gelang-tenun', slot: 2 },
      { kind: 'hijab-beads', productId: 'arara-kolong-hijab-manik', slot: 3 },
      { kind: 'shell-comb', productId: 'arara-sirkan-rambut', slot: 4 },
    ],
    decor: ['pendant-mobile', 'shell-strings', 'tenun-awning'],
    emblem: 'ethnic-wood-pendant',
    animation: 'sway',
  },
  tenostori: {
    palette: {
      primary: '#a8602a',
      secondary: '#f8e6d4',
      accent: '#d98a4a',
      wall: '#f8e6d4',
    },
    products: [
      {
        kind: 'pearl-flower-brooch',
        productId: 'tenostori-bros-bunga-mutiara',
        slot: 0,
      },
      {
        kind: 'pearl-cluster-brooch',
        productId: 'tenostori-bros-cluster-mutiara',
        slot: 1,
      },
      {
        kind: 'druzy-bracelet',
        productId: 'tenostori-gelang-druzy',
        slot: 2,
      },
      {
        kind: 'copper-necklace',
        productId: 'tenostori-kalung-tembaga',
        slot: 3,
      },
    ],
    decor: ['pearl-garland', 'pearl-post-strings', 'pearl-curtain', 'floating-pearls'],
    emblem: 'pearl-flower-brooch',
    animation: 'sway',
  },
  'decak-handmade': {
    palette: {
      primary: '#357c7a',
      secondary: '#d87b48',
      accent: '#d2a44c',
      wall: '#e8ded1',
    },
    products: [
      {
        kind: 'patchwork-pillow',
        productId: 'decak-sarung-bantal',
        slot: 0,
      },
      { kind: 'bag-charm', productId: 'decak-bag-charm', slot: 1 },
      { kind: 'neck-pillow', productId: 'decak-bantal-leher', slot: 2 },
      { kind: 'mogu-bag', productId: 'decak-mogu-bag', slot: 3 },
    ],
    decor: ['patchwork-awning', 'sewing-machine', 'spools'],
    emblem: 'patchwork',
    animation: 'sway',
  },
}
