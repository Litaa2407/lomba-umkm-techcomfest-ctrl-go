import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((module) => ({
    default: module.AboutPage,
  })),
)
const ArtisansPage = lazy(() =>
  import('./pages/ArtisansPage').then((module) => ({
    default: module.ArtisansPage,
  })),
)
const ArtisanDetailPage = lazy(() =>
  import('./pages/ArtisanDetailPage').then((module) => ({
    default: module.ArtisanDetailPage,
  })),
)
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((module) => ({
    default: module.CatalogPage,
  })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({
    default: module.NotFoundPage,
  })),
)
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((module) => ({
    default: module.ProductDetailPage,
  })),
)
const RegisterBusinessPage = lazy(() =>
  import('./pages/RegisterBusinessPage').then((module) => ({
    default: module.RegisterBusinessPage,
  })),
)

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="page-loading">Memuat halaman...</div>}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="tentang" element={<AboutPage />} />
            <Route path="kerajinan" element={<CatalogPage />} />
            <Route path="kerajinan/:id" element={<ProductDetailPage />} />
            <Route path="daftar" element={<RegisterBusinessPage />} />
            <Route path="pengrajin" element={<ArtisansPage />} />
            <Route path="pengrajin/:id" element={<ArtisanDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
