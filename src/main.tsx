import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { syncCatalog } from './demo/catalogSync'
import { loadPhotos } from './demo/photos'

// Demo mode first: the shops approved in this browser join the catalog before
// any page reads it. Never wait long for the photo storage.
async function start() {
  await Promise.race([
    loadPhotos(),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ])
  try {
    syncCatalog()
  } catch {
    // broken demo data must not take the site down
  }
  const { default: App } = await import('./App.tsx')
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void start()
