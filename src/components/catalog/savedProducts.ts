import { useSyncExternalStore } from 'react'

// Small lists of product ids kept in the visitor's own browser
// (localStorage), shared live between every component that reads them
function createIdList(key: string, limit = Infinity) {
  const listeners = new Set<() => void>()
  let ids = read()

  function read(): string[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : []
    } catch {
      return []
    }
  }

  function write(next: string[]) {
    ids = next.slice(0, limit)
    try {
      localStorage.setItem(key, JSON.stringify(ids))
    } catch {
      // Private mode or full storage: keep the list for this visit only
    }
    listeners.forEach((listener) => listener())
  }

  // Another tab changed the list
  window.addEventListener('storage', (event) => {
    if (event.key !== key) return
    ids = read()
    listeners.forEach((listener) => listener())
  })

  return {
    get: () => ids,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    has: (id: string) => ids.includes(id),
    toggle: (id: string) =>
      write(ids.includes(id) ? ids.filter((item) => item !== id) : [id, ...ids]),
    // Newest first, without repeats
    push: (id: string) => write([id, ...ids.filter((item) => item !== id)]),
  }
}

export const favoriteProducts = createIdList('surocraft:favorit')
export const viewedProducts = createIdList('surocraft:baru-dilihat', 12)

type IdList = typeof favoriteProducts

export function useIdList(list: IdList) {
  return useSyncExternalStore(list.subscribe, list.get, list.get)
}
