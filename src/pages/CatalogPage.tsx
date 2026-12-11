import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/catalog/ProductCard'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'
import { Input } from '../components/ui/Input'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { products } from '../data/products'

const categories = [...new Set(products.map((product) => product.category))]
const neighborhoods = [
  ...new Set(products.map((product) => product.artisan.neighborhood)),
].sort((first, second) => first.localeCompare(second, 'id-ID'))

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(
    () => searchParams.get('q') ?? '',
  )
  const categoryFilter = searchParams.get('kategori') ?? 'semua'
  const neighborhoodFilter = searchParams.get('kecamatan') ?? 'semua'
  const minimumPrice = Number(searchParams.get('harga-min') ?? 0)
  const maximumPrice = Number(searchParams.get('harga-max') ?? Infinity)
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase('id-ID')

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      categoryFilter === 'semua' ||
      product.category.toLocaleLowerCase('id-ID') === categoryFilter
    const matchesNeighborhood =
      neighborhoodFilter === 'semua' ||
      product.artisan.neighborhood.toLocaleLowerCase('id-ID') ===
        neighborhoodFilter
    const searchableText = [
      product.name,
      product.category,
      product.artisan.name,
      product.artisan.neighborhood,
    ]
      .join(' ')
      .toLocaleLowerCase('id-ID')
    const matchesSearch = searchableText.includes(normalizedSearch)
    const matchesPrice =
      product.price >= minimumPrice && product.price <= maximumPrice

    return (
      matchesCategory &&
      matchesNeighborhood &&
      matchesSearch &&
      matchesPrice
    )
  })

  function updateFilter(key: string, value: string) {
    const nextParams = new URLSearchParams(searchParams)

    if (value === 'semua' || value === '') {
      nextParams.delete(key)
    } else {
      nextParams.set(key, value)
    }

    setSearchParams(nextParams, { replace: true })
  }

  function updateSearch(value: string) {
    setSearchTerm(value)
    const nextParams = new URLSearchParams(searchParams)

    if (value.trim()) {
      nextParams.set('q', value)
    } else {
      nextParams.delete('q')
    }

    setSearchParams(nextParams, { replace: true })
  }

  function clearFilters() {
    setSearchTerm('')
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  return (
    <div className="catalog-page">
      <Container>
        <header className="catalog-page__header">
          <Reveal>
            <SectionHeading
              eyebrow="Katalog kerajinan Surabaya"
              level={1}
              title="Temukan karya yang punya cerita."
              description="Jelajahi pilihan kerajinan lokal dan kenali tangan yang membuatnya."
            />
          </Reveal>
          <p className="catalog-page__note">
            Data produk dan pengrajin pada katalog ini merupakan ilustrasi.
          </p>
        </header>

        <Card className="catalog-filters">
          <Input
            autoComplete="off"
            id="catalog-search"
            label="Cari karya atau pengrajin"
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Contoh: batik atau pengrajin"
            type="search"
            value={searchTerm}
          />
          <div className="field">
            <label className="field__label" htmlFor="catalog-category">
              Kategori
            </label>
            <select
              className="field__input"
              id="catalog-category"
              onChange={(event) =>
                updateFilter('kategori', event.target.value)
              }
              value={categoryFilter}
            >
              <option value="semua">Semua kategori</option>
              {categories.map((category) => (
                <option
                  key={category}
                  value={category.toLocaleLowerCase('id-ID')}
                >
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="catalog-neighborhood">
              Kecamatan
            </label>
            <select
              className="field__input"
              id="catalog-neighborhood"
              onChange={(event) =>
                updateFilter('kecamatan', event.target.value)
              }
              value={neighborhoodFilter}
            >
              <option value="semua">Semua kecamatan</option>
              {neighborhoods.map((neighborhood) => (
                <option
                  key={neighborhood}
                  value={neighborhood.toLocaleLowerCase('id-ID')}
                >
                  {neighborhood}
                </option>
              ))}
            </select>
          </div>
          <div className="catalog-price-range">
            <Input
              id="catalog-price-min"
              label="Harga minimum"
              min={0}
              onChange={(event) =>
                updateFilter('harga-min', event.target.value)
              }
              placeholder="Rp 0"
              type="number"
              value={searchParams.get('harga-min') ?? ''}
            />
            <Input
              id="catalog-price-max"
              label="Harga maksimum"
              min={0}
              onChange={(event) =>
                updateFilter('harga-max', event.target.value)
              }
              placeholder="Rp 500.000"
              type="number"
              value={searchParams.get('harga-max') ?? ''}
            />
          </div>
          <Button
            className="catalog-filters__reset"
            onClick={clearFilters}
            variant="ghost"
          >
            Hapus filter
          </Button>
        </Card>

        <section className="catalog-results" aria-labelledby="catalog-results">
          <div className="catalog-results__heading">
            <h2 id="catalog-results">Karya untuk dijelajahi</h2>
            <p aria-live="polite">
              Menampilkan <strong>{filteredProducts.length}</strong> dari{' '}
              {products.length} karya
            </p>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="catalog-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <Card className="catalog-empty">
              <span className="catalog-empty__ornament" aria-hidden="true">
                ✳
              </span>
              <h3>Belum ada karya yang cocok.</h3>
              <p>
                Coba kata pencarian atau pilihan filter yang berbeda untuk
                menemukan kerajinan lainnya.
              </p>
              <Button onClick={clearFilters}>Lihat semua karya</Button>
            </Card>
          )}
        </section>
      </Container>
    </div>
  )
}
