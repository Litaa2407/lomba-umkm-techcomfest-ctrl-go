// Photos for demo mode. localStorage holds about 5 MB, a few phone photos,
// so pictures go to IndexedDB (far larger) and are shrunk before they are
// stored. A photo reference is either "idb:<id>" (uploaded here) or a plain
// URL (the demo's own sample pictures).

const DB_NAME = 'surocraft-demo'
const STORE = 'photos'
const MAX_SIDE = 1280
const QUALITY = 0.82

const urls = new Map<string, string>()

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
) {
  const db = await openDb()
  return new Promise<T>((resolve, reject) => {
    const request = run(db.transaction(STORE, mode).objectStore(STORE))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).finally(() => db.close())
}

// Longest side at most 1280px, JPEG: a phone photo of 3 MB ends up near
// 200 KB and still looks sharp on screen
async function compress(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas tidak tersedia')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Gagal memproses foto'))),
      'image/jpeg',
      QUALITY,
    ),
  )
}

export async function savePhoto(file: File) {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar.')
  }
  const blob = await compress(file)
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  await withStore('readwrite', (store) => store.put(blob, id))
  urls.set(`idb:${id}`, URL.createObjectURL(blob))
  return `idb:${id}`
}

// Every stored photo into memory once at start-up, so pages can show them
// synchronously like the bundled pictures
export async function loadPhotos() {
  try {
    const db = await openDb()
    await new Promise<void>((resolve, reject) => {
      const request = db
        .transaction(STORE, 'readonly')
        .objectStore(STORE)
        .openCursor()
      request.onsuccess = () => {
        const cursor = request.result
        if (!cursor) return resolve()
        const key = `idb:${String(cursor.key)}`
        if (!urls.has(key)) {
          urls.set(key, URL.createObjectURL(cursor.value as Blob))
        }
        cursor.continue()
      }
      request.onerror = () => reject(request.error)
    })
    db.close()
  } catch {
    // no IndexedDB (private mode in some browsers): uploads will fail
    // with a message instead
  }
}

export async function clearPhotos() {
  try {
    await withStore('readwrite', (store) => store.clear())
  } catch {
    // nothing stored
  }
  urls.forEach((url) => URL.revokeObjectURL(url))
  urls.clear()
}

// A small grey picture for a photo that is gone (cleared browser storage)
const MISSING =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#1b3350"/></svg>',
  )

export function photoUrl(ref: string | undefined) {
  if (!ref) return MISSING
  if (!ref.startsWith('idb:')) return ref
  return urls.get(ref) ?? MISSING
}
