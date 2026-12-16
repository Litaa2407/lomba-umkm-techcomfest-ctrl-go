// Checks shared by the sign-up, the application and the admin review

export const ADMIN_WHATSAPP_NUMBER = '6289514770503'

export const adminWhatsAppUrl = (message: string) =>
  `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

export const PHONE_HINT =
  'Masukkan nomor WhatsApp Indonesia yang valid, misalnya 0812 3456 7890.'

// 0812…, 62812… or +62 812…, as one Indonesian mobile number
export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits
}

export const isValidPhone = (phone: string) =>
  /^628\d{8,11}$/.test(normalizePhone(phone))

export const MAPS_HINT =
  'Tempel tautan dari Google Maps, misalnya https://maps.app.goo.gl/...'

// The share links Google Maps gives: maps.app.goo.gl, goo.gl/maps,
// google.com/maps or maps.google.com
export function isMapsLink(value: string) {
  try {
    const url = new URL(value.trim())
    const host = url.hostname.replace(/^www\./, '')
    return (
      host === 'maps.app.goo.gl' ||
      host === 'maps.google.com' ||
      (host === 'goo.gl' && url.pathname.startsWith('/maps')) ||
      (/^google\.[a-z.]+$/.test(host) && url.pathname.startsWith('/maps'))
    )
  } catch {
    return false
  }
}

export const surabayaNeighborhoods = [
  'Asemrowo',
  'Benowo',
  'Bubutan',
  'Bulak',
  'Dukuh Pakis',
  'Gayungan',
  'Genteng',
  'Gubeng',
  'Gunung Anyar',
  'Jambangan',
  'Karangpilang',
  'Kenjeran',
  'Krembangan',
  'Lakarsantri',
  'Mulyorejo',
  'Pabean Cantian',
  'Pakal',
  'Rungkut',
  'Sambikerep',
  'Sawahan',
  'Semampir',
  'Simokerto',
  'Sukolilo',
  'Sukomanunggal',
  'Tambaksari',
  'Tandes',
  'Tegalsari',
  'Tenggilis Mejoyo',
  'Wonokromo',
  'Wonocolo',
  'Wiyung',
]

export const priceFrom = (value: FormDataEntryValue | null) =>
  Number(String(value ?? '').replace(/\D/g, ''))

export const text = (form: FormData, name: string) =>
  String(form.get(name) ?? '').trim()

export function formatDate(time: number | undefined) {
  if (!time) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(time)
}
