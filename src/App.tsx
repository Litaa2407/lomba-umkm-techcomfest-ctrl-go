import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'

// Data router: `lazy` loads a page's code before the navigation commits, so
// the old page stays on screen (no loading flash) and View Transitions can
// morph straight from the old page to the new one.
const router = createBrowserRouter([
  {
    element: <Layout />,
    HydrateFallback: Layout,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'tentang',
        lazy: async () => ({
          Component: (await import('./pages/AboutPage')).AboutPage,
        }),
      },
      {
        path: 'kerajinan',
        lazy: async () => ({
          Component: (await import('./pages/CatalogPage')).CatalogPage,
        }),
      },
      {
        path: 'kerajinan/:id',
        lazy: async () => ({
          Component: (await import('./pages/ProductDetailPage'))
            .ProductDetailPage,
        }),
      },
      {
        path: 'daftar',
        lazy: async () => ({
          Component: (await import('./pages/RegisterBusinessPage'))
            .RegisterBusinessPage,
        }),
      },
      {
        path: 'masuk',
        lazy: async () => ({
          Component: (await import('./pages/LoginPage')).LoginPage,
        }),
      },
      {
        path: 'lupa-password',
        lazy: async () => ({
          Component: (await import('./pages/ForgotPasswordPage'))
            .ForgotPasswordPage,
        }),
      },
      {
        path: 'dasbor',
        lazy: async () => ({
          Component: (await import('./pages/SellerDashboardPage')).SellerDashboardPage,
        }),
      },
      {
        path: 'admin',
        lazy: async () => ({
          Component: (await import('./pages/AdminPage')).AdminPage,
        }),
      },
      {
        path: 'admin/pengajuan/:id',
        lazy: async () => ({
          Component: (await import('./pages/AdminReviewPage')).AdminReviewPage,
        }),
      },
      {
        path: 'pengrajin',
        lazy: async () => {
          // Start fetching the 3D market (Three.js) alongside the page code
          // instead of after the page has opened; ArtisanExplorer's own
          // import of it then resolves from the same, already-loading chunk.
          void import('./components/artisans/reefScene').catch(() => {})
          return {
            Component: (await import('./pages/ArtisansPage')).ArtisansPage,
          }
        },
      },
      {
        path: 'pengrajin/:id',
        lazy: async () => ({
          Component: (await import('./pages/ArtisanDetailPage'))
            .ArtisanDetailPage,
        }),
      },
      {
        path: '*',
        lazy: async () => ({
          Component: (await import('./pages/NotFoundPage')).NotFoundPage,
        }),
      },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
