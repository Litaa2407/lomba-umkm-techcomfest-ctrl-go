import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Badge } from './components/ui/Badge'
import { Container } from './components/ui/Container'
import { SectionHeading } from './components/ui/SectionHeading'
import { Layout } from './components/layout/Layout'
import { AboutPage } from './pages/AboutPage'
import { CatalogPage } from './pages/CatalogPage'
import { HomePage } from './pages/HomePage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { RegisterBusinessPage } from './pages/RegisterBusinessPage'

function FoundationPreview() {
  return (
    <section className="foundation-preview">
      <Container size="narrow">
        <Badge variant="accent">TECHCOMFEST 2027</Badge>
        <SectionHeading
          eyebrow="Ruang karya Surabaya"
          level={1}
          title="Fondasi etalase digital pengrajin lokal sudah siap."
          description="Design system dan layout bersama telah dibuat. Halaman utama akan dibangun pada tahap berikutnya."
        />
      </Container>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="tentang" element={<AboutPage />} />
          <Route path="kerajinan" element={<CatalogPage />} />
          <Route path="kerajinan/:id" element={<ProductDetailPage />} />
          <Route path="daftar" element={<RegisterBusinessPage />} />
          <Route path="*" element={<FoundationPreview />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
